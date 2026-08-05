const { initTheme, formatNumberObj, debounce } = require('../../utils/common')
const { saveHistory, deleteHistory } = require('../../utils/history')
const {
  ERROR_CODES,
  FLUID_MODELS,
  calculateCircularPipe,
  calculateSlot
} = require('../../utils/fluid-calc')
const formBehavior = require('../../behaviors/form-behavior')

function restoreValue(value, fallback = '') {
  return value === undefined || value === null ? fallback : value
}

Page({
  behaviors: [formBehavior],

  data: {
    theme: 'dark',
    statusBarHeight: 44,
    showFormula: false, showRPMModal: false, showKModal: false,
    showResetModal: false,
    showHistoryModal: false,

    localHistory: [],

    temp_rpm: '', temp_disp: '',
    errors: {}, pipeMissingText: '', slotMissingText: '',

    rho_wet: '', isPowerLaw: false, viscosity: '', K_val: '', n_val: '',
    pipe_Q: '', pipe_D: '', pipe_L: '', pipe_dz: '', pipe_K_loss: '',
    slot_W: '', slot_H: '', slot_Ls: '',

    result: {
      hasResult: false, layoutMode: '',
      total_dp: { b: '-', p: 0, s: false },
      p_dp: { b: '-', p: 0, s: false }, p_re: '-', p_visc: { b: '-', p: 0, s: false }, p_shear: { b: '-', p: 0, s: false }, p_turb: false,
      p_failure: null, p_failure_text: '', p_ok: false,
      s_dp: { b: '-', p: 0, s: false }, s_re: '-', s_visc: { b: '-', p: 0, s: false }, s_shear: { b: '-', p: 0, s: false }, s_turb: false,
      s_failure: null, s_failure_text: '', s_ok: false
    }
  },

  onShow() {
    initTheme(this);
    this.loadLocalHistory();
    this.restoreFromHistory();
    // 获取状态栏高度
    const systemInfo = wx.getWindowInfo();
    this.setData({ statusBarHeight: systemInfo.statusBarHeight || 44 });
    // 初始化防抖计算
    this._initDebounce();
  },

  goBack() {
    wx.navigateBack({ delta: 1 });
  },

  restoreFromHistory() {
    const restoreData = wx.getStorageSync('history_restore_data');
    const restoreModule = wx.getStorageSync('history_restore_module');

    if (restoreData && restoreModule === 'fluid') {
      // 清除标记
      wx.removeStorageSync('history_restore_data');
      wx.removeStorageSync('history_restore_module');
      wx.removeStorageSync('history_restore_type');

      // 回填数据
      this.setData({
        rho_wet: restoreValue(restoreData.rho_wet),
        isPowerLaw: restoreValue(restoreData.isPowerLaw, false),
        viscosity: restoreValue(restoreData.viscosity),
        K_val: restoreValue(restoreData.K_val),
        n_val: restoreValue(restoreData.n_val),
        pipe_Q: restoreValue(restoreData.pipe_Q),
        pipe_D: restoreValue(restoreData.pipe_D),
        pipe_L: restoreValue(restoreData.pipe_L),
        pipe_dz: restoreValue(restoreData.pipe_dz),
        pipe_K_loss: restoreValue(restoreData.pipe_K_loss),
        slot_W: restoreValue(restoreData.slot_W),
        slot_H: restoreValue(restoreData.slot_H),
        slot_Ls: restoreValue(restoreData.slot_Ls),
        result: this._sanitizeCachedResult(restoreData.resultCache)
      });

      wx.showToast({ title: '已回填历史数据', icon: 'success' });
    }
  },


  _emptyFluidResult() {
    return {
      hasResult: false, layoutMode: '',
      total_dp: this.fmt(NaN),
      p_dp: this.fmt(NaN), p_re: '-', p_visc: this.fmt(NaN), p_shear: this.fmt(NaN), p_turb: false,
      p_failure: null, p_failure_text: '', p_ok: false,
      s_dp: this.fmt(NaN), s_re: '-', s_visc: this.fmt(NaN), s_shear: this.fmt(NaN), s_turb: false,
      s_failure: null, s_failure_text: '', s_ok: false
    }
  },

  _sanitizeCachedResult(cache) {
    if (!cache || !cache.hasResult || cache.p_turb || cache.s_turb || cache.p_failure || cache.s_failure) {
      return this._emptyFluidResult()
    }

    // Only trust caches written with the current result contract. Legacy
    // records may contain a plausible number produced by the retired formula
    // path but have no model/regime metadata to establish that it is safe.
    const hasCurrentPart = (prefix) => (
      cache[`${prefix}_ok`] === true &&
      typeof cache[`${prefix}_model`] === 'string' &&
      typeof cache[`${prefix}_regime`] === 'string' &&
      Number.isFinite(cache[`${prefix}_dp_raw`])
    )
    if (cache.layoutMode === 'single-pipe' && !hasCurrentPart('p')) return this._emptyFluidResult()
    if (cache.layoutMode === 'single-slot' && !hasCurrentPart('s')) return this._emptyFluidResult()
    if (cache.layoutMode === 'dual' && (!hasCurrentPart('p') || !hasCurrentPart('s'))) return this._emptyFluidResult()
    if (!['single-pipe', 'single-slot', 'dual'].includes(cache.layoutMode)) return this._emptyFluidResult()

    return Object.assign(this._emptyFluidResult(), cache)
  },

  toggleModel(e) { this.setData({ isPowerLaw: e.detail.value, result: this._emptyFluidResult() }); },
  toggleFormula() { this.setData({ showFormula: !this.data.showFormula }); },

  onInput(e) {
    // For ui-form-field component, value is in e.detail.value
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;

    this.setData({ [field]: value, [`errors.${field}`]: false, pipeMissingText: '', slotMissingText: '', result: this._emptyFluidResult() });
    // ★ 触发防抖自动计算
    if (this._debouncedCalc) this._debouncedCalc();
  },

  // ★★★ 初始化防抖计算函数 ★★★
  _initDebounce() {
    if (!this._debouncedCalc) {
      this._debouncedCalc = debounce(() => {
        // 分项独立计算：管道和模头各自尝试
        this._tryCalcPipe();
        this._tryCalcSlot();
      }, 500);
    }
  },

  // ★★★ 分项计算：管道压降 ★★★
  _tryCalcPipe() {
    const d = this.data;
    // 检查通用必填字段
    if (!d.rho_wet || !d.pipe_Q) return;
    // 检查流变参数
    if (d.isPowerLaw && (!d.K_val || !d.n_val)) return;
    if (!d.isPowerLaw && !d.viscosity) return;
    // 检查管道专属字段
    if (!d.pipe_D || !d.pipe_L || d.pipe_dz === '' || d.pipe_K_loss === '') return;
    // 静默计算管道压降
    this._runMathSilent('pipe');
  },

  // ★★★ 分项计算：模头压降 ★★★
  _tryCalcSlot() {
    const d = this.data;
    // 检查通用必填字段
    if (!d.rho_wet || !d.pipe_Q) return;
    // 检查流变参数
    if (d.isPowerLaw && (!d.K_val || !d.n_val)) return;
    if (!d.isPowerLaw && !d.viscosity) return;
    // 检查模头专属字段
    if (!d.slot_W || !d.slot_H || !d.slot_Ls) return;
    // 静默计算模头压降
    this._runMathSilent('slot');
  },

  // ★★★ 静默计算（不弹Toast） ★★★
  _runMathSilent(mode) {
    const calculations = this._calculateFluid(mode);
    this._publishFluidCalculations(mode, calculations, true);
  },

  onInputFocus(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`focus.${field}`]: true });
  },

  onInputBlur(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`focus.${field}`]: false });
  },

  fmt(num) {
    return formatNumberObj(num);
  },

  _getFluidBaseInput() {
    const d = this.data;
    const rheology = d.isPowerLaw
      ? {
          model: FLUID_MODELS.POWER_LAW,
          consistency: parseFloat(d.K_val),
          flowBehaviorIndex: parseFloat(d.n_val)
        }
      : {
          model: FLUID_MODELS.NEWTONIAN,
          mu: parseFloat(d.viscosity) / 1000
        };

    return Object.assign({
      rho: parseFloat(d.rho_wet) * 1000,
      flowRate: parseFloat(d.pipe_Q) / 60000
    }, rheology);
  },

  _calculateFluid(mode) {
    const d = this.data;
    const baseInput = this._getFluidBaseInput();
    const calculations = {};

    if (mode === 'pipe' || mode === 'total') {
      calculations.pipe = calculateCircularPipe(Object.assign({}, baseInput, {
        diameter: parseFloat(d.pipe_D) / 1000,
        length: parseFloat(d.pipe_L),
        elevation: parseFloat(d.pipe_dz),
        lossCoefficient: parseFloat(d.pipe_K_loss)
      }));
    }

    if (mode === 'slot' || mode === 'total') {
      calculations.slot = calculateSlot(Object.assign({}, baseInput, {
        width: parseFloat(d.slot_W) / 1000,
        gap: parseFloat(d.slot_H) / 1e6,
        length: parseFloat(d.slot_Ls) / 1000
      }));
    }

    return calculations;
  },

  _readFormattedNumber(value) {
    if (!value || typeof value !== 'object' || value.b === '-') return null;
    const base = parseFloat(value.b);
    const exponent = Number.isFinite(value.p) ? value.p : 0;
    const parsed = base * Math.pow(10, exponent);
    return Number.isFinite(parsed) ? parsed : null;
  },

  _getPreviousFluidPart(prefix) {
    const result = this.data.result || {};
    if (result[`${prefix}_ok`] === false || result[`${prefix}_turb`]) return null;

    const storedRaw = result[`${prefix}_dp_raw`];
    const pressureKPa = Number.isFinite(storedRaw)
      ? storedRaw
      : this._readFormattedNumber(result[`${prefix}_dp`]);
    if (!Number.isFinite(pressureKPa)) return null;

    return {
      pressureKPa,
      dp: result[`${prefix}_dp`],
      re: result[`${prefix}_re`],
      viscosity: result[`${prefix}_visc`],
      shear: result[`${prefix}_shear`],
      model: result[`${prefix}_model`] || null,
      regime: result[`${prefix}_regime`] || 'laminar',
      pressureTerms: result[`${prefix}_pressure_pa`] || null
    };
  },

  _toFluidPart(calculation) {
    if (!calculation || !calculation.ok) return null;
    const pressureKPa = calculation.value / 1000;
    return {
      pressureKPa,
      dp: this.fmt(pressureKPa),
      re: this.fmt(calculation.reynolds),
      viscosity: this.fmt(calculation.apparentViscosity * 1000),
      shear: this.fmt(calculation.shearRate),
      model: calculation.model,
      regime: calculation.regime,
      pressureTerms: calculation.pressure
    };
  },

  _failureDiagnostic(calculation) {
    if (!calculation || calculation.ok) return null;
    return {
      errorCode: calculation.errorCode,
      reason: calculation.reason,
      velocity: Number.isFinite(calculation.velocity) ? calculation.velocity : null,
      reynolds: Number.isFinite(calculation.reynolds) ? calculation.reynolds : null,
      aspectRatio: Number.isFinite(calculation.aspectRatio) ? calculation.aspectRatio : null
    };
  },

  _composeFluidResult(pipePart, slotPart, failures) {
    const empty = this.fmt(NaN);
    const hasPipe = !!pipePart;
    const hasSlot = !!slotPart;
    const hasResult = hasPipe || hasSlot;
    let layoutMode = '';
    if (hasPipe && hasSlot) layoutMode = 'dual';
    else if (hasPipe) layoutMode = 'single-pipe';
    else if (hasSlot) layoutMode = 'single-slot';

    const pipePressure = hasPipe ? pipePart.pressureKPa : 0;
    const slotPressure = hasSlot ? slotPart.pressureKPa : 0;
    return {
      hasResult,
      layoutMode,
      total_dp: hasResult ? this.fmt(pipePressure + slotPressure) : empty,
      p_dp: hasPipe ? pipePart.dp : empty,
      p_re: hasPipe ? pipePart.re : '-',
      p_visc: hasPipe ? pipePart.viscosity : empty,
      p_shear: hasPipe ? pipePart.shear : empty,
      p_turb: false,
      p_ok: hasPipe,
      p_dp_raw: hasPipe ? pipePart.pressureKPa : null,
      p_model: hasPipe ? pipePart.model : null,
      p_regime: hasPipe ? pipePart.regime : null,
      p_pressure_pa: hasPipe ? pipePart.pressureTerms : null,
      p_failure: failures.pipe || null,
      p_failure_text: failures.pipe ? this._getFluidFailureText(failures.pipe) : '',
      s_dp: hasSlot ? slotPart.dp : empty,
      s_re: hasSlot ? slotPart.re : '-',
      s_visc: hasSlot ? slotPart.viscosity : empty,
      s_shear: hasSlot ? slotPart.shear : empty,
      s_turb: false,
      s_ok: hasSlot,
      s_dp_raw: hasSlot ? slotPart.pressureKPa : null,
      s_model: hasSlot ? slotPart.model : null,
      s_regime: hasSlot ? slotPart.regime : null,
      s_pressure_pa: hasSlot ? slotPart.pressureTerms : null,
      s_failure: failures.slot || null,
      s_failure_text: failures.slot ? this._getFluidFailureText(failures.slot) : ''
    };
  },

  _publishFluidCalculations(mode, calculations, preserveOther) {
    let pipePart = preserveOther && mode === 'slot' ? this._getPreviousFluidPart('p') : null;
    let slotPart = preserveOther && mode === 'pipe' ? this._getPreviousFluidPart('s') : null;
    const failures = { pipe: null, slot: null };

    if (calculations.pipe) {
      pipePart = this._toFluidPart(calculations.pipe);
      failures.pipe = this._failureDiagnostic(calculations.pipe);
    }
    if (calculations.slot) {
      slotPart = this._toFluidPart(calculations.slot);
      failures.slot = this._failureDiagnostic(calculations.slot);
    }

    const failure = failures.pipe || failures.slot;
    if (mode === 'total' && failure) {
      pipePart = null;
      slotPart = null;
    }

    this.setData({
      result: this._composeFluidResult(pipePart, slotPart, failures),
      pipeMissingText: '',
      slotMissingText: ''
    });
    return failure;
  },

  _getFluidFailureMessage(failure) {
    return this._getFluidFailureText(failure)
  },

  _getFluidFailureText(failure) {
    if (!failure) return ''
    if (failure.reason === 'slot_aspect_ratio_below_limit') return '宽高比 W/H < 10，不满足宽缝近似'
    if (failure.reason === 'laminar_reynolds_limit_exceeded') return '超过 Re 2100 层流筛查边界，当前模型不适用'
    if (failure.errorCode === ERROR_CODES.NUMERIC_ERROR) return '中间数值溢出或非有限，无法发布结果'
    return '输入参数无效，请检查单位、正值和损失系数'
  },

  // 🔥 核心：确保使用的是自定义弹窗，避免白色背景 🔥
  confirmReset() {
    this.setData({ showResetModal: true });
  },
  cancelReset() { this.setData({ showResetModal: false }); },
  execReset() {
    this.setData({
      rho_wet: '', viscosity: '', K_val: '', n_val: '',
      pipe_Q: '', pipe_D: '', pipe_L: '', pipe_dz: '', pipe_K_loss: '',
      slot_W: '', slot_H: '', slot_Ls: '',
      errors: {}, pipeMissingText: '', slotMissingText: '',
      result: { hasResult: false },
      showResetModal: false
    });
  },

  openRPMModal() {
    this.setData({
      showRPMModal: true,
      temp_rpm: '',
      temp_disp: '',
      rpmResult: ''
    });
  },
  closeRPMModal() { this.setData({ showRPMModal: false }); },

  // RPM 弹窗输入处理 - 实时计算
  onRPMInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({ [field]: value });
    // 实时计算
    this.calcRPMResult();
  },

  // RPM 弹窗焦点管理
  onRPMFocus(e) {
    const field = e.currentTarget.dataset.field;
    const key = field === 'temp_disp' ? 'rpm_dp' : 'rpm_n';
    this.setData({ [`focus.${key}`]: true });
  },

  onRPMBlur(e) {
    const field = e.currentTarget.dataset.field;
    const key = field === 'temp_disp' ? 'rpm_dp' : 'rpm_n';
    this.setData({ [`focus.${key}`]: false });
  },

  preventBubble() {
    // 阻止冒泡专用
  },

  // 实时计算流量结果
  calcRPMResult() {
    const n = parseFloat(this.data.temp_rpm);
    const dp = parseFloat(this.data.temp_disp);
    if (!isNaN(n) && !isNaN(dp) && n > 0 && dp > 0) {
      const val = dp * n / 1000;
      const showVal = parseFloat(val.toPrecision(6)).toString();
      this.setData({ rpmResult: showVal });
    } else {
      this.setData({ rpmResult: '' });
    }
  },

  // 应用结果到表单
  applyRPMResult() {
    if (this.data.rpmResult) {
      this.setData({
        pipe_Q: this.data.rpmResult,
        'errors.pipe_Q': false,
        showRPMModal: false
      });
      wx.showToast({ title: '已应用', icon: 'success' });
    }
  },

  // 保留旧方法兼容性
  onDispInput(e) { this.setData({ temp_disp: e.detail.value }); this.calcRPMResult(); },
  calcRPMToQ() { this.applyRPMResult(); },

  openKModal() { this.setData({ showKModal: true }); },
  closeKModal() { this.setData({ showKModal: false }); },
  addKFactor(e) {
    const kAdd = parseFloat(e.currentTarget.dataset.k);
    let cur = parseFloat(this.data.pipe_K_loss) || 0;
    this.setData({ pipe_K_loss: (cur + kAdd).toFixed(2), 'errors.pipe_K_loss': false, showKModal: false });
  },

  openHistoryModal() {
    wx.navigateTo({
      url: '/pages/history/index?type=fluid'
    });
  },
  closeHistoryModal() { this.setData({ showHistoryModal: false }); },

  loadLocalHistory() {
    const all = wx.getStorageSync('calc_history') || [];
    const myHist = all.filter(i => i.module === 'fluid').reverse();
    this.setData({ localHistory: myHist });
  },

  deleteHistoryItem(e) {
    const id = e.currentTarget.dataset.id;
    if (id) {
      this.setData({
        showDeleteModal: true,
        pendingDeleteId: id
      });
    }
  },

  confirmDelete() {
    const id = this.data.pendingDeleteId;
    if (id) {
      deleteHistory(id);
      this.loadLocalHistory();
      if (wx.vibrateShort) wx.vibrateShort();
      wx.showToast({ title: '已删除', icon: 'success' });
    }
    this.setData({ showDeleteModal: false, pendingDeleteId: null });
  },

  cancelDelete() {
    this.setData({ showDeleteModal: false, pendingDeleteId: null });
  },

  restoreHistory(e) {
    const idx = e.currentTarget.dataset.index;
    const item = this.data.localHistory[idx];
    const raw = item.rawData;

    if (raw) {
      this.setData({
        rho_wet: restoreValue(raw.rho_wet),
        isPowerLaw: restoreValue(raw.isPowerLaw, false),
        viscosity: restoreValue(raw.viscosity),
        K_val: restoreValue(raw.K_val),
        n_val: restoreValue(raw.n_val),
        pipe_Q: restoreValue(raw.pipe_Q),
        pipe_D: restoreValue(raw.pipe_D),
        pipe_L: restoreValue(raw.pipe_L),
        pipe_dz: restoreValue(raw.pipe_dz),
        pipe_K_loss: restoreValue(raw.pipe_K_loss),
        slot_W: restoreValue(raw.slot_W),
        slot_H: restoreValue(raw.slot_H),
        slot_Ls: restoreValue(raw.slot_Ls),
        result: this._sanitizeCachedResult(raw.resultCache)
      });
      this.closeHistoryModal();
      wx.showToast({ title: '参数已填入', icon: 'success' });
    }
  },

  saveHistory() {
    const d = this.data;
    const r = d.result;
    if (!r.hasResult || r.p_failure || r.s_failure) {
      wx.showToast({ title: '当前模型不适用，不能保存', icon: 'none' })
      return
    }

    const fmtStr = (obj) => obj.s ? (obj.b + 'e' + obj.p) : obj.b;

    const displayData = [
      { k: '【结果】总压降', v: fmtStr(r.total_dp) + ' kPa' },
      { k: '【输入】流量Q', v: d.pipe_Q + ' L/min' },
      { k: '【输入】密度ρ', v: d.rho_wet + ' g/cm³' }
    ];
    if (d.pipe_D) displayData.push({ k: '【输入】管径D', v: d.pipe_D + ' mm' });
    if (d.isPowerLaw) {
      displayData.push({ k: '【输入】幂律参数', v: `K=${d.K_val} Pa·sⁿ，n=${d.n_val}` });
    } else {
      displayData.push({ k: '【输入】动力黏度μ', v: d.viscosity + ' cP' });
    }
    if (d.slot_H) displayData.push({ k: '【输入】完整间隙H', v: d.slot_H + ' μm' });
    if (r.p_model) displayData.push({ k: '【模型】管路', v: `${r.p_model} / ${r.p_regime}` });
    if (r.s_model) displayData.push({ k: '【模型】狭缝', v: `${r.s_model} / ${r.s_regime}` });

    const rawData = {
      rho_wet: d.rho_wet, isPowerLaw: d.isPowerLaw, viscosity: d.viscosity,
      K_val: d.K_val, n_val: d.n_val,
      pipe_Q: d.pipe_Q, pipe_D: d.pipe_D, pipe_L: d.pipe_L, pipe_dz: d.pipe_dz, pipe_K_loss: d.pipe_K_loss,
      slot_W: d.slot_W, slot_H: d.slot_H, slot_Ls: d.slot_Ls,
      calculationVersion: 2,
      resultCache: d.result
    };

    // 使用统一历史管理
    saveHistory('fluid', 'pressure', displayData, rawData);

    this.loadLocalHistory();
    wx.showToast({ title: '已保存', icon: 'success' });
  },


  handleCalc(e) {
    const mode = e.currentTarget.dataset.mode;
    const d = this.data;
    let err = {};
    let missingP = [], missingS = [];

    if (!d.rho_wet) { err.rho_wet = true; missingP.push('ρ'); missingS.push('ρ'); }
    if (d.isPowerLaw) {
      if (!d.K_val) { err.K_val = true; missingP.push('K'); missingS.push('K'); }
      if (!d.n_val) { err.n_val = true; missingP.push('n'); missingS.push('n'); }
    } else {
      if (!d.viscosity) { err.viscosity = true; missingP.push('μ'); missingS.push('μ'); }
    }
    if (!d.pipe_Q) { err.pipe_Q = true; missingP.push('Q'); missingS.push('Q'); }

    if (mode === 'pipe' || mode === 'total') {
      if (!d.pipe_D) { err.pipe_D = true; missingP.push('D'); }
      if (!d.pipe_L) { err.pipe_L = true; missingP.push('L'); }
      if (d.pipe_dz === '') { err.pipe_dz = true; missingP.push('Δz'); }
      if (d.pipe_K_loss === '') { err.pipe_K_loss = true; missingP.push('ΣK_L'); }
    }

    if (mode === 'slot' || mode === 'total') {
      if (!d.slot_W) { err.slot_W = true; missingS.push('W'); }
      if (!d.slot_H) { err.slot_H = true; missingS.push('H'); }
      if (!d.slot_Ls) { err.slot_Ls = true; missingS.push('Ls'); }
    }

    this.setData({ errors: err });
    let pText = missingP.length > 0 ? `* 缺: ${missingP.join(', ')}` : '';
    let sText = missingS.length > 0 ? `* 缺: ${missingS.join(', ')}` : '';

    if (mode === 'pipe' && pText) { this.setData({ pipeMissingText: pText }); return; }
    if (mode === 'slot' && sText) { this.setData({ slotMissingText: sText }); return; }
    if (mode === 'total' && (pText || sText)) {
      this.setData({ pipeMissingText: pText, slotMissingText: sText });
      return;
    }

    this.runMath(mode);
  },

  runMath(mode) {
    const calculations = this._calculateFluid(mode);
    const failure = this._publishFluidCalculations(mode, calculations, false);
    if (failure) {
      wx.showToast({ title: this._getFluidFailureMessage(failure), icon: 'none' });
      return;
    }

    let tip = '计算完成';
    if (mode === 'pipe') tip = '已计算管道压降';
    else if (mode === 'slot') tip = '已计算模头压降';
    else if (mode === 'total') tip = '全部已更新';

    wx.showToast({ title: tip, icon: 'success' });
  }
})
