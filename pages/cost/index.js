const { initTheme, debounce } = require('../../utils/common')
const {
  ERROR_CODES: COST_ERROR_CODES,
  calculateMaterialCost,
  calculateTaxFactor,
  calculateStageCost,
  calculateCostPlan
} = require('../../utils/cost-calc')
const { validateRequired, validatePercentage: vPercent } = require('../../utils/validator')
const { saveHistory, getHistory, deleteHistory } = require('../../utils/history')

const formBehavior = require('../../behaviors/form-behavior')

Page({
  behaviors: [formBehavior],

  data: {
    theme: 'dark',
    statusBarHeight: 44,
    errors: {},
    focus: {},

    showFormulaModal: false,
    formulaTitle: '',
    formulaContent: [],
    showMixModal: false,
    mixList: [],
    mixTargetStageIdx: -1,
    mixTargetMatIdx: -1,
    savedRecipeList: [],
    currentRecipeName: '',
    showClearModal: false,
    showSaveModal: false,
    showLoadModal: false,
    showDeleteModal: false,
    showOverwriteModal: false,
    pendingSaveName: '',
    pendingDeleteType: '', // 'history' | 'stage' | 'material' | 'recipe'
    pendingDeleteTarget: null,

    showHistoryModal: false,
    localHistory: [],

    tempRecipeName: '',
    deleteTargetIndex: -1,
    taxMode: 'ex',
    vatRate: '13',
    stages: [],
    final_yield: '-',
    res_final_cost: '-',
    calculationVersion: 2,
    calculationSuccess: false,

    showMachModal: false,
    machCalcTargetIdx: -1,
    machCalc: { fixCost: '', lines: '1', days: '26', hours: '24', util: '80', runCost: '', result: '-' },

    showLaborModal: false,
    laborCalcTargetIdx: -1,
    laborCalc: { headcount: '5', salary: '10000', days: '26', hours: '12', result: '-' }
  },

  onLoad() {
    initTheme(this);
    this.loadRecipesFromStorage();
    if (this.data.stages.length === 0) this.addStage('');
    // 获取状态栏高度
    const systemInfo = wx.getWindowInfo();
    this.setData({ statusBarHeight: systemInfo.statusBarHeight || 44 });
    // 初始化防抖计算
    this._initDebounce();
  },

  goBack() {
    wx.navigateBack({ delta: 1 });
  },

  onShow() {
    this.restoreFromHistory();
    this.loadLocalHistory();
  },

  loadLocalHistory() {
    const history = getHistory('cost');
    this.setData({ localHistory: history });
  },

  openHistoryModal() {
    wx.navigateTo({
      url: '/pages/history/index?type=cost'
    });
  },

  closeHistoryModal() {
    this.setData({ showHistoryModal: false });
  },

  deleteHistoryItem(e) {
    const id = e.currentTarget.dataset.id;
    if (id) {
      this.setData({
        showDeleteModal: true,
        pendingDeleteType: 'history',
        pendingDeleteTarget: { id }
      });
    }
  },

  confirmDelete() {
    const type = this.data.pendingDeleteType;
    const target = this.data.pendingDeleteTarget;
    if (!type || !target) return;

    if (type === 'history') {
      deleteHistory(target.id);
      this.loadLocalHistory();
      wx.showToast({ title: '已删除', icon: 'success' });
    } else if (type === 'stage') {
      this._invalidateFinalResult();
      const list = this.data.stages;
      list.splice(target.stageIdx, 1);
      this.setData({ stages: list });
    } else if (type === 'material') {
      this._invalidateFinalResult();
      const { stageIdx, matIdx } = target;
      const list = this.data.stages;
      list[stageIdx].materials.splice(matIdx, 1);
      this.setData({ stages: list });
      // 重新计算该工序的小计
      this.calculateAll(); // 简单起见，重新触发全量计算
    } else if (type === 'recipe') {
      this.doDeleteRecipe(target.index);
      return;
    }

    this.setData({ showDeleteModal: false, pendingDeleteType: '', pendingDeleteTarget: null });
  },
  cancelDelete() {
    this.setData({ showDeleteModal: false, pendingDeleteType: '', pendingDeleteTarget: null });
  },

  restoreHistory(e) {
    const index = e.currentTarget.dataset.index;
    const item = this.data.localHistory[index];

    if (item && item.rawData) {
      this._restoreCostData(item.rawData);
      this.setData({ showHistoryModal: false });
      wx.showToast({ title: '已回填', icon: 'success' });
    }
  },

  restoreFromHistory() {
    const restoreData = wx.getStorageSync('history_restore_data');
    const restoreModule = wx.getStorageSync('history_restore_module');

    if (restoreData && restoreModule === 'cost') {
      // 清除标记
      wx.removeStorageSync('history_restore_data');
      wx.removeStorageSync('history_restore_module');
      wx.removeStorageSync('history_restore_type');

      // 回填输入后始终按当前公式重算，避免旧缓存结果绕过新边界校验。
      this._restoreCostData(restoreData);

      wx.showToast({ title: '已回填历史数据', icon: 'success' });
    }
  },

  _restoreCostData(rawData) {
    const raw = rawData && typeof rawData === 'object' ? rawData : {};
    const taxMode = raw.taxMode === 'inc' ? 'inc' : 'ex';
    const vatRate = raw.vatRate === undefined || raw.vatRate === null || raw.vatRate === ''
      ? '13'
      : raw.vatRate;
    this.setData({
      taxMode,
      vatRate,
      stages: Array.isArray(raw.stages) ? raw.stages : [],
      final_yield: '-',
      res_final_cost: '-',
      calculationVersion: 2,
      calculationSuccess: false
    });
    // 历史只回填输入；静默重算确保旧结果也通过当前边界校验。
    this.calculateAll(true);
  },

  // 使用 validator.js 的函数
  validateField(val, key, errObj) {
    return validateRequired(val, key, errObj);
  },

  validatePercentage(val, key, errObj) {
    return vPercent(val, key, errObj);
  },

  _mapCostErrors(result, prefix) {
    if (!result || result.ok) return {}
    const errors = {}
    const field = result.field
    if (field) {
      const fieldKey = field === 'vatRate' || field === 'taxMode' ? field : `${prefix}_${field}`
      errors[fieldKey] = result.errorCode === COST_ERROR_CODES.OUT_OF_RANGE ? 'range' : true
    }
    if (Array.isArray(result.errors)) {
      result.errors.forEach(error => {
        const errorPrefix = error.source === 'process'
          ? `${prefix.replace(/_m\d+$/, '')}_proc`
          : prefix
        this._mergeCostErrorMap(errors, error.result, errorPrefix)
      })
    }
    return errors
  },

  _mergeCostErrorMap(target, result, prefix) {
    if (!result || result.ok || !result.field) return
    const fieldKey = result.field === 'vatRate' || result.field === 'taxMode'
      ? result.field
      : result.field === 'yield' && /_yield$/.test(prefix)
        ? prefix
      : `${prefix}_${result.field}`
    target[fieldKey] = result.errorCode === COST_ERROR_CODES.OUT_OF_RANGE ? 'range' : true
  },

  _costErrorMessage(result) {
    if (!result) return '参数无效'
    if (result.errorCode === COST_ERROR_CODES.MISSING_INPUT) return '红色项必填'
    if (result.errorCode === COST_ERROR_CODES.OUT_OF_RANGE) return '参数超出允许范围'
    if (result.errorCode === COST_ERROR_CODES.NUMERIC_ERROR) return '计算结果非有限，请检查输入'
    return '输入参数无效'
  },

  _invalidateFinalResult() {
    if (this.data.res_final_cost === '-' && this.data.final_yield === '-' && this.data.calculationSuccess === false) return
    this.setData({
      res_final_cost: '-',
      final_yield: '-',
      calculationVersion: 2,
      calculationSuccess: false
    })
  },

  _costErrorsFromStageResult(result, stageIndex) {
    const errors = {}
    const stage = Number(stageIndex)
    if (!result) return errors
    if (!result.ok && result.field) {
      this._mergeCostErrorMap(errors, result, `s${stage}`)
    }
    if (Array.isArray(result.materialResults)) {
      result.materialResults.forEach(item => {
        this._mergeCostErrorMap(errors, item.result, `s${stage}_m${item.materialIndex}`)
      })
    }
    if (result.processResult) {
      this._mergeCostErrorMap(errors, result.processResult, `s${stage}_proc`)
    }
    if (Array.isArray(result.errors)) {
      result.errors.forEach(error => {
        const prefix = error.source === 'process'
          ? `s${stage}_proc`
          : error.source === 'yield'
            ? `s${stage}_yield`
            : `s${stage}_m${error.materialIndex === undefined ? 0 : error.materialIndex}`
        this._mergeCostErrorMap(errors, error.result, prefix)
      })
    }
    return errors
  },

  _publishStageResult(result, stageIndex, accumulatedCost, errors) {
    const stage = Number(stageIndex)
    if (!Number.isInteger(stage) || stage < 0) return
    this._invalidateFinalResult()

    const patch = {
      errors: errors || this._costErrorsFromStageResult(result, stage),
      [`stages[${stage}].accumCost`]: Number.isFinite(accumulatedCost) ? accumulatedCost.toFixed(2) : '-'
    }
    const stageResult = result && result.ok ? result : null
    const materialResults = result && Array.isArray(result.materialResults) ? result.materialResults : []
    materialResults.forEach(item => {
      const value = item.result && item.result.ok ? item.result.value.toFixed(2) : '-'
      patch[`stages[${stage}].materials[${item.materialIndex}].cost`] = value
    })
    if (materialResults.length === 0 && (!result || !result.ok)) {
      const materials = this.data.stages[stage] && Array.isArray(this.data.stages[stage].materials)
        ? this.data.stages[stage].materials
        : []
      materials.forEach((item, materialIndex) => {
        patch[`stages[${stage}].materials[${materialIndex}].cost`] = '-'
      })
    }
    const materialCost = result && Number.isFinite(result.materialCost) ? result.materialCost : null
    const processCost = result && Number.isFinite(result.processCost) ? result.processCost : null
    patch[`stages[${stage}].stageMatCost`] = materialCost === null ? '-' : materialCost.toFixed(2)
    patch[`stages[${stage}].stageProcCost`] = processCost === null ? '-' : processCost.toFixed(2)
    patch[`stages[${stage}].stageTotalCost`] = stageResult ? stageResult.value.toFixed(2) : '-'
    this.setData(patch)
  },

  _publishCostPlan(result, publishFinal) {
    this._invalidateFinalResult()
    const patch = { errors: {} }
    const planStages = result && Array.isArray(result.stages) ? result.stages : []
    if (planStages.length === 0 && (!result || !result.ok)) {
      const stages = Array.isArray(this.data.stages) ? this.data.stages : []
      stages.forEach((stage, stageIndex) => {
        const materials = Array.isArray(stage.materials) ? stage.materials : []
        materials.forEach((item, materialIndex) => {
          patch[`stages[${stageIndex}].materials[${materialIndex}].cost`] = '-'
        })
        patch[`stages[${stageIndex}].stageMatCost`] = '-'
        patch[`stages[${stageIndex}].stageProcCost`] = '-'
        patch[`stages[${stageIndex}].stageTotalCost`] = '-'
        patch[`stages[${stageIndex}].accumCost`] = '-'
      })
    }
    planStages.forEach(stageEntry => {
      const stageIndex = stageEntry.stageIndex
      const stageResult = stageEntry.stageResult
      const stageErrors = this._costErrorsFromStageResult(stageResult, stageIndex)
      if (stageEntry.yieldResult && !stageEntry.yieldResult.ok) {
        this._mergeCostErrorMap(patch.errors, stageEntry.yieldResult, `s${stageIndex}_yield`)
      }
      Object.assign(patch.errors, stageErrors)

      const materialResults = stageResult && Array.isArray(stageResult.materialResults)
        ? stageResult.materialResults
        : []
      materialResults.forEach(item => {
        patch[`stages[${stageIndex}].materials[${item.materialIndex}].cost`] = item.result && item.result.ok
          ? item.result.value.toFixed(2)
          : '-'
      })
      const materialCost = stageResult && Number.isFinite(stageResult.materialCost) ? stageResult.materialCost : null
      const processCost = stageResult && Number.isFinite(stageResult.processCost) ? stageResult.processCost : null
      patch[`stages[${stageIndex}].stageMatCost`] = materialCost === null ? '-' : materialCost.toFixed(2)
      patch[`stages[${stageIndex}].stageProcCost`] = processCost === null ? '-' : processCost.toFixed(2)
      patch[`stages[${stageIndex}].stageTotalCost`] = stageResult && stageResult.ok ? stageResult.value.toFixed(2) : '-'
      patch[`stages[${stageIndex}].accumCost`] = Number.isFinite(stageEntry.accumulatedCost)
        ? stageEntry.accumulatedCost.toFixed(2)
        : '-'
    })

    if (result && result.tax && !result.tax.ok) {
      this._mergeCostErrorMap(patch.errors, result.tax, 'global')
    }
    if (result && !result.ok && Array.isArray(result.errors)) {
      result.errors.forEach(error => {
        if (error.source === 'tax') this._mergeCostErrorMap(patch.errors, error.result, 'global')
      })
    }

    if (publishFinal && result && result.ok) {
      patch.res_final_cost = result.value.toFixed(2)
      patch.final_yield = result.finalYield.toFixed(2)
      patch.calculationVersion = 2
      patch.calculationSuccess = true
    } else if (publishFinal) {
      patch.res_final_cost = '-'
      patch.final_yield = '-'
      patch.calculationVersion = 2
      patch.calculationSuccess = false
    }
    this.setData(patch)
  },

  clearError(key) {
    if (this.data.errors[key]) {
      const newErr = { ...this.data.errors };
      delete newErr[key];
      this.setData({ errors: newErr });
    }
  },

  // 输入框焦点状态管理
  onInputFocus(e) {
    const { type, stage, index, field } = e.currentTarget.dataset;
    let key = field;
    if (type === 'material') {
      key = `s${stage}_m${index}_${field}`;
    } else if (type === 'process') {
      key = `s${stage}_proc_${field}`;
    } else if (type === 'stage_yield') {
      key = `s${stage}_yield`;
    }
    // global 类型直接使用 field 作为 key
    this.setData({ [`focus.${key}`]: true });
  },

  onInputBlur(e) {
    const { type, stage, index, field } = e.currentTarget.dataset;
    let key = field;
    if (type === 'material') {
      key = `s${stage}_m${index}_${field}`;
    } else if (type === 'process') {
      key = `s${stage}_proc_${field}`;
    } else if (type === 'stage_yield') {
      key = `s${stage}_yield`;
    }
    this.setData({ [`focus.${key}`]: false });
  },

  // 弹窗输入框焦点状态管理
  onModalFocus(e) {
    const { modal, field } = e.currentTarget.dataset;
    const key = `${modal}_${field}`;
    this.setData({ [`focus.${key}`]: true });
  },

  onModalBlur(e) {
    const { modal, field } = e.currentTarget.dataset;
    const key = `${modal}_${field}`;
    this.setData({ [`focus.${key}`]: false });
  },

  // 配方弹窗输入框焦点管理
  onMixFocus(e) {
    const { index, field } = e.currentTarget.dataset;
    const key = `mix_${index}_${field}`;
    this.setData({ [`focus.${key}`]: true });
  },

  onMixBlur(e) {
    const { index, field } = e.currentTarget.dataset;
    const key = `mix_${index}_${field}`;
    this.setData({ [`focus.${key}`]: false });
  },

  preventBubble() {
    // 阻止冒泡专用
  },

  toggleStageFold(e) {
    const idx = e.currentTarget.dataset.index;
    const list = this.data.stages;
    list[idx].folded = !list[idx].folded;
    this.setData({ stages: list });
  },

  toggleSectionFold(e) {
    const { stage, section } = e.currentTarget.dataset;
    const list = this.data.stages;
    if (section === 'mat') list[stage].matFolded = !list[stage].matFolded;
    else if (section === 'proc') list[stage].procFolded = !list[stage].procFolded;
    this.setData({ stages: list });
  },

  // ★★★ 辅助函数：实时更新材料小计 ★★★
  _updateStageMatSum(stageIdx) {
    const list = this.data.stages;
    const stage = list[stageIdx];
    const materials = stage && Array.isArray(stage.materials) ? stage.materials : [];
    let sum = 0;
    let hasInvalidMaterial = false;
    materials.forEach(m => {
      const cost = Number(m && m.cost);
      if (m && m.cost !== undefined && m.cost !== null && m.cost !== '' && Number.isFinite(cost)) sum += cost;
      else hasInvalidMaterial = true;
    });
    // 更新数据，保留2位小数
    const key = `stages[${stageIdx}].stageMatCost`;
    this.setData({ [key]: hasInvalidMaterial ? '-' : sum.toFixed(2) });
  },

  calcMaterialItem(e) {
    const { stage, index } = e.currentTarget.dataset;
    const list = this.data.stages;
    const item = list[stage].materials[index];
    if (typeof this._invalidateFinalResult === 'function') this._invalidateFinalResult();
    const tax = calculateTaxFactor(this.data.taxMode, this.data.vatRate);
    const result = tax.ok
      ? calculateMaterialCost(item, tax.value)
      : tax;
    const errors = this._mapCostErrors(result, `s${stage}_m${index}`);
    this.setData({ errors });

    if (!result.ok) {
      this.setData({
        [`stages[${stage}].materials[${index}].cost`]: '-',
        [`stages[${stage}].stageTotalCost`]: '-',
        [`stages[${stage}].accumCost`]: '-'
      }, () => this._updateStageMatSum(stage));
      return wx.showToast({ title: this._costErrorMessage(result), icon: 'none' });
    }

    this.setData({ [`stages[${stage}].materials[${index}].cost`]: result.value.toFixed(2) }, () => {
      this._updateStageMatSum(stage);
    });
    wx.showToast({ title: '已更新', icon: 'success', duration: 800 });
  },

  // ★★★ 局部计算：控制工艺卡片右边的小刷新按钮 ★★★
  calcProcessItem(e) {
    const { stage } = e.currentTarget.dataset;
    const list = this.data.stages;
    if (typeof this._invalidateFinalResult === 'function') this._invalidateFinalResult();
    const tax = calculateTaxFactor(this.data.taxMode, this.data.vatRate);
    const stageResult = tax.ok
      ? calculateStageCost(list[stage], { stages: list, stageIndex: Number(stage), toExFactor: tax.value })
      : tax;
    const processResult = stageResult.processResult || stageResult;
    const errors = this._mapCostErrors(processResult, `s${stage}_proc`);
    this.setData({ errors });
    if (!processResult.ok) {
      this.setData({
        [`stages[${stage}].stageProcCost`]: '-',
        [`stages[${stage}].stageTotalCost`]: '-',
        [`stages[${stage}].accumCost`]: '-'
      });
      return wx.showToast({ title: this._costErrorMessage(processResult), icon: 'none' });
    }
    this.setData({ [`stages[${stage}].stageProcCost`]: processResult.value.toFixed(2) });
    wx.showToast({ title: '已更新', icon: 'success', duration: 800 });
  },

  // ★★★ 本工序总成本计算：只算投入，不校验良率，不依赖前序 ★★★
  calcStageTotal(e) {
    const stageIndex = Number(e.currentTarget.dataset.stage);
    const tax = calculateTaxFactor(this.data.taxMode, this.data.vatRate);
    const result = tax.ok
      ? calculateStageCost(this.data.stages[stageIndex], {
          stages: this.data.stages,
          stageIndex,
          toExFactor: tax.value
        })
      : tax;
    const errors = this._costErrorsFromStageResult(result, stageIndex);
    this._publishStageResult(result, stageIndex, null, errors);
    if (!result.ok) return wx.showToast({ title: this._costErrorMessage(result.errors ? result.errors[0].result : result), icon: 'none' });
    wx.showToast({ title: '已更新 Cstage', icon: 'success', duration: 800 });
  },

  // ★★★ 计算累计成本（一键计算：自动计算所有前序Cstage + 累计） ★★★
  calcAccumCost(e) {
    const targetStage = Number(e.currentTarget.dataset.stage);
    const result = calculateCostPlan({
      stages: this.data.stages,
      taxMode: this.data.taxMode,
      vatRate: this.data.vatRate,
      targetStage
    });
    this._publishCostPlan(result, false);
    if (!result.ok) {
      const first = result.errors && result.errors[0];
      return wx.showToast({ title: this._costErrorMessage(first && first.result ? first.result : result), icon: 'none', duration: 2000 });
    }
    wx.showToast({ title: '已更新累计成本', icon: 'success', duration: 800 });
  },

  calculateAll(silent) {
    const isSilent = silent === true;
    const result = calculateCostPlan({
      stages: this.data.stages,
      taxMode: this.data.taxMode,
      vatRate: this.data.vatRate
    });
    this._publishCostPlan(result, true);
    if (!result.ok) {
      const first = result.errors && result.errors[0];
      if (!isSilent) return wx.showToast({ title: this._costErrorMessage(first && first.result ? first.result : result), icon: 'none', duration: 2500 });
      return;
    }
    if (!isSilent) wx.showToast({ title: '计算完成', icon: 'success' });
  },

  saveCostHistory() {
    if (this.data.res_final_cost === '-' || this.data.calculationSuccess !== true) {
      wx.showToast({ title: '请先计算成本', icon: 'none' });
      return;
    }

    const displayData = [
      { k: '总成本', v: `¥${this.data.res_final_cost}/m²` },
      { k: '直通率', v: `${this.data.final_yield}%` },
      { k: '工序数', v: `${this.data.stages.length}个` },
      { k: '计价模式', v: this.data.taxMode === 'ex' ? '未税' : '含税' }
    ];

    const rawData = {
      taxMode: this.data.taxMode,
      vatRate: this.data.vatRate,
      stages: this.data.stages,
      final_yield: this.data.final_yield,
      res_final_cost: this.data.res_final_cost,
      calculationVersion: 2,
      calculationSuccess: true
    };

    saveHistory('cost', 'costing', displayData, rawData);
    this.loadLocalHistory(); // 重新加载本地历史
    wx.showToast({ title: '已保存', icon: 'success' });
  },

  addStage(name) {
    this._invalidateFinalResult();
    const list = this.data.stages;
    list.forEach(s => s.folded = true);
    list.push({
      name: typeof name === 'string' ? name : '',
      yield: '', materials: [], process: { speed: '', machRate: '', laborRate: '', orderLen: '', wasteLen: '' },
      stageMatCost: '-', stageProcCost: '-', stageTotalCost: '-', accumCost: '-',
      folded: false, matFolded: false, procFolded: false
    });
    this.setData({ stages: list });
    this.addMaterialToStage(list.length - 1, 'film');
  },
  removeStage(e) {
    const idx = e.currentTarget.dataset.index;
    if (this.data.stages.length <= 1) {
       return wx.showToast({ title: '至少保留一道工序', icon: 'none' });
    }
    this.setData({
      showDeleteModal: true,
      pendingDeleteType: 'stage',
      pendingDeleteTarget: { stageIdx: idx }
    });
  },
  addMaterial(e) { this.addMaterialToStage(e.currentTarget.dataset.stage, e.currentTarget.dataset.type); },
  addMaterialToStage(sIdx, type) {
    this._invalidateFinalResult();
    const list = this.data.stages;
    const stage = list[sIdx];
    const existingCount = stage.materials.filter(m => m.type === type).length;
    const nextNum = existingCount + 1;
    const item = type === 'glue'
      ? { type: 'glue', name: `胶层-${nextNum}`, price: '', solid: '', gsm: '', eff: '' }
      : { type: 'film', name: `膜材-${nextNum}`, unitMode: 'area', price: '', widthRaw: '', widthValid: '' };
    list[sIdx].materials.push(item);
    this.setData({ stages: list });
  },

  removeMaterial(e) {
    const { stage, index } = e.currentTarget.dataset;
    this.setData({
      showDeleteModal: true,
      pendingDeleteType: 'material',
      pendingDeleteTarget: { stageIdx: stage, matIdx: index }
    });
  },

  moveMaterial(e) {
    const { stage, index, dir } = e.currentTarget.dataset;
    const list = this.data.stages;
    const mats = list[stage].materials;
    const t = index + dir;
    if (t >= 0 && t < mats.length) {
      this._invalidateFinalResult();
      [mats[index], mats[t]] = [mats[t], mats[index]];
      this.setData({ stages: list });
    }
  },

  onInput(e) {
    const { field, stage, index, type } = e.currentTarget.dataset; const val = e.detail.value;
    const percentageLabels = { solid: '固含', eff: '利用率', vatRate: '增值税' };
    const percentageLabel = type === 'stage_yield' ? '良率' : percentageLabels[field];
    const isPercentageField = type === 'stage_yield' || (type === 'material' && (field === 'solid' || field === 'eff')) || (type === 'global' && field === 'vatRate');
    const list = this.data.stages;

    if (isPercentageField && val !== '') {
      const num = Number(typeof val === 'string' ? val.trim() : val);
      if (!Number.isFinite(num) || num < 0 || num > 100) {
        wx.showToast({ title: `${percentageLabel}需在0-100%之间`, icon: 'none' });
        if (type === 'stage_yield') return list[stage].yield || '';
        if (type === 'material') return list[stage].materials[index][field] || '';
        if (type === 'global') return this.data[field] || '';
      }
    }

    let k = '';
    if (type === 'material') k = `s${stage}_m${index}_${field}`; else if (type === 'process') k = `s${stage}_proc_${field}`; else if (type === 'stage_yield') k = `s${stage}_yield`;

    if (k) this.clearError(k);

    const affectsCalculation = type === 'global'
      || type === 'stage_yield'
      || type === 'process'
      || (type === 'material' && field !== 'name');
    if (affectsCalculation && typeof this._invalidateFinalResult === 'function') this._invalidateFinalResult();

    if (type === 'global') this.setData({ [field]: val }); else if (type === 'stage_name') list[stage].name = val; else if (type === 'stage_yield') list[stage].yield = val; else if (type === 'process') list[stage].process[field] = val; else if (type === 'material') list[stage].materials[index][field] = val;
    else if (type === 'save_name') this.setData({ tempRecipeName: val });
    if (type !== 'global' && type !== 'save_name') this.setData({ stages: list });

    // ★ 触发防抖自动计算
    if ((type === 'material' || type === 'process') && this._debouncedCalc) {
      this._debouncedCalc(parseInt(stage), type, parseInt(index));
    }
  },

  // ★★★ 初始化防抖计算函数 ★★★
  _initDebounce() {
    if (!this._debouncedCalc) {
      this._debouncedCalc = debounce((stageIdx, type, matIdx) => {
        if (type === 'material' && matIdx !== undefined) {
          // 尝试计算单个材料
          this._tryCalcMaterial(stageIdx, matIdx);
        } else if (type === 'process') {
          // 尝试计算工艺成本
          this._tryCalcProcess(stageIdx);
        }
      }, 500);
    }
  },

  // ★★★ 分项计算：单个材料 ★★★
  _tryCalcMaterial(stageIdx, matIdx) {
    const stage = this.data.stages[stageIdx];
    if (!stage) return;
    const item = stage.materials[matIdx];
    if (!item) return;
    this._invalidateFinalResult();
    const tax = calculateTaxFactor(this.data.taxMode, this.data.vatRate);
    const result = tax.ok ? calculateMaterialCost(item, tax.value) : tax;
    const errors = this._mapCostErrors(result, `s${stageIdx}_m${matIdx}`);
    const key = `stages[${stageIdx}].materials[${matIdx}].cost`;
    this.setData({
      [key]: result.ok ? result.value.toFixed(2) : '-',
      errors
    }, () => this._updateStageMatSum(stageIdx));
  },

  // ★★★ 分项计算：工艺成本 ★★★
  _tryCalcProcess(stageIdx) {
    const list = this.data.stages;
    const stage = list[stageIdx];
    if (!stage) return;
    this._invalidateFinalResult();
    const tax = calculateTaxFactor(this.data.taxMode, this.data.vatRate);
    const stageResult = tax.ok
      ? calculateStageCost(stage, { stages: list, stageIndex: Number(stageIdx), toExFactor: tax.value })
      : tax;
    const processResult = stageResult.processResult || stageResult;
    const errors = this._mapCostErrors(processResult, `s${stageIdx}_proc`);
    this.setData({
      [`stages[${stageIdx}].stageProcCost`]: processResult.ok ? processResult.value.toFixed(2) : '-',
      errors
    });
  },

  // ... (其余代码：mixCal, formula, machCalc, laborCalc 等保持不变) ...
  setTaxMode(e) {
    this._invalidateFinalResult();
    this.setData({ taxMode: e.currentTarget.dataset.mode });
  },
  loadRecipesFromStorage() { this.setData({ savedRecipeList: wx.getStorageSync('my_recipes') || [] }); },
  openMixCal(e) { this.setData({ showMixModal: true, mixTargetStageIdx: e.currentTarget.dataset.stage, mixTargetMatIdx: e.currentTarget.dataset.index, mixList: [{ name: '', ratio: '', price: '', solid: '' }], mixResultPrice: 0, mixResultSolid: 0, currentRecipeName: '' }); },
  closeMixModal() { this.setData({ showMixModal: false }); },
  addMixItem() { this.setData({ mixList: [...this.data.mixList, { name: '', ratio: '', price: '', solid: '' }] }); },
  removeMixItem(e) { const idx = e.currentTarget.dataset.index; const list = this.data.mixList; if (list.length > 1) { list.splice(idx, 1); this.setData({ mixList: list }); this.reCalcMix(list); } else { wx.showToast({ title: '至少保留一项', icon: 'none' }); } },
  onMixInput(e) {
    const { index, field } = e.currentTarget.dataset;
    const list = this.data.mixList;
    const val = e.detail.value;

    // 1. 先更新数据，保证能输入
    list[index][field] = val;
    this.setData({ mixList: list });

    // 2. ★★★ 新增：针对固含量的实时校验
    if (field === 'solid') {
      const num = parseFloat(val);
      if (num < 0 || num > 100) {
        // 这里用 Toast 提示稍微有点打扰，但这是最直接的方法
        // 建议加个防抖，或者简单的判定
        wx.showToast({ title: '固含量需0-100%', icon: 'none' });
      }
    }

    // 3. 重新计算加权结果
    this.reCalcMix(list);
  },
  reCalcMix(list) { let tr = 0, wp = 0, ws = 0; list.forEach(i => { const r = parseFloat(i.ratio) || 0; tr += r; wp += r * (parseFloat(i.price) || 0); ws += r * (parseFloat(i.solid) || 0); }); this.setData({ mixList: list, mixResultPrice: tr ? (wp / tr).toFixed(2) : 0, mixResultSolid: tr ? (ws / tr).toFixed(2) : 0 }); },
  openLoadModal() { if (!this.data.savedRecipeList.length) return wx.showToast({ title: '无保存记录', icon: 'none' }); this.setData({ showLoadModal: true }); },
  closeLoadModal() { this.setData({ showLoadModal: false }); },
  requestDeleteRecipe(e) {
    const idx = e.currentTarget.dataset.index;
    this.setData({
      showDeleteModal: true,
      pendingDeleteType: 'recipe',
      pendingDeleteTarget: { index: idx }
    });
  },

  closeDeleteModal() {
    this.setData({ showDeleteModal: false, pendingDeleteType: '', pendingDeleteTarget: null });
  },

  doDeleteRecipe(idx) {
    const list = this.data.savedRecipeList;
    if (idx !== undefined && idx >= 0 && idx < list.length) {
      list.splice(idx, 1);
      wx.setStorageSync('my_recipes', list);
      this.setData({ savedRecipeList: list });
      if (list.length === 0) this.setData({ showLoadModal: false });
      wx.showToast({ title: '已删除', icon: 'none' });
    }
    // 关闭 Modal 交给 confirmDelete 统一处理，或者这里处理
    // Note: confirmDelete returns early for recipe, so we must reset state here if modal wasn't closed by confirmDelete?
    // Wait, confirmDelete logic: } else if (type === 'recipe') { this.doDeleteRecipe(target.index); return; }
    // So confirmDelete Returns! It does NOT clear state.
    // So doDeleteRecipe MUST clear state.
    this.setData({ showDeleteModal: false, pendingDeleteType: '', pendingDeleteTarget: null });
  },
  doLoadRecipe(e) { const idx = e.currentTarget.dataset.index; const s = this.data.savedRecipeList[idx]; let newList = []; if (s.details && s.details.length > 0) { newList = JSON.parse(JSON.stringify(s.details)); } else { newList = [{ name: s.name, ratio: '100', price: s.price, solid: s.solid }]; } this.setData({ mixList: newList, showLoadModal: false, currentRecipeName: s.name }); this.reCalcMix(newList); wx.showToast({ title: '数据已回填', icon: 'none' }); },
  openSaveModal() {
    // ★★★ 新增：保存前的最后一道安检
    const hasInvalidSolid = this.data.mixList.some(item => {
      const s = parseFloat(item.solid);
      return s < 0 || s > 100;
    });
    if (hasInvalidSolid) {
      return wx.showToast({ title: '配方中固含量需在0-100之间', icon: 'none' });
    }

    // ... 原来的代码 ...
    if (this.data.mixResultPrice == 0 && this.data.mixList.every(i => !i.name && !i.ratio)) {
      return wx.showToast({ title: '请先输入配方数据', icon: 'none' });
    }
    this.setData({ showSaveModal: true, tempRecipeName: this.data.currentRecipeName || '' });
  },
  closeSaveModal() { this.setData({ showSaveModal: false }); },
  doSaveRecipe() { const name = this.data.tempRecipeName; if (!name) return wx.showToast({ title: '请输入名称', icon: 'none' }); let list = wx.getStorageSync('my_recipes') || []; const existIdx = list.findIndex(r => r.name === name); if (existIdx > -1) { this.setData({ showOverwriteModal: true, pendingSaveName: name }); } else { this._executeSave(name); } },
  _executeSave(finalName) { const s = { name: finalName, price: this.data.mixResultPrice, solid: this.data.mixResultSolid, details: this.data.mixList }; let currentList = wx.getStorageSync('my_recipes') || []; const idx = currentList.findIndex(r => r.name === finalName); if (idx > -1) { currentList[idx] = s; } else { currentList.push(s); } wx.setStorageSync('my_recipes', currentList); this.loadRecipesFromStorage(); this.applyRecipe(s.name, s.price, s.solid); this.setData({ showSaveModal: false, showOverwriteModal: false, currentRecipeName: finalName }); wx.showToast({ title: '保存成功', icon: 'success' }); },
  closeOverwriteModal() { this.setData({ showOverwriteModal: false }); },
  confirmOverwrite() { this._executeSave(this.data.pendingSaveName); },
  confirmSaveAsNew() { const originalName = this.data.pendingSaveName; const copyName = `${originalName}_副本${Math.floor(Math.random() * 100)}`; this._executeSave(copyName); },
  applyMixResult() { this.applyRecipe('临时配方', this.data.mixResultPrice, this.data.mixResultSolid); },
  applyRecipe(name, p, s) { const { mixTargetStageIdx: si, mixTargetMatIdx: mi } = this.data; const list = this.data.stages; this._invalidateFinalResult(); list[si].materials[mi].price = p; list[si].materials[mi].solid = s; if (!list[si].materials[mi].name.includes('胶')) list[si].materials[mi].name = name; this.setData({ stages: list }); this.clearError(`s${si}_m${mi}_price`); this.clearError(`s${si}_m${mi}_solid`); },
  handleApplyOnly() { this.applyMixResult(); this.setData({ showMixModal: false }); },
  showFormula(e) {
    const t = e.currentTarget.dataset.type;
    let list = [];
    if (t === 'global') { list.push({ title: '去税价格折算', lhs: [{ v: 'P', s: 'ex' }], f: { n: [{ v: 'P', s: 'inc' }], d: [{ v: '1 + ' }, { v: 'Tax' }, { v: '%' }] }, vars: [{ k: [{ v: 'P', s: 'ex' }], desc: '未税价格', u: '' }, { k: [{ v: 'P', s: 'inc' }], desc: '含税输入价', u: '' }, { k: [{ v: 'Tax' }], desc: '增值税率', u: '%' }], logic: ['制造业核算基准：所有物料与加工费必须先剥离增值税，还原为“净价”进行内部流转计算。', '最终报价输出：在计算出总净成本后，再根据客户的开票要求（含税/未税）乘回对应的税率。'] }); }
    else if (t === 'glue') { list.push({ title: '胶层单位成本', lhs: [{ v: 'C', s: 'glue' }], f: { n: [{ v: 'GSM' }, { v: ' · ' }, { v: 'P', s: 'wet' }], d: [{ v: 'S' }, { v: ' · ' }, { v: 'η' }] }, vars: [{ k: [{ v: 'C', s: 'glue' }], desc: '胶层单位成本', u: '元/m²' }, { k: [{ v: 'GSM' }], desc: '目标干涂量', u: 'g/m²' }, { k: [{ v: 'P', s: 'wet' }], desc: '湿胶单价', u: '元/kg' }, { k: [{ v: 'S' }], desc: '固含量', u: '%' }, { k: [{ v: 'η' }], desc: '利用率', u: '%' }], logic: ['固含量折算（干湿转换）：采购的是液体湿胶，但留在产品上的是固体。需通过固含量(S)将目标干重反推回湿胶耗用量。', '制程损耗补偿：配胶残留、管路清洗、滤芯拦截等必然损耗，必须除以利用率(η)进行成本补偿，否则会算亏。'] }); }
    else if (t === 'film') { list.push({ title: '膜材单位成本', lhs: [{ v: 'C', s: 'film' }], f: { n: [{ v: 'P', s: 'area' }], d: [{ v: 'W', s: 'coat' }, { v: ' / ' }, { v: 'W', s: 'film' }] }, vars: [{ k: [{ v: 'C', s: 'film' }], desc: '膜材单位成本', u: '元/m²' }, { k: [{ v: 'P', s: 'area' }], desc: '基材单价', u: '元/m²' }, { k: [{ v: 'W', s: 'coat' }], desc: '涂布幅宽', u: 'mm' }, { k: [{ v: 'W', s: 'film' }], desc: '膜材幅宽', u: 'mm' }], logic: ['宽幅摊销（买宽用窄）：采购原膜通常较宽(W_film)，而实际涂布有效宽度(W_coat)较窄。', '废边成本转嫁：分切过程中切除的废边成本不能消失，必须全部摊销到成品的有效面积成本中。'] }); }
    else if (t === 'process') {
      // 1. 第一部分：删掉了 vars 字段，只保留公式和逻辑
      list.push({
        title: '加工单位成本',
        inlineMath: [{ v: 'C', s: 'proc' }, { v: '=' }, { v: 'C', s: 'base' }, { v: '×' }, { v: 'K', s: 'scale' }],
        // vars: [...],  <-- 这一行被我们删掉了，节省空间！
        logic: [
          '核心逻辑：总成本 = 基础加工费 × 规模效应系数。',
          '基础加工费：由机台和人工的时薪除以“小时产能”得出。产能越高（速度越快、涂宽越宽），单价越低。',
          '规模效应：订单越短，调机损耗占比越大，单价越高（即“隐性亏损”）。'
        ]
      });

      // 2. 第二部分：保持不变
      list.push({
        title: '基础加工费',
        lhs: [{ v: 'C', s: 'base' }],
        f: {
          n: [{ v: 'R', s: 'm' }, { v: '+' }, { v: 'R', s: 'l' }],
          d: [{ v: 'V' }, { v: '·' }, { v: '60' }, { v: '·' }, { v: '(' }, { v: 'W', s: 'coat' }, { v: '/', s: '' }, { v: '1000' }, { v: ')' }]
        },
        vars: [
          { k: [{ v: 'R', s: 'm' }], desc: '机台费率', u: '元/h' },
          { k: [{ v: 'R', s: 'l' }], desc: '人工费率', u: '元/h' },
          { k: [{ v: 'V' }], desc: '涂布速度', u: 'm/min' },
          { k: [{ v: 'W', s: 'coat' }], desc: '涂布幅宽', u: 'mm' }
        ]
      });

      // 3. 第三部分：保持不变
      list.push({
        title: '规模效应系数',
        lhs: [{ v: 'K', s: 'scale' }],
        f: {
          n: [{ v: 'L', s: 'odr' }, { v: '+' }, { v: 'L', s: 'wst' }],
          d: [{ v: 'L', s: 'odr' }]
        },
        vars: [
          { k: [{ v: 'L', s: 'odr' }], desc: '排产长度', u: 'm' },
          { k: [{ v: 'L', s: 'wst' }], desc: '调机损耗', u: 'm' }
        ]
      });
    }
    else if (t === 'accum') { list.push({ title: '累计单位成本', lhs: [{ v: 'C', s: 'acc' }], f: { n: [{ v: 'C', s: 'prev' }, { v: '+' }, { v: 'C', s: 'curr' }], d: [{ v: 'Yield' }] }, vars: [{ k: [{ v: 'C', s: 'acc' }], desc: '累计单位成本', u: '元' }, { k: [{ v: 'C', s: 'prev' }], desc: '上道累计', u: '元' }, { k: [{ v: 'C', s: 'curr' }], desc: '本道新增', u: '元' }, { k: [{ v: 'Yield' }], desc: '直通率', u: '%' }], logic: ['价值链累积：本工序成本 = (上一道工序累计转入成本 + 本道新增材料与加工费)。', '良率放大效应（滚雪球）：当前工序的报废，不仅损失了当下的投入，更连带损失了之前所有工序已投入的真金白银。工序越靠后，报废代价越大。'] }); }
    this.setData({ formulaTitle: t === 'global' ? '税率转换' : '计算原理', formulaContent: list, showFormulaModal: true });
  },
  closeFormula() { this.setData({ showFormulaModal: false }); },
  openClearModal() { this.setData({ showClearModal: true }); },
  closeClearModal() { this.setData({ showClearModal: false }); },
  doClearAll() { this._invalidateFinalResult(); this.setData({ stages: [], res_final_cost: '-', final_yield: '-', calculationSuccess: false, errors: {}, showClearModal: false }); this.addStage(''); wx.showToast({ title: '已重置', icon: 'none' }); },
  openMachCal(e) { const idx = e.currentTarget.dataset.stage; this.setData({ showMachModal: true, machCalcTargetIdx: idx, machCalc: { fixCost: '', lines: '1', days: '26', hours: '24', util: '80', runCost: '', result: '-' } }); },
  closeMachModal() { this.setData({ showMachModal: false }); },
  onMachInput(e) {
    const f = e.currentTarget.dataset.field;
    const val = e.detail.value;

    // 1. 先把用户输入的字上屏
    const newData = { ...this.data.machCalc, [f]: val };
    this.setData({ machCalc: newData });

    // 2. 实时校验逻辑 (物理限制)
    const v = parseFloat(val);
    if (!isNaN(v)) {
      if (f === 'days' && v > 31) {
        wx.showToast({ title: '月工作天数不能超过31', icon: 'none' });
      }
      if (f === 'hours' && v > 24) {
        wx.showToast({ title: '日排班小时不能超过24', icon: 'none' });
      }
      if (f === 'util' && (v < 0 || v > 100)) {
        wx.showToast({ title: '稼动率需在0-100之间', icon: 'none' });
      }
    }

    // 3. 计算结果
    const C_fix = parseFloat(newData.fixCost) || 0;
    const N = parseFloat(newData.lines) || 1;
    const D = parseFloat(newData.days) || 0;
    const H = parseFloat(newData.hours) || 0;
    const U = parseFloat(newData.util) / 100 || 0; // 如果没填默认为0，填了就除以100
    const C_run = parseFloat(newData.runCost) || 0;

    let res = '-';
    // 只有当参数都“合理”时才计算，避免出现分母过大导致结果为0的情况
    // 增加了对 D<=31, H<=24, U<=1 的逻辑判断，防止天文数字导致计算偏差
    if (N > 0 && D > 0 && D <= 31 && H > 0 && H <= 24 && U > 0 && U <= 1.01) { // U放宽一点点容错
      const totalHours = D * H * U;
      const fixPerHour = C_fix / (totalHours * N);
      res = (fixPerHour + C_run).toFixed(2);
    } else if (N > 0 && (D > 31 || H > 24 || U > 1.01)) {
      res = '参数异常'; // 如果输入太离谱，直接显示异常，而不是显示错误的计算结果
    }

    this.setData({ ['machCalc.result']: res });
  },
  applyMachResult() { if (this.data.machCalc.result === '-') return wx.showToast({ title: '参数不全', icon: 'none' }); const idx = this.data.machCalcTargetIdx; const list = this.data.stages; this._invalidateFinalResult(); list[idx].process.machRate = this.data.machCalc.result; this.setData({ stages: list, showMachModal: false }); this.clearError(`s${idx}_proc_machRate`); },
  openLaborCal(e) { const idx = e.currentTarget.dataset.stage; this.setData({ showLaborModal: true, laborCalcTargetIdx: idx, laborCalc: { headcount: '5', salary: '10000', days: '26', hours: '12', result: '-' } }); this.reCalcLabor({ headcount: '5', salary: '10000', days: '26', hours: '12', result: '-' }); },
  closeLaborModal() { this.setData({ showLaborModal: false }); },
  // ★★★ 人工费计算器：增加天数和小时的物理限制校验 ★★★
  onLaborInput(e) {
    const f = e.currentTarget.dataset.field;
    const val = e.detail.value;

    // 1. 优先上屏：保证用户能打字
    const newData = { ...this.data.laborCalc, [f]: val };
    this.setData({ laborCalc: newData });

    // 2. 实时校验：物理限制 (与机台费保持一致)
    const v = parseFloat(val);
    if (!isNaN(v)) {
      if (f === 'days' && v > 31) {
        wx.showToast({ title: '月工作天数不能超过31', icon: 'none' });
      }
      if (f === 'hours' && v > 24) {
        wx.showToast({ title: '日排班小时不能超过24', icon: 'none' });
      }
    }

    // 3. 实时计算
    const P = parseFloat(newData.headcount) || 0;
    const S = parseFloat(newData.salary) || 0;
    const D = parseFloat(newData.days) || 0;
    const H = parseFloat(newData.hours) || 0;

    let res = '-';
    // 同样加上 D<=31 和 H<=24 的防呆判断
    if (P > 0 && S > 0 && D > 0 && D <= 31 && H > 0 && H <= 24) {
      const totalCost = P * S;
      const totalHours = D * H;
      res = (totalCost / totalHours).toFixed(2);
    } else if (P > 0 && S > 0 && (D > 31 || H > 24)) {
      res = '参数异常';
    }

    this.setData({ ['laborCalc.result']: res });
  },
  reCalcLabor(data) { const P = parseFloat(data.headcount) || 0; const S = parseFloat(data.salary) || 0; const D = parseFloat(data.days) || 0; const H = parseFloat(data.hours) || 0; let res = '-'; if (D > 0 && H > 0) { res = ((P * S) / (D * H)).toFixed(2); } this.setData({ laborCalc: { ...data, result: res } }); },
  applyLaborResult() { if (this.data.laborCalc.result === '-') return wx.showToast({ title: '参数不全', icon: 'none' }); const idx = this.data.laborCalcTargetIdx; const list = this.data.stages; this._invalidateFinalResult(); list[idx].process.laborRate = this.data.laborCalc.result; this.setData({ stages: list, showLaborModal: false }); this.clearError(`s${idx}_proc_laborRate`); }
})
