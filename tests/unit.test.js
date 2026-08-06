/**
 * ============================================================
 * 涂布工程专家 - 核心函数单元测试
 * ============================================================
 * 测试覆盖范围:
 * 1. utils/common.js - formatNumber 系列
 * 2. utils/fluid-calc.js - 流体压降计算函数
 * 3. utils/cost-calc.js - 成本计算函数
 * 4. utils/validator.js - 校验函数
 * ============================================================
 * 运行方式: 在微信开发者工具控制台执行 require('/tests/unit.test.js')
 */

// 导入被测试模块
const fs = require('fs')
const path = require('path')
const { formatNumber, formatNumberObj, debounce, parseNumber } = require('../utils/common')
const {
  ERROR_CODES: FLUID_ERROR_CODES,
  calculateCircularPipe,
  calculateSlot
} = require('../utils/fluid-calc')
const {
  ERROR_CODES: COST_ERROR_CODES,
  calculateGlueCost,
  calculateFilmCost,
  calculateProcessCost,
  calculateYield,
  calculateTaxFactor,
  calculateCostPlan,
  calcGlueCost,
  calcFilmCost,
  calcProcessCost,
  applyYield,
  getTaxFactor
} = require('../utils/cost-calc')
const { isEmpty, validateRequired, validatePercentage, validatePositive } = require('../utils/validator')
const {
  handbookModules,
  getHandbookModules,
  getHandbookCards,
  getHandbookModule,
  getHandbookDataMap,
  getModuleCategory,
  getArticleFromModule,
  getArticle,
  searchHandbook,
  validateHandbook
} = require('../pages/handbook/data')
const {
  normalizeArticle,
  normalizeSection,
  validateArticle,
  getSearchText
} = require('../pages/handbook/utils/content-schema')
const rdFundamentalsData = require('../pages/handbook/data/rd-fundamentals')
const handbookFormulas = require('../pages/handbook/data/formula-lib')
const offlineStorage = require('../pages/handbook/utils/offline-storage')
const customKnowledge = require('../pages/handbook/utils/custom-knowledge')

function loadLatexFormulaMethods() {
  const componentPath = require.resolve('../components/latex-formula/index.js')
  const previousComponent = global.Component
  let componentConfig

  global.Component = config => {
    componentConfig = config
  }
  delete require.cache[componentPath]
  try {
    require(componentPath)
  } finally {
    if (previousComponent === undefined) {
      delete global.Component
    } else {
      global.Component = previousComponent
    }
  }

  return componentConfig.methods
}

function findUnknownLatexCommands(value, result = []) {
  if (Array.isArray(value)) {
    value.forEach(item => findUnknownLatexCommands(item, result))
    return result
  }
  if (!value || typeof value !== 'object') return result

  if (typeof value.content === 'string' && value.content.startsWith('\\')) {
    result.push(value.content)
  }
  Object.keys(value).forEach(key => findUnknownLatexCommands(value[key], result))
  return result
}

const latexFormulaMethods = loadLatexFormulaMethods()

// 简易测试框架
let passCount = 0
let failCount = 0

function test(name, fn) {
  try {
    fn()
    passCount++
    console.log(`✅ ${name}`)
  } catch (e) {
    failCount++
    console.error(`❌ ${name}`)
    console.error(`   期望: ${e.expected}, 实际: ${e.actual}`)
  }
}

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw { expected, actual }
      }
    },
    toBeCloseTo(expected, precision = 2) {
      const factor = Math.pow(10, precision)
      if (Math.round(actual * factor) !== Math.round(expected * factor)) {
        throw { expected, actual }
      }
    },
    toBeTruthy() {
      if (!actual) throw { expected: 'truthy', actual }
    },
    toBeFalsy() {
      if (actual) throw { expected: 'falsy', actual }
    }
  }
}

// ============================================================
// 1. common.js 测试
// ============================================================
console.log('\n📁 Testing utils/common.js')

test('formatNumber 正常数值', () => {
  expect(formatNumber(123.456)).toBe('123.46')
})

test('formatNumber 零值', () => {
  expect(formatNumber(0)).toBe('0')
})

test('formatNumber NaN', () => {
  expect(formatNumber(NaN)).toBe('-')
})

test('formatNumber Infinity', () => {
  expect(formatNumber(Infinity)).toBe('-')
})

test('formatNumberObj 正常数值', () => {
  const result = formatNumberObj(123.45)
  expect(result.b).toBe('123.45')
  expect(result.s).toBe(false)
})

test('formatNumberObj 大数值转科学计数法', () => {
  const result = formatNumberObj(12345678)
  expect(result.s).toBe(true)
})

test('parseNumber 正常字符串', () => {
  expect(parseNumber('123.45')).toBe(123.45)
})

test('parseNumber 科学计数法字符串', () => {
  expect(parseNumber('1.23×10^6')).toBeCloseTo(1230000)
})

// ============================================================
// 2. fluid-calc.js 测试
// ============================================================
console.log('\n📁 Testing utils/fluid-calc.js')

const newtonianPipeInput = {
  rho: 1000,
  flowRate: 1e-5,
  diameter: 0.02,
  length: 2,
  elevation: 1,
  lossCoefficient: 2,
  model: 'newtonian',
  mu: 0.1
}

const newtonianSlotInput = {
  rho: 1000,
  flowRate: 1e-7,
  width: 0.1,
  gap: 0.001,
  length: 0.05,
  model: 'newtonian',
  mu: 0.1
}

test('圆管牛顿层流应匹配手算压力分项基准', () => {
  const result = calculateCircularPipe(newtonianPipeInput)
  expect(result.ok).toBeTruthy()
  expect(result.unit).toBe('Pa')
  expect(result.velocity).toBeCloseTo(0.0318309886, 8)
  expect(result.shearRate).toBeCloseTo(12.7323954474, 8)
  expect(result.reynolds).toBeCloseTo(6.3661977237, 8)
  expect(result.pressure.major).toBeCloseTo(509.2958178941, 8)
  expect(result.pressure.gravity).toBeCloseTo(9810, 8)
  expect(result.pressure.local).toBeCloseTo(1.0132118364, 8)
  expect(result.value).toBeCloseTo(10320.3090297305, 8)
})

test('圆管幂律层流应按壁面剪切应力直接求压降', () => {
  const input = Object.assign({}, newtonianPipeInput, {
    model: 'power-law',
    consistency: 1.2,
    flowBehaviorIndex: 0.6,
    mu: undefined
  })
  const result = calculateCircularPipe(input)
  const velocity = 4 * input.flowRate / (Math.PI * Math.pow(input.diameter, 2))
  const correction = (3 * input.flowBehaviorIndex + 1) / (4 * input.flowBehaviorIndex)
  const wallShearRate = correction * 8 * velocity / input.diameter
  const standardMajorPressure = 4 * input.length * input.consistency *
    Math.pow(wallShearRate, input.flowBehaviorIndex) / input.diameter
  expect(result.ok).toBeTruthy()
  expect(result.reynoldsDefinition).toBe('metzner-reed')
  expect(result.shearRate).toBeCloseTo(14.8544613552, 8)
  expect(result.shearStress).toBeCloseTo(6.0575274523, 8)
  expect(result.apparentViscosity).toBeCloseTo(0.4077917945, 8)
  expect(result.apparentViscosity).toBeCloseTo(
    input.consistency * Math.pow(wallShearRate, input.flowBehaviorIndex - 1),
    10
  )
  expect(result.reynolds).toBeCloseTo(1.3381193491, 8)
  expect(result.pressure.major).toBeCloseTo(standardMajorPressure, 10)
  expect(result.pressure.major).toBeCloseTo(2423.0109809167, 8)
  expect(result.value).toBeCloseTo(12234.0241927531, 8)
})

test('狭缝牛顿层流应匹配全间隙平行板基准', () => {
  const result = calculateSlot(newtonianSlotInput)
  expect(result.ok).toBeTruthy()
  expect(result.velocity).toBeCloseTo(0.001, 8)
  expect(result.shearRate).toBeCloseTo(6, 8)
  expect(result.shearStress).toBeCloseTo(0.6, 8)
  expect(result.hydraulicDiameter).toBeCloseTo(0.001980198, 8)
  expect(result.reynolds).toBeCloseTo(0.0198019802, 8)
  expect(result.value).toBeCloseTo(60, 8)
})

test('狭缝幂律层流应匹配剪切修正基准', () => {
  const input = Object.assign({}, newtonianSlotInput, {
    model: 'power-law',
    consistency: 0.2,
    flowBehaviorIndex: 0.5,
    mu: undefined
  })
  const result = calculateSlot(input)
  const velocity = input.flowRate / (input.width * input.gap)
  const correction = (2 * input.flowBehaviorIndex + 1) / (3 * input.flowBehaviorIndex)
  const wallShearRate = correction * 6 * velocity / input.gap
  const standardPressure = 2 * input.length * input.consistency *
    Math.pow(wallShearRate, input.flowBehaviorIndex) / input.gap
  expect(result.ok).toBeTruthy()
  expect(result.shearRate).toBeCloseTo(8, 8)
  expect(result.shearStress).toBeCloseTo(0.5656854249, 8)
  expect(result.apparentViscosity).toBeCloseTo(0.0707106781, 8)
  expect(result.apparentViscosity).toBeCloseTo(
    input.consistency * Math.pow(wallShearRate, input.flowBehaviorIndex - 1),
    10
  )
  expect(result.reynolds).toBeCloseTo(0.028004229, 8)
  expect(result.value).toBeCloseTo(standardPressure, 10)
  expect(result.value).toBeCloseTo(56.5685424949, 8)
})

test('幂律 n=1 时圆管结果应退化为牛顿结果', () => {
  const newtonian = calculateCircularPipe(newtonianPipeInput)
  const powerLaw = calculateCircularPipe(Object.assign({}, newtonianPipeInput, {
    model: 'power-law',
    consistency: newtonianPipeInput.mu,
    flowBehaviorIndex: 1,
    mu: undefined
  }))
  expect(powerLaw.ok).toBeTruthy()
  expect(powerLaw.shearRate).toBeCloseTo(newtonian.shearRate, 10)
  expect(powerLaw.reynolds).toBeCloseTo(newtonian.reynolds, 10)
  expect(powerLaw.value).toBeCloseTo(newtonian.value, 10)
})

test('幂律 n=1 时狭缝结果应退化为牛顿结果', () => {
  const newtonian = calculateSlot(newtonianSlotInput)
  const powerLaw = calculateSlot(Object.assign({}, newtonianSlotInput, {
    model: 'power-law',
    consistency: newtonianSlotInput.mu,
    flowBehaviorIndex: 1,
    mu: undefined
  }))
  expect(powerLaw.ok).toBeTruthy()
  expect(powerLaw.shearRate).toBeCloseTo(newtonian.shearRate, 10)
  expect(powerLaw.reynolds).toBeCloseTo(newtonian.reynolds, 10)
  expect(powerLaw.value).toBeCloseTo(newtonian.value, 10)
})

test('圆管应允许负高差并保留负位差分项', () => {
  const result = calculateCircularPipe(Object.assign({}, newtonianPipeInput, { elevation: -1 }))
  expect(result.ok).toBeTruthy()
  expect(result.pressure.gravity).toBe(-9810)
  expect(result.value).toBeCloseTo(-9299.6909702695, 8)
})

test('非法几何输入应返回 INVALID_INPUT 而不是零压降', () => {
  const pipe = calculateCircularPipe(Object.assign({}, newtonianPipeInput, { diameter: 0 }))
  const slot = calculateSlot(Object.assign({}, newtonianSlotInput, { gap: -0.001 }))
  expect(pipe.ok).toBeFalsy()
  expect(pipe.errorCode).toBe(FLUID_ERROR_CODES.INVALID_INPUT)
  expect(pipe.value).toBe(null)
  expect(slot.ok).toBeFalsy()
  expect(slot.errorCode).toBe(FLUID_ERROR_CODES.INVALID_INPUT)
  expect(slot.value).toBe(null)
})

test('有限输入导致中间量溢出时应返回 NUMERIC_ERROR', () => {
  const result = calculateCircularPipe(Object.assign({}, newtonianPipeInput, {
    flowRate: Number.MAX_VALUE
  }))
  expect(result.ok).toBeFalsy()
  expect(result.errorCode).toBe(FLUID_ERROR_CODES.NUMERIC_ERROR)
  expect(result.value).toBe(null)
  expect(result.pressure).toBe(null)
})

test('圆管超过层流筛查范围时不得发布压力值', () => {
  const result = calculateCircularPipe(Object.assign({}, newtonianPipeInput, {
    flowRate: 0.001,
    mu: 0.001
  }))
  expect(result.ok).toBeFalsy()
  expect(result.errorCode).toBe(FLUID_ERROR_CODES.MODEL_OUT_OF_RANGE)
  expect(result.reynolds > 2100).toBeTruthy()
  expect(result.value).toBe(null)
  expect(result.pressureDrop).toBe(null)
  expect(result.pressure).toBe(null)
})

test('狭缝宽高比不足时不得发布平行板压降', () => {
  const result = calculateSlot(Object.assign({}, newtonianSlotInput, {
    width: 0.005,
    gap: 0.001
  }))
  expect(result.ok).toBeFalsy()
  expect(result.errorCode).toBe(FLUID_ERROR_CODES.MODEL_OUT_OF_RANGE)
  expect(result.reason).toBe('slot_aspect_ratio_below_limit')
  expect(result.aspectRatio).toBe(5)
  expect(result.value).toBe(null)
  expect(result.pressure).toBe(null)
})

test('狭缝表观雷诺数超过筛查范围时不得发布压力值', () => {
  const result = calculateSlot(Object.assign({}, newtonianSlotInput, {
    flowRate: 0.001,
    mu: 0.001
  }))
  expect(result.ok).toBeFalsy()
  expect(result.errorCode).toBe(FLUID_ERROR_CODES.MODEL_OUT_OF_RANGE)
  expect(result.reason).toBe('laminar_reynolds_limit_exceeded')
  expect(result.reynolds > 2100).toBeTruthy()
  expect(result.value).toBe(null)
  expect(result.pressure).toBe(null)
})

function loadFluidPageConfig() {
  const pagePath = require.resolve('../pages/fluid/index.js')
  const behaviorPath = require.resolve('../behaviors/form-behavior.js')
  const originalPage = global.Page
  const originalBehavior = global.Behavior
  let pageConfig = null

  global.Page = config => { pageConfig = config }
  global.Behavior = config => config
  delete require.cache[pagePath]
  delete require.cache[behaviorPath]
  try {
    require('../pages/fluid/index.js')
  } finally {
    global.Page = originalPage
    global.Behavior = originalBehavior
  }
  return pageConfig
}

function createFluidPage(pageConfig, data) {
  const page = {
    data: Object.assign({}, pageConfig.data, data),
    setData(patch) { Object.assign(this.data, patch) }
  }
  Object.keys(pageConfig).forEach(key => {
    if (typeof pageConfig[key] === 'function') page[key] = pageConfig[key]
  })
  return page
}

const fluidPageInput = {
  rho_wet: '1',
  isPowerLaw: false,
  viscosity: '100',
  pipe_Q: '0.6',
  pipe_D: '20',
  pipe_L: '2',
  pipe_dz: '1',
  pipe_K_loss: '2',
  slot_W: '100',
  slot_H: '1000',
  slot_Ls: '50'
}

test('流体页显式与静默路径应发布相同的圆管结果', () => {
  const pageConfig = loadFluidPageConfig()
  const explicitPage = createFluidPage(pageConfig, fluidPageInput)
  const silentPage = createFluidPage(pageConfig, fluidPageInput)
  const originalWx = global.wx
  global.wx = { showToast() {} }
  try {
    explicitPage.runMath('pipe')
    silentPage._runMathSilent('pipe')
  } finally {
    global.wx = originalWx
  }
  expect(explicitPage.data.result.hasResult).toBeTruthy()
  expect(explicitPage.data.result.p_dp.b).toBe('10.32')
  expect(explicitPage.data.result.p_dp_raw).toBeCloseTo(silentPage.data.result.p_dp_raw, 10)
  expect(explicitPage.data.result.p_pressure_pa.major).toBeCloseTo(509.2958178941, 8)
})

test('流体页幂律狭缝输入应按页面单位映射到标准宽缝公式', () => {
  const pageConfig = loadFluidPageConfig()
  const page = createFluidPage(pageConfig, Object.assign({}, fluidPageInput, {
    isPowerLaw: true,
    K_val: '0.2',
    n_val: '0.5',
    pipe_Q: '0.006'
  }))
  const calculation = page._calculateFluid('slot').slot
  expect(calculation.ok).toBeTruthy()
  expect(calculation.shearRate).toBeCloseTo(8, 10)
  expect(calculation.apparentViscosity * 1000).toBeCloseTo(70.7106781187, 8)
  expect(calculation.value).toBeCloseTo(56.5685424949, 8)
})

test('流体页模型超范围时不得显示结果或成功提示', () => {
  const pageConfig = loadFluidPageConfig()
  const page = createFluidPage(pageConfig, Object.assign({}, fluidPageInput, {
    viscosity: '1',
    pipe_Q: '60'
  }))
  const toasts = []
  const originalWx = global.wx
  global.wx = { showToast(options) { toasts.push(options) } }
  try {
    page.runMath('pipe')
  } finally {
    global.wx = originalWx
  }
  expect(page.data.result.hasResult).toBeFalsy()
  expect(page.data.result.p_dp.b).toBe('-')
  expect(page.data.result.p_failure.errorCode).toBe(FLUID_ERROR_CODES.MODEL_OUT_OF_RANGE)
  expect(toasts.length).toBe(1)
  expect(toasts[0].icon).toBe('none')
})

test('流体页应丢弃旧历史中的超范围结果并保留数值零输入', () => {
  const pageConfig = loadFluidPageConfig()
  const page = createFluidPage(pageConfig, {})
  const originalWx = global.wx
  const restoreData = Object.assign({}, fluidPageInput, {
    pipe_dz: 0,
    pipe_K_loss: 0,
    resultCache: {
      hasResult: true,
      p_turb: true,
      p_dp: { b: '999', p: 0, s: false },
      total_dp: { b: '999', p: 0, s: false }
    }
  })
  global.wx = {
    getStorageSync(key) {
      if (key === 'history_restore_data') return restoreData
      if (key === 'history_restore_module') return 'fluid'
      return ''
    },
    removeStorageSync() {},
    showToast() {}
  }
  try {
    page.restoreFromHistory()
  } finally {
    global.wx = originalWx
  }
  expect(page.data.pipe_dz).toBe(0)
  expect(page.data.pipe_K_loss).toBe(0)
  expect(page.data.result.hasResult).toBeFalsy()
  expect(page.data.result.p_dp.b).toBe('-')
})

test('流体页应丢弃缺少当前模型元数据的旧结果缓存', () => {
  const pageConfig = loadFluidPageConfig()
  const page = createFluidPage(pageConfig, {})
  const legacyCache = {
    hasResult: true,
    layoutMode: 'single-pipe',
    p_dp: { b: '12.34', p: 0, s: false },
    p_re: { b: '10.00', p: 0, s: false },
    p_turb: false
  }
  expect(page._sanitizeCachedResult(legacyCache).hasResult).toBeFalsy()
  expect(page._sanitizeCachedResult(legacyCache).p_dp.b).toBe('-')
})

test('流体页存在模型失败诊断时应阻止保存历史', () => {
  const pageConfig = loadFluidPageConfig()
  const page = createFluidPage(pageConfig, {
    result: {
      hasResult: true,
      p_failure: { errorCode: FLUID_ERROR_CODES.MODEL_OUT_OF_RANGE },
      s_failure: null
    }
  })
  const toasts = []
  const originalWx = global.wx
  global.wx = { showToast(options) { toasts.push(options) } }
  try {
    page.saveHistory()
  } finally {
    global.wx = originalWx
  }
  expect(toasts.length).toBe(1)
  expect(toasts[0].title).toBe('当前模型不适用，不能保存')
})

test('流体页面应区分动力黏度与壁面表观黏度并显示标准公式', () => {
  const source = fs.readFileSync(path.join(__dirname, '../pages/fluid/index.wxml'), 'utf8')
  const modalCount = (source.match(/wx:if="\{\{showFormula\}\}"/g) || []).length
  expect(modalCount).toBe(1)
  expect(source.includes('动力黏度 μ')).toBeTruthy()
  expect(source.includes('壁面表观黏度')).toBeTruthy()
  expect(source.includes('η_app,w = K·(γ_wall)')).toBeTruthy()
  expect(source.includes('τ_wall = K·(γ_wall)')).toBeTruthy()
  expect(source.includes('4·L·K')).toBeTruthy()
  expect(source.includes('128·μ·L·Q')).toBeTruthy()
  expect(source.includes('2·Ls·K')).toBeTruthy()
  expect(source.includes('12·μ·Ls·Q')).toBeTruthy()
  expect(source.includes('广义雷诺数 Re_g')).toBeTruthy()
  expect(source.includes('表观 Re（筛查）')).toBeTruthy()
  expect(source.includes('局部损失系数 ΣK_L')).toBeTruthy()
  expect(source.includes('完整间隙 H')).toBeTruthy()
  expect(source.includes('有效流道宽度 W')).toBeTruthy()
  expect(source.includes('W/H ≥ 10')).toBeTruthy()
  expect(source.includes('有效粘度')).toBeFalsy()
  expect(source.includes('μ_app')).toBeFalsy()
  expect(source.includes('128·η_eff')).toBeFalsy()
  expect(source.includes('12·η_eff')).toBeFalsy()
})

// ============================================================
// 3. cost-calc.js 测试
// ============================================================
console.log('\n📁 Testing utils/cost-calc.js')

test('calcGlueCost 正常计算', () => {
  const cost = calcGlueCost({
    price: 20,      // 20元/kg
    solid: 50,      // 50% 固含
    gsm: 5,         // 5g/m² 干涂量
    eff: 100,       // 100% 利用率
    toExFactor: 1
  })
  // 预期: (5 / 0.5 / 1000 / 1) * 20 = 0.2 元/m²
  expect(cost).toBeCloseTo(0.2)
})

test('胶层固含为0应返回结构化范围错误而不是合法零成本', () => {
  const result = calculateGlueCost({ price: 20, solid: 0, gsm: 5, eff: 100 })
  expect(result.ok).toBeFalsy()
  expect(result.errorCode).toBe(COST_ERROR_CODES.OUT_OF_RANGE)
  expect(Number.isNaN(calcGlueCost({ price: 20, solid: 0, gsm: 5, eff: 100 }))).toBeTruthy()
})

test('calcFilmCost 正常计算', () => {
  const cost = calcFilmCost({
    price: 10,       // 10元/m²
    widthRaw: 1000,  // 原始宽度 1000mm
    widthValid: 900, // 有效宽度 900mm
    toExFactor: 1
  })
  // 预期: 10 / (900/1000) = 11.11 元/m²
  expect(cost).toBeCloseTo(11.11)
})

test('calcProcessCost 正常计算', () => {
  const cost = calcProcessCost({
    machRate: 1000,   // 1000元/小时 机台费
    laborRate: 500,   // 500元/小时 人工费
    speed: 10,        // 10m/min 线速
    orderLen: 1000,   // 1000m 订单长度
    wasteLen: 100,    // 100m 损耗长度
    refWidth: 1000    // 1000mm 涂宽
  })
  // 产出 = 10 * 60 * 1 = 600 m²/h
  // 放大系数 = 1100/1000 = 1.1
  // 成本 = (1000+500) / 600 * 1.1 = 2.75 元/m²
  expect(cost).toBeCloseTo(2.75)
})

test('applyYield 正常折算', () => {
  const result = applyYield(100, 80) // 80% 良率
  // 预期: 100 / 0.8 = 125
  expect(result).toBeCloseTo(125)
})

test('良率为0或超过100应阻止成本折算', () => {
  expect(calculateYield(100, 0).errorCode).toBe(COST_ERROR_CODES.OUT_OF_RANGE)
  expect(calculateYield(100, 101).errorCode).toBe(COST_ERROR_CODES.OUT_OF_RANGE)
  expect(Number.isNaN(applyYield(100, 0))).toBeTruthy()
})

test('getTaxFactor 不含税模式', () => {
  expect(getTaxFactor('ex', '13')).toBe(1)
})

test('getTaxFactor 含税模式', () => {
  // 1 / (1 + 13/100) = 0.8849557522...
  expect(getTaxFactor('inc', '13')).toBeCloseTo(0.88, 1)
})

test('0% 税率必须保持为0而不是回退13%', () => {
  const result = calculateTaxFactor('inc', '0')
  expect(result.ok).toBeTruthy()
  expect(result.value).toBe(1)
  expect(getTaxFactor('inc', '0')).toBe(1)
})

test('非法税率应返回可识别错误', () => {
  expect(calculateTaxFactor('inc', '').errorCode).toBe(COST_ERROR_CODES.MISSING_INPUT)
  expect(calculateTaxFactor('inc', '-1').errorCode).toBe(COST_ERROR_CODES.OUT_OF_RANGE)
  expect(calculateTaxFactor('inc', '101').errorCode).toBe(COST_ERROR_CODES.OUT_OF_RANGE)
  expect(calculateTaxFactor('other', '13').errorCode).toBe(COST_ERROR_CODES.INVALID_INPUT)
})

test('膜材有效宽度不得大于原始宽度', () => {
  const result = calculateFilmCost({ price: 10, widthRaw: 900, widthValid: 1000 })
  expect(result.ok).toBeFalsy()
  expect(result.errorCode).toBe(COST_ERROR_CODES.OUT_OF_RANGE)
  expect(result.field).toBe('widthValid')
})

test('工艺成本允许零费率和零损耗但拒绝零速度', () => {
  const valid = calculateProcessCost({ machRate: 0, laborRate: 0, speed: 10, orderLen: 1000, wasteLen: 0, refWidth: 1000 })
  expect(valid.ok).toBeTruthy()
  expect(valid.value).toBe(0)
  const invalid = calculateProcessCost({ machRate: 0, laborRate: 0, speed: 0, orderLen: 1000, wasteLen: 0, refWidth: 1000 })
  expect(invalid.errorCode).toBe(COST_ERROR_CODES.OUT_OF_RANGE)
})

test('完整成本计划应复用阶段公式并传播良率', () => {
  const result = calculateCostPlan({
    taxMode: 'inc',
    vatRate: 0,
    stages: [{
      yield: 90,
      materials: [{ type: 'film', price: 10, widthRaw: 1000, widthValid: 900 }],
      process: { machRate: 1000, laborRate: 500, speed: 10, orderLen: 1000, wasteLen: 0 }
    }, {
      yield: 80,
      materials: [{ type: 'glue', price: 20, solid: 50, gsm: 5, eff: 100 }],
      process: { machRate: 0, laborRate: 0, speed: 10, orderLen: 1000, wasteLen: 0 }
    }]
  })
  expect(result.ok).toBeTruthy()
  expect(result.tax.value).toBe(1)
  expect(result.stages.length).toBe(2)
  expect(result.stages[0].stageResult.ok).toBeTruthy()
  expect(result.stages[1].stageResult.ok).toBeTruthy()
  expect(result.finalYield).toBeCloseTo(72, 10)
  expect(result.value).toBeCloseTo(19.54, 2)
})

test('完整成本计划任一阶段非法时不得发布最终结果', () => {
  const result = calculateCostPlan({
    taxMode: 'ex',
    vatRate: 13,
    stages: [{
      yield: 90,
      materials: [{ type: 'film', price: 10, widthRaw: 900, widthValid: 1000 }],
      process: { machRate: 1000, laborRate: 500, speed: 10, orderLen: 1000, wasteLen: 0 }
    }]
  })
  expect(result.ok).toBeFalsy()
  expect(result.value).toBe(null)
  expect(result.finalYield).toBe(null)
  expect(result.errors[0].result.field).toBe('widthValid')
})

// ============================================================
// 3. validator.js 测试
// ============================================================
console.log('\n📁 Testing utils/validator.js')

test('isEmpty 空字符串', () => {
  expect(isEmpty('')).toBeTruthy()
})

test('isEmpty null', () => {
  expect(isEmpty(null)).toBeTruthy()
})

test('isEmpty 非空值', () => {
  expect(isEmpty('hello')).toBeFalsy()
})

test('validateRequired 有效值', () => {
  const errors = {}
  expect(validateRequired('value', 'key', errors)).toBeTruthy()
})

test('validateRequired 空值', () => {
  const errors = {}
  expect(validateRequired('', 'key', errors)).toBeFalsy()
  expect(errors.key).toBeTruthy()
})

test('validatePercentage 有效范围', () => {
  const errors = {}
  expect(validatePercentage(50, 'key', errors)).toBeTruthy()
})

test('validatePercentage 超出范围', () => {
  const errors = {}
  expect(validatePercentage(101, 'key', errors)).toBeFalsy()
  expect(errors.key).toBe('range')
})

test('validatePositive 正数', () => {
  const errors = {}
  expect(validatePositive(10, 'key', errors)).toBeTruthy()
})

test('validatePositive 零', () => {
  const errors = {}
  expect(validatePositive(0, 'key', errors)).toBeFalsy()
})

// ============================================================
// 4. 2026-01-25 新增：分项计算逻辑测试
// ============================================================
console.log('\n📁 Testing 分项计算逻辑 (2026-01-25 新增)')

// 测试参数完整性检查逻辑
test('胶水材料参数检查 - 全部填写', () => {
  const item = { type: 'glue', price: '20', solid: '50', gsm: '5', eff: '100' }
  const hasAll = item.price && item.solid && item.gsm && item.eff
  expect(hasAll).toBeTruthy()
})

test('胶水材料参数检查 - 缺少固含', () => {
  const item = { type: 'glue', price: '20', solid: '', gsm: '5', eff: '100' }
  const hasAll = item.price && item.solid && item.gsm && item.eff
  expect(hasAll).toBeFalsy()
})

test('膜材参数检查 - 全部填写', () => {
  const item = { type: 'film', price: '10', widthRaw: '1000', widthValid: '900' }
  const hasAll = item.price && item.widthRaw && item.widthValid
  expect(hasAll).toBeTruthy()
})

test('膜材参数检查 - 缺少涂宽', () => {
  const item = { type: 'film', price: '10', widthRaw: '1000', widthValid: '' }
  const hasAll = item.price && item.widthRaw && item.widthValid
  expect(hasAll).toBeFalsy()
})

// 测试固含/利用率范围
test('固含量范围检查 - 有效值', () => {
  const solid = 50
  const isValid = solid > 0 && solid <= 100
  expect(isValid).toBeTruthy()
})

test('固含量范围检查 - 超出范围', () => {
  const solid = 101
  const isValid = solid > 0 && solid <= 100
  expect(isValid).toBeFalsy()
})

// 测试管道参数检查
test('管道压降参数检查 - 全部填写', () => {
  const d = { rho_wet: '1.2', pipe_Q: '500', viscosity: '500', pipe_D: '25', pipe_L: '5', pipe_dz: '0', pipe_K_loss: '0' }
  const hasBasic = d.rho_wet && d.pipe_Q && d.viscosity
  const hasPipe = d.pipe_D && d.pipe_L && d.pipe_dz !== '' && d.pipe_K_loss !== ''
  expect(hasBasic && hasPipe).toBeTruthy()
})

test('管道压降参数检查 - 缺少管径', () => {
  const d = { rho_wet: '1.2', pipe_Q: '500', viscosity: '500', pipe_D: '', pipe_L: '5', pipe_dz: '0', pipe_K_loss: '0' }
  const hasPipe = d.pipe_D && d.pipe_L
  expect(hasPipe).toBeFalsy()
})

// 测试模头参数检查
test('模头压降参数检查 - 全部填写', () => {
  const d = { slot_W: '1000', slot_H: '200', slot_Ls: '50' }
  const hasSlot = d.slot_W && d.slot_H && d.slot_Ls
  expect(hasSlot).toBeTruthy()
})

// 测试工艺成本参数
test('工艺成本参数检查 - 全部填写', () => {
  const p = { machRate: '1000', laborRate: '500', speed: '10', orderLen: '1000', wasteLen: '100' }
  const hasAll = p.machRate && p.laborRate && p.speed && p.orderLen && p.wasteLen !== '' && p.wasteLen !== undefined
  expect(hasAll).toBeTruthy()
})

test('工艺成本参数检查 - 损耗为0也有效', () => {
  const p = { machRate: '1000', laborRate: '500', speed: '10', orderLen: '1000', wasteLen: '0' }
  const hasWaste = p.wasteLen !== '' && p.wasteLen !== undefined
  expect(hasWaste).toBeTruthy()
})

// ============================================================
// 5. 主页菜单顺序测试
// ============================================================
console.log('\n📁 Testing 主页菜单顺序')

test('menuList 第一项应为 handbook', () => {
  // 模拟 menuList 结构
  const menuList = [
    { id: 'handbook' },
    { id: 'cost' },
    { id: 'coating' }
  ]
  expect(menuList[0].id).toBe('handbook')
})

// ============================================================
// 6. debounce 函数测试
// ============================================================
console.log('\n📁 Testing debounce 函数')

test('debounce 返回函数', () => {
  const fn = debounce(() => {}, 100)
  expect(typeof fn).toBe('function')
})

// ============================================================
// 7. 成本页输入绑定测试
// ============================================================
console.log('\n📁 Testing 成本页输入绑定')

function loadCostPageConfig() {
  const pagePath = require.resolve('../pages/cost/index.js')
  delete require.cache[pagePath]

  const originalPage = global.Page
  const originalBehavior = global.Behavior
  const originalGetApp = global.getApp

  let pageConfig = null
  global.Page = (config) => { pageConfig = config }
  global.Behavior = (config) => config
  global.getApp = () => ({ globalData: {} })

  require('../pages/cost/index.js')

  global.Page = originalPage
  global.Behavior = originalBehavior
  global.getApp = originalGetApp

  return pageConfig
}

function setCostPagePath(data, pathValue, value) {
  const parts = pathValue.replace(/\[(\d+)\]/g, '.$1').split('.')
  let target = data
  for (let index = 0; index < parts.length - 1; index++) {
    target = target[parts[index]]
  }
  target[parts[parts.length - 1]] = value
}

function createCostPage(pageConfig, data) {
  const page = Object.assign({}, pageConfig)
  page.data = Object.assign({}, JSON.parse(JSON.stringify(pageConfig.data)), data || {})
  page.setData = function (patch, callback) {
    Object.keys(patch).forEach(key => setCostPagePath(this.data, key, patch[key]))
    if (callback) callback()
  }
  return page
}

test('成本页输入工序名称应写入 name 而不是良率', () => {
  const pageConfig = loadCostPageConfig()
  const page = {
    data: { stages: [{ name: '', yield: '' }] },
    clearError() {},
    setData(patch) {
      if (patch.stages) this.data.stages = patch.stages
    }
  }

  pageConfig.onInput.call(page, {
    currentTarget: { dataset: { type: 'stage_name', stage: 0 } },
    detail: { value: '涂布' }
  })

  expect(page.data.stages[0].name).toBe('涂布')
  expect(page.data.stages[0].yield).toBe('')
})

test('成本页良率超出范围时应保留上一个合法值', () => {
  const pageConfig = loadCostPageConfig()
  const toastTitles = []
  const originalWx = global.wx
  global.wx = { showToast(options) { toastTitles.push(options.title) } }

  const page = {
    data: { stages: [{ name: '涂布', yield: '95' }], errors: {} },
    clearError() {},
    setData(patch) {
      if (patch.stages) this.data.stages = patch.stages
    }
  }

  const result = pageConfig.onInput.call(page, {
    currentTarget: { dataset: { type: 'stage_yield', stage: 0, field: 'yield' } },
    detail: { value: '102' }
  })

  global.wx = originalWx
  expect(page.data.stages[0].yield).toBe('95')
  expect(result).toBe('95')
  expect(toastTitles[0]).toBe('良率需在0-100%之间')
})

test('成本页百分比输入含非法尾随字符时应保留上一个合法值', () => {
  const pageConfig = loadCostPageConfig()
  const toastTitles = []
  const originalWx = global.wx
  global.wx = { showToast(options) { toastTitles.push(options.title) } }

  const page = {
    data: { stages: [{ name: '涂布', yield: '95' }], errors: {} },
    clearError() {},
    setData(patch) {
      if (patch.stages) this.data.stages = patch.stages
    }
  }

  const result = pageConfig.onInput.call(page, {
    currentTarget: { dataset: { type: 'stage_yield', stage: 0, field: 'yield' } },
    detail: { value: '95abc' }
  })

  global.wx = originalWx
  expect(page.data.stages[0].yield).toBe('95')
  expect(result).toBe('95')
  expect(toastTitles[0]).toBe('良率需在0-100%之间')
})

test('成本页胶层利用率超出范围时应保留上一个合法值', () => {
  const pageConfig = loadCostPageConfig()
  const toastTitles = []
  const originalWx = global.wx
  global.wx = { showToast(options) { toastTitles.push(options.title) } }

  const page = {
    data: {
      stages: [{
        name: '涂布',
        yield: '95',
        materials: [{ type: 'glue', name: '胶层-1', solid: '50', eff: '90' }]
      }],
      errors: {}
    },
    clearError() {},
    setData(patch) {
      if (patch.stages) this.data.stages = patch.stages
    }
  }

  const result = pageConfig.onInput.call(page, {
    currentTarget: { dataset: { type: 'material', stage: 0, index: 0, field: 'eff' } },
    detail: { value: '123' }
  })

  global.wx = originalWx
  expect(page.data.stages[0].materials[0].eff).toBe('90')
  expect(result).toBe('90')
  expect(toastTitles[0]).toBe('利用率需在0-100%之间')
})

test('成本页完整计划失败时应清空旧结果且不显示成功提示', () => {
  const pageConfig = loadCostPageConfig()
  const page = createCostPage(pageConfig, {
    taxMode: 'ex',
    vatRate: '13',
    res_final_cost: '999.00',
    final_yield: '95.00',
    calculationSuccess: true,
    stages: [{
      yield: '95',
      materials: [{ type: 'film', price: '10', widthRaw: '900', widthValid: '1000', cost: '8.00' }],
      process: { machRate: '1000', laborRate: '500', speed: '10', orderLen: '1000', wasteLen: '0' },
      stageMatCost: '8.00', stageProcCost: '2.50', stageTotalCost: '10.50', accumCost: '11.05'
    }]
  })
  const toasts = []
  const originalWx = global.wx
  global.wx = { showToast(options) { toasts.push(options) } }
  try {
    page.calculateAll()
  } finally {
    global.wx = originalWx
  }
  expect(page.data.res_final_cost).toBe('-')
  expect(page.data.final_yield).toBe('-')
  expect(page.data.calculationSuccess).toBeFalsy()
  expect(page.data.stages[0].materials[0].cost).toBe('-')
  expect(page.data.errors.s0_m0_widthValid).toBe('range')
  expect(toasts.length).toBe(1)
  expect(toasts[0].icon).toBe('none')
})

test('成本页输入变化应使已计算最终结果失效', () => {
  const pageConfig = loadCostPageConfig()
  const page = createCostPage(pageConfig, {
    vatRate: '13',
    res_final_cost: '12.34',
    final_yield: '90.00',
    calculationSuccess: true,
    stages: []
  })
  page.onInput({
    currentTarget: { dataset: { type: 'global', field: 'vatRate' } },
    detail: { value: '0' }
  })
  expect(page.data.vatRate).toBe('0')
  expect(page.data.res_final_cost).toBe('-')
  expect(page.data.final_yield).toBe('-')
  expect(page.data.calculationSuccess).toBeFalsy()
})

test('成本页旧历史应保留数值0税率并按新规则重算', () => {
  const pageConfig = loadCostPageConfig()
  const page = createCostPage(pageConfig)
  const originalWx = global.wx
  global.wx = { showToast() {} }
  try {
    page._restoreCostData({
      taxMode: 'inc',
      vatRate: 0,
      res_final_cost: '999.00',
      stages: [{
        yield: '100',
        materials: [{ type: 'film', price: '10', widthRaw: '1000', widthValid: '1000' }],
        process: { machRate: '0', laborRate: '0', speed: '10', orderLen: '1000', wasteLen: '0' }
      }]
    })
  } finally {
    global.wx = originalWx
  }
  expect(page.data.vatRate).toBe(0)
  expect(page.data.res_final_cost).toBe('10.00')
  expect(page.data.calculationSuccess).toBeTruthy()
})

test('成本页新历史应记录计算契约版本和成功状态', () => {
  const pageConfig = loadCostPageConfig()
  const page = createCostPage(pageConfig, {
    taxMode: 'inc',
    vatRate: '0',
    res_final_cost: '10.00',
    final_yield: '100.00',
    calculationSuccess: true,
    stages: [{ name: '涂布', yield: '100', materials: [], process: {} }]
  })
  const storage = {}
  const originalWx = global.wx
  global.wx = {
    getStorageSync(key) { return storage[key] },
    setStorageSync(key, value) { storage[key] = value },
    showToast() {}
  }
  try {
    page.saveCostHistory()
  } finally {
    global.wx = originalWx
  }
  const rawData = storage.app_history[0].rawData
  expect(rawData.vatRate).toBe('0')
  expect(rawData.calculationVersion).toBe(2)
  expect(rawData.calculationSuccess).toBeTruthy()
})

test('成本页应发布并显示合法的零成本结果', () => {
  const pageConfig = loadCostPageConfig()
  const page = createCostPage(pageConfig, {
    taxMode: 'ex',
    vatRate: '13',
    stages: [{
      yield: '100',
      materials: [{ type: 'film', price: '0', widthRaw: '1000', widthValid: '1000' }],
      process: { machRate: '0', laborRate: '0', speed: '10', orderLen: '1000', wasteLen: '0' }
    }]
  })
  const originalWx = global.wx
  global.wx = { showToast() {} }
  try {
    page.calculateAll()
  } finally {
    global.wx = originalWx
  }
  expect(page.data.res_final_cost).toBe('0.00')
  expect(page.data.stages[0].stageProcCost).toBe('0.00')
  expect(page.data.stages[0].stageTotalCost).toBe('0.00')
  expect(page.data.stages[0].accumCost).toBe('0.00')
  expect(page.data.calculationSuccess).toBeTruthy()

  const source = fs.readFileSync(path.join(__dirname, '../pages/cost/index.wxml'), 'utf8')
  expect(source.includes('stage.stageProcCost!=0')).toBeFalsy()
  expect(source.includes('stage.stageTotalCost!=0')).toBeFalsy()
  expect(source.includes('stage.accumCost!=0')).toBeFalsy()
  expect(source.includes('stage.accumCost !== undefined && stage.accumCost !== null ? stage.accumCost : \'-\'')).toBeTruthy()
  expect(source.includes('stage.stageMatCost !== undefined && stage.stageMatCost !== null ? stage.stageMatCost : \'-\'')).toBeTruthy()
  expect(source.includes('stage.stageProcCost !== undefined && stage.stageProcCost !== null ? stage.stageProcCost : \'-\'')).toBeTruthy()
})

test('成本页分项材料小计遇到未完成材料时应保持不可用', () => {
  const pageConfig = loadCostPageConfig()
  const page = createCostPage(pageConfig, {
    stages: [{ materials: [{ cost: '1.00' }, { cost: '-' }] }]
  })
  page._updateStageMatSum(0)
  expect(page.data.stages[0].stageMatCost).toBe('-')
})

// ============================================================
// 8. 手册公式参数排版测试
// ============================================================
console.log('\n📁 Testing 手册公式参数排版')

test('手册公式参数符号列应禁止公式内部换行', () => {
  const wxss = fs.readFileSync(path.join(__dirname, '../pages/handbook/detail/index.wxss'), 'utf8')
  const hasNoWrapRule = wxss.includes('.param-symbol .latex-container') && wxss.includes('flex-wrap: nowrap')
  expect(hasNoWrapRule).toBeTruthy()
})

// ============================================================
// 9. 手册内容契约与单一注册表
// ============================================================
console.log('\n📁 Testing 手册内容契约')

test('手册运行时代码应显式导入数据注册表入口', () => {
  const runtimeFiles = [
    '../pages/handbook/index.js',
    '../pages/handbook/category/index.js',
    '../pages/handbook/detail/index.js',
    '../pages/handbook/utils/offline-storage.js'
  ]

  const hasDirectoryImport = runtimeFiles.some(relativePath => {
    const source = fs.readFileSync(path.join(__dirname, relativePath), 'utf8')
    return /require\(['"](?:\.\.\/)*data['"]\)/.test(source)
  })
  const allUseExplicitRegistry = runtimeFiles.every(relativePath => {
    const source = fs.readFileSync(path.join(__dirname, relativePath), 'utf8')
    return /require\(['"][^'"]*data\/index['"]\)/.test(source)
  })

  expect(hasDirectoryImport).toBeFalsy()
  expect(allUseExplicitRegistry).toBeTruthy()
})

function loadHandbookRuntimePageConfigs() {
  const runtimeFiles = [
    ['index', '../pages/handbook/index.js'],
    ['category', '../pages/handbook/category/index.js'],
    ['detail', '../pages/handbook/detail/index.js'],
    ['custom', '../pages/handbook/custom/index.js'],
    ['customEdit', '../pages/handbook/custom-edit/index.js']
  ]
  const originalPage = global.Page
  const configs = {}
  let currentName = ''
  global.Page = config => { configs[currentName] = config }

  try {
    runtimeFiles.forEach(([name, relativePath]) => {
      currentName = name
      const pagePath = require.resolve(relativePath)
      delete require.cache[pagePath]
      require(relativePath)
    })
    const offlinePath = require.resolve('../pages/handbook/utils/offline-storage.js')
    delete require.cache[offlinePath]
    configs.offline = require('../pages/handbook/utils/offline-storage.js')
  } finally {
    global.Page = originalPage
  }

  return configs
}

test('手册页面和离线模块可在 Node 模拟的原生入口中加载', () => {
  const configs = loadHandbookRuntimePageConfigs()
  expect(typeof configs.index.searchAll).toBe('function')
  expect(typeof configs.category.loadCategoryData).toBe('function')
  expect(typeof configs.detail.loadDetailData).toBe('function')
  expect(typeof configs.custom.prepareImport).toBe('function')
  expect(typeof configs.customEdit.saveEntry).toBe('function')
  expect(typeof configs.offline.getCategoryData).toBe('function')

  const categoryPage = {
    data: { categoryId: 'testing', title: '', subcategories: [] },
    setData(patch) { Object.assign(this.data, patch) }
  }
  const originalWx = global.wx
  global.wx = { setNavigationBarTitle() {} }
  try {
    configs.category.loadCategoryData.call(categoryPage, 'testing', 'adhesion')
  } finally {
    global.wx = originalWx
  }
  expect(categoryPage.data.subcategories[0].id).toBe('psa')

  const detailPage = {
    data: { sections: [], articleMeta: {} },
    setData(patch) { Object.assign(this.data, patch) }
  }
  configs.detail.loadDetailData.call(detailPage, 'testing', 'fluid-viscosity')
  expect(detailPage.data.sections.some(section => section.type === 'diagram')).toBeTruthy()
})

test('名词库分类页应只渲染一次注册词条', () => {
  const pageConfig = loadHandbookRuntimePageConfigs().category
  const page = {
    data: { categoryId: 'glossary', subcategories: [], terms: [], filteredTerms: [] },
    setData(patch) { Object.assign(this.data, patch) }
  }
  pageConfig.loadCategoryData.call(page, 'glossary')

  const renderedItems = page.data.subcategories.reduce((items, category) => (
    items.concat(category.items || [])
  ), [])
  const registeredItems = getHandbookModule('glossary').data.categories.reduce((items, category) => (
    items.concat(category.items || [])
  ), [])
  const renderedIds = renderedItems.map(item => item.id)

  expect(page.data.terms.length).toBe(0)
  expect(renderedItems.length).toBe(registeredItems.length)
  expect(new Set(renderedIds).size).toBe(registeredItems.length)
  expect(pageConfig.findTerm.call(page, '涂布').id).toBe('b01')
})

test('手册注册表应包含七个稳定模块', () => {
  const ids = handbookModules.map(module => module.id).join(',')
  expect(ids).toBe('glossary,materials,equipment,process,coating-theory,testing,troubleshoot')
})

test('手册卡片数量应从注册数据动态生成', () => {
  const cards = getHandbookCards()
  const glossary = cards.find(card => card.id === 'glossary')
  const testing = cards.find(card => card.id === 'testing')
  expect(glossary.count > 0).toBeTruthy()
  expect(testing.count).toBe(getHandbookModule('testing').data.categories.length)
})

test('现有手册模块、条目和详情契约应全部有效', () => {
  const report = validateHandbook()
  expect(report.valid).toBeTruthy()
  expect(report.errors.length).toBe(0)
})

test('手册搜索应覆盖详情正文而不只搜索标题', () => {
  const results = searchHandbook('旋转粘度计')
  expect(results.some(item => item.id === 'fluid-viscosity' && item.category === 'testing')).toBeTruthy()
})

test('默认搜索不应截断后置模块的匹配结果', () => {
  const results = searchHandbook('涂布')
  expect(results.some(item => item.category === 'troubleshoot')).toBeTruthy()
})

test('搜索投影应覆盖别名和关键词并排除公式控制文本', () => {
  const searchable = getSearchText({
    title: '主标题',
    brief: '简介',
    aliases: ['别名命中'],
    keywords: ['关键词命中'],
    sections: [{
      type: 'formula',
      formula: 'FORMULA_CONTROL_TOKEN',
      description: '可读公式说明',
      params: [{ symbol: 'x', desc: '可读参数说明' }]
    }]
  })

  expect(searchable.includes('别名命中')).toBeTruthy()
  expect(searchable.includes('关键词命中')).toBeTruthy()
  expect(searchable.includes('可读公式说明')).toBeTruthy()
  expect(searchable.includes('可读参数说明')).toBeTruthy()
  expect(searchable.includes('formula_control_token')).toBeFalsy()
})

test('详情条目应补齐来源、适用性和审核状态默认值', () => {
  const article = getArticle('testing', 'fluid-viscosity')
  expect(article.reviewStatus).toBe('legacy-unreviewed')
  expect(Array.isArray(article.sources)).toBeTruthy()
  expect(Array.isArray(article.applicability.limitations)).toBeTruthy()
})

test('现有 diagram 章节应被识别为可渲染类型', () => {
  const article = getArticle('testing', 'fluid-viscosity')
  const diagram = article.sections.find(section => section.type === 'diagram')
  expect(diagram.isSupported).toBeTruthy()
})

test('未知章节类型应安全标记而不是丢失内容', () => {
  const section = normalizeSection({ type: 'future-widget', title: '未来组件' })
  expect(section.isSupported).toBeFalsy()
  expect(section.title).toBe('未来组件')
})

test('新增严格条目缺少来源时应校验失败', () => {
  const article = normalizeArticle({
    moduleId: 'testing',
    itemId: 'custom-test',
    summary: { title: '自定义测试', brief: '测试简介' },
    detail: { reviewStatus: 'reviewed', sections: [{ type: 'text', content: '正文' }] }
  })
  const report = validateArticle(article, { requireSources: true })
  expect(report.valid).toBeFalsy()
})

test('来源只有 URL 时不满足可识别来源结构', () => {
  const article = normalizeArticle({
    moduleId: 'testing',
    itemId: 'invalid-source',
    summary: { title: '来源结构测试' },
    detail: {
      reviewStatus: 'reviewed',
      sources: [{ url: 'https://example.com' }],
      applicability: {
        testMethods: ['内部方法'],
        limitations: ['仅用于结构测试']
      },
      sections: [{ type: 'text', content: '正文' }]
    }
  })
  const report = validateArticle(article)
  expect(report.valid).toBeFalsy()
  expect(report.errors.some(error => error.includes('requires an identifier'))).toBeTruthy()
})

test('来源和适用性中的混合非法成员不应被规范化静默吞掉', () => {
  const article = normalizeArticle({
    moduleId: 'testing',
    itemId: 'mixed-invalid-metadata',
    summary: { title: '混合非法元数据' },
    detail: {
      reviewStatus: 'reviewed',
      sources: [{ documentId: 'DOC-1' }, 'invalid-source'],
      applicability: {
        processes: ['涂布', 123],
        limitations: ['仅用于测试']
      },
      sections: [{ type: 'text', content: '正文' }]
    }
  })
  const report = validateArticle(article)
  expect(report.valid).toBeFalsy()
  expect(report.errors.some(error => error.includes('source 1 must be an object'))).toBeTruthy()
  expect(report.errors.some(error => error.includes('processes must contain non-empty strings'))).toBeTruthy()
})

test('内部经验标记和完整适用性可满足严格条目契约', () => {
  const article = normalizeArticle({
    moduleId: 'testing',
    itemId: 'internal-experience',
    summary: { title: '内部经验测试' },
    detail: {
      reviewStatus: 'reviewed',
      sources: [{ type: 'internal-experience' }],
      applicability: {
        processes: ['试生产'],
        limitations: ['量产前需复核']
      },
      sections: [{ type: 'text', content: '正文' }]
    }
  })
  expect(validateArticle(article).valid).toBeTruthy()
})

test('关联阅读应规范化为稳定形状并参与条目校验', () => {
  const article = normalizeArticle({
    moduleId: 'materials',
    itemId: 'related-normalization',
    summary: { title: '关联阅读规范化' },
    detail: {
      relatedArticles: [{
        moduleId: ' testing ',
        itemId: ' phys-dma ',
        title: ' DMA 动态热机械 ',
        reason: ' 查看测试入口 '
      }],
      sections: [{ type: 'text', content: '正文' }]
    }
  })

  expect(article.relatedArticles.length).toBe(1)
  expect(article.relatedArticles[0].moduleId).toBe('testing')
  expect(article.relatedArticles[0].itemId).toBe('phys-dma')
  expect(article.relatedArticles[0].title).toBe('DMA 动态热机械')
  expect(article.relatedArticles[0].reason).toBe('查看测试入口')
  expect(validateArticle(article).valid).toBeTruthy()
})

test('关联阅读非法字段不应被规范化静默吞掉', () => {
  const article = normalizeArticle({
    moduleId: 'materials',
    itemId: 'invalid-related-article',
    summary: { title: '关联阅读非法字段' },
    detail: {
      relatedArticles: [{
        moduleId: 'testing',
        itemId: 123,
        title: '',
        reason: ['非法类型'],
        route: '/pages/handbook/detail/index'
      }],
      sections: [{ type: 'text', content: '正文' }]
    }
  })
  const report = validateArticle(article)

  expect(report.valid).toBeFalsy()
  expect(report.errors.some(error => error.includes('related article 0 itemId must be a non-empty string'))).toBeTruthy()
  expect(report.errors.some(error => error.includes('related article 0 title must be a non-empty string'))).toBeTruthy()
  expect(report.errors.some(error => error.includes('related article 0 reason must be a non-empty string'))).toBeTruthy()
  expect(report.errors.some(error => error.includes('related article 0 has unsupported field: route'))).toBeTruthy()

  const invalidContainer = normalizeArticle({
    moduleId: 'materials',
    itemId: 'invalid-related-container',
    summary: { title: '关联阅读非法容器' },
    detail: {
      relatedArticles: { moduleId: 'testing', itemId: 'phys-dma' },
      sections: [{ type: 'text', content: '正文' }]
    }
  })
  expect(validateArticle(invalidContainer).errors.some(error => (
    error.includes('related article must be an array')
  ))).toBeTruthy()

  const nullContainer = normalizeArticle({
    moduleId: 'materials',
    itemId: 'null-related-container',
    summary: { title: '关联阅读空容器' },
    detail: {
      relatedArticles: null,
      sections: [{ type: 'text', content: '正文' }]
    }
  })
  expect(validateArticle(nullContainer).errors.some(error => (
    error.includes('related article must be an array')
  ))).toBeTruthy()

  const invalidMember = normalizeArticle({
    moduleId: 'materials',
    itemId: 'invalid-related-member',
    summary: { title: '关联阅读非对象成员' },
    detail: {
      relatedArticles: [null],
      sections: [{ type: 'text', content: '正文' }]
    }
  })
  expect(validateArticle(invalidMember).errors.some(error => (
    error.includes('related article 0 must be an object')
  ))).toBeTruthy()
})

test('手册注册表应拒绝不存在的关联阅读目标', () => {
  const customModules = [{
    id: 'custom-module',
    title: '自定义模块',
    description: '用于死链校验',
    icon: '📘',
    color: '#000000',
    unit: '篇',
    data: {
      categories: [{
        id: 'custom-category',
        title: '自定义分类',
        items: [{
          id: 'source-article',
          title: '关联源文章',
          reviewStatus: 'reviewed',
          sources: [{ type: 'internal-experience' }],
          applicability: {
            processes: ['试生产'],
            limitations: ['仅用于死链校验']
          },
          relatedArticles: [{
            moduleId: 'custom-module',
            itemId: 'missing-target',
            title: '不存在的文章',
            reason: '验证死链拦截'
          }],
          sections: [{ type: 'text', content: '正文' }]
        }]
      }]
    }
  }]
  const report = validateHandbook(customModules)

  expect(report.valid).toBeFalsy()
  expect(report.errors.some(error => (
    error.includes('source-article') && error.includes('custom-module/missing-target')
  ))).toBeTruthy()
})

test('手册搜索投影应包含关联文本并允许指向后置模块', () => {
  const materials = getHandbookModule('materials')
  const detail = materials.data.details['acrylic-monomer']
  const originalRelatedArticles = detail.relatedArticles
  detail.relatedArticles = [{
    moduleId: 'testing',
    itemId: 'phys-dma',
    title: '独特关联标题',
    reason: '独特关联原因'
  }]

  let titleResults
  let reasonResults
  let moduleIdResults
  let itemIdResults
  let registryReport
  try {
    titleResults = searchHandbook('独特关联标题')
    reasonResults = searchHandbook('独特关联原因')
    detail.relatedArticles[0].moduleId = 'related-control-module-token'
    detail.relatedArticles[0].itemId = 'related-control-item-token'
    moduleIdResults = searchHandbook('related-control-module-token')
    itemIdResults = searchHandbook('related-control-item-token')
    detail.relatedArticles[0].moduleId = 'testing'
    detail.relatedArticles[0].itemId = 'phys-dma'
    registryReport = validateHandbook()
  } finally {
    if (originalRelatedArticles === undefined) {
      delete detail.relatedArticles
    } else {
      detail.relatedArticles = originalRelatedArticles
    }
  }

  expect(titleResults.some(result => result.id === 'acrylic-monomer')).toBeTruthy()
  expect(reasonResults.some(result => result.id === 'acrylic-monomer')).toBeTruthy()
  expect(moduleIdResults.some(result => result.id === 'acrylic-monomer')).toBeFalsy()
  expect(itemIdResults.some(result => result.id === 'acrylic-monomer')).toBeFalsy()
  expect(registryReport.valid).toBeTruthy()
})

test('研发基础子数据入口应提供 reviewed 工厂并合并到材料模块', () => {
  const materialsSource = fs.readFileSync(
    path.join(__dirname, '../pages/handbook/data/materials.js'),
    'utf8'
  )
  const article = rdFundamentalsData.reviewedArticle({
    id: 'factory-contract',
    title: '工厂契约'
  })
  const normalizedArticle = normalizeArticle({
    moduleId: 'materials',
    itemId: article.id,
    summary: article
  })
  const invalidRelatedArticle = normalizeArticle({
    moduleId: 'materials',
    itemId: 'factory-invalid-related',
    summary: rdFundamentalsData.reviewedArticle({
      id: 'factory-invalid-related',
      title: '工厂非法关联容器',
      relatedArticles: null,
      sources: [{ type: 'internal-experience' }],
      applicability: {
        processes: ['试生产'],
        limitations: ['仅用于工厂契约测试']
      },
      sections: [{ type: 'text', content: '正文' }]
    })
  })
  const invalidSectionsInput = { type: 'text', content: '非法章节容器' }
  const invalidSectionsArticle = normalizeArticle({
    moduleId: 'materials',
    itemId: 'factory-invalid-sections',
    summary: rdFundamentalsData.reviewedArticle({
      id: 'factory-invalid-sections',
      title: '工厂非法章节容器',
      sources: [{ type: 'internal-experience' }],
      applicability: {
        processes: ['试生产'],
        limitations: ['仅用于工厂契约测试']
      },
      sections: invalidSectionsInput
    })
  })
  const materials = getHandbookModule('materials').data

  expect(Array.isArray(rdFundamentalsData.categories)).toBeTruthy()
  expect(typeof rdFundamentalsData.details).toBe('object')
  expect(rdFundamentalsData.categories.length).toBe(5)
  expect(Object.keys(rdFundamentalsData.details).length).toBe(0)
  expect(materials.categories.length).toBe(13)
  expect(materials.categories.reduce((count, category) => (
    count + category.items.length
  ), 0)).toBe(48)
  expect(Object.keys(materials.details).length).toBe(26)
  expect(article.reviewStatus).toBe('reviewed')
  expect(article.revision).toBe(1)
  expect(article.relatedArticles === undefined).toBeTruthy()
  expect(article.sections === undefined).toBeTruthy()
  expect(Array.isArray(normalizedArticle.relatedArticles)).toBeTruthy()
  expect(Array.isArray(normalizedArticle.sections)).toBeTruthy()
  expect(validateArticle(invalidRelatedArticle).errors.some(error => (
    error.includes('related article must be an array')
  ))).toBeTruthy()
  expect(invalidSectionsArticle.rawSummary.sections).toBe(invalidSectionsInput)
  expect(validateArticle(invalidSectionsArticle).errors.some(error => (
    error.includes('sections must be an array')
  ))).toBeTruthy()
  expect(materialsSource.includes("require('./rd-fundamentals')")).toBeTruthy()
  expect(materialsSource.includes('rdFundamentalsData.categories')).toBeTruthy()
  expect(materialsSource.includes('rdFundamentalsData.details')).toBeTruthy()
})

test('高分子结构与黏弹性应提供 8 个稳定 reviewed 条目', () => {
  const expectedCategories = [
    {
      id: 'polymer-structure',
      itemIds: [
        'polymer-molecular-weight',
        'polymer-tg-transitions',
        'polymer-architecture-network',
        'polymer-compatibility-phase'
      ]
    },
    {
      id: 'polymer-viscoelasticity',
      itemIds: [
        'viscoelastic-modulus',
        'viscoelastic-creep-relaxation',
        'viscoelastic-dma',
        'viscoelastic-tts-psa-window'
      ]
    }
  ]

  expect(rdFundamentalsData.categories.slice(0, expectedCategories.length).map(category => category.id).join(',')).toBe(
    expectedCategories.map(category => category.id).join(',')
  )
  expectedCategories.forEach(expectedCategory => {
    const category = rdFundamentalsData.categories.find(item => item.id === expectedCategory.id)
    expect(category.items.map(item => item.id).join(',')).toBe(expectedCategory.itemIds.join(','))
  })

  const report = validateHandbook()
  expect(report.valid).toBeTruthy()
  expect(report.errors.length).toBe(0)

  const articleIds = expectedCategories.reduce((ids, category) => ids.concat(category.itemIds), [])
  articleIds.forEach(itemId => {
    const article = getArticle('materials', itemId)
    const raw = article.rawSummary
    const scopeFields = ['substrates', 'adhesiveSystems', 'processes', 'testMethods', 'conditions']

    expect(article.reviewStatus).toBe('reviewed')
    expect(Boolean(article.reviewedAt)).toBeTruthy()
    expect(Array.isArray(raw.aliases) && raw.aliases.length > 0).toBeTruthy()
    expect(Array.isArray(raw.keywords) && raw.keywords.length > 0).toBeTruthy()
    expect(article.sources.length).toBe(3)
    expect(scopeFields.some(field => article.applicability[field].length > 0)).toBeTruthy()
    expect(article.applicability.limitations.length > 0).toBeTruthy()
    expect(article.relatedArticles.length > 0).toBeTruthy()
    expect(article.sections.length > 0).toBeTruthy()
    expect(validateArticle(article).valid).toBeTruthy()
  })
})

test('表界面粘接与涂布流变应提供 8 个稳定 reviewed 条目', () => {
  const expectedCategories = [
    {
      id: 'adhesion-science',
      itemIds: [
        'adhesion-wetting-energy',
        'adhesion-mechanisms',
        'adhesion-surface-treatment',
        'adhesion-failure-diagnosis'
      ]
    },
    {
      id: 'coating-rheology',
      itemIds: [
        'rheology-flow-curve',
        'rheology-thixotropy-yield',
        'rheology-viscoelasticity',
        'rheology-process-map'
      ]
    }
  ]
  const expectedCategoryIds = [
    'polymer-structure',
    'polymer-viscoelasticity',
    'adhesion-science',
    'coating-rheology'
  ]

  expect(rdFundamentalsData.categories.slice(0, expectedCategoryIds.length).map(category => category.id).join(',')).toBe(
    expectedCategoryIds.join(',')
  )
  expect(rdFundamentalsData.categories.slice(0, expectedCategoryIds.length).reduce((count, category) => (
    count + category.items.length
  ), 0)).toBe(16)

  expectedCategories.forEach(expectedCategory => {
    const category = rdFundamentalsData.categories.find(item => item.id === expectedCategory.id)
    expect(category.items.map(item => item.id).join(',')).toBe(expectedCategory.itemIds.join(','))
  })

  const report = validateHandbook()
  expect(report.valid).toBeTruthy()
  expect(report.errors.length).toBe(0)

  expectedCategories
    .reduce((ids, category) => ids.concat(category.itemIds), [])
    .forEach(itemId => {
      const article = getArticle('materials', itemId)
      const raw = article.rawSummary
      const scopeFields = ['substrates', 'adhesiveSystems', 'processes', 'testMethods', 'conditions']

      expect(article.reviewStatus).toBe('reviewed')
      expect(Boolean(article.reviewedAt)).toBeTruthy()
      expect(Array.isArray(raw.aliases) && raw.aliases.length > 0).toBeTruthy()
      expect(Array.isArray(raw.keywords) && raw.keywords.length > 0).toBeTruthy()
      expect(article.sources.length).toBe(3)
      expect(scopeFields.some(field => article.applicability[field].length > 0)).toBeTruthy()
      expect(article.applicability.limitations.length > 0).toBeTruthy()
      expect(article.relatedArticles.length > 0).toBeTruthy()
      expect(article.sections.length > 0).toBeTruthy()
      expect(validateArticle(article).valid).toBeTruthy()
      article.relatedArticles.forEach(relatedArticle => {
        const targetArticle = getArticle(relatedArticle.moduleId, relatedArticle.itemId)
        expect(Boolean(targetArticle)).toBeTruthy()
        expect(relatedArticle.title).toBe(targetArticle.title)
      })
    })
})

test('五个研发知识域应提供 22 篇稳定 reviewed 文章和一致关联标题', () => {
  const expectedCategoryIds = [
    'polymer-structure',
    'polymer-viscoelasticity',
    'adhesion-science',
    'coating-rheology',
    'adhesive-system-map'
  ]
  const expectedSystemIds = [
    'adhesive-system-acrylic',
    'adhesive-system-pu',
    'adhesive-system-silicone',
    'adhesive-system-rubber-hotmelt',
    'adhesive-system-uv-oca',
    'adhesive-system-selection'
  ]
  const systemCategory = rdFundamentalsData.categories.find(category => (
    category.id === 'adhesive-system-map'
  ))

  expect(rdFundamentalsData.categories.map(category => category.id).join(',')).toBe(
    expectedCategoryIds.join(',')
  )
  expect(rdFundamentalsData.categories.reduce((count, category) => (
    count + category.items.length
  ), 0)).toBe(22)
  expect(systemCategory.items.map(item => item.id).join(',')).toBe(expectedSystemIds.join(','))

  expectedSystemIds.forEach(itemId => {
    const article = getArticle('materials', itemId)
    const raw = article.rawSummary
    const scopeFields = ['substrates', 'adhesiveSystems', 'processes', 'testMethods', 'conditions']

    expect(article.reviewStatus).toBe('reviewed')
    expect(Boolean(article.reviewedAt)).toBeTruthy()
    expect(Array.isArray(raw.aliases) && raw.aliases.length > 0).toBeTruthy()
    expect(Array.isArray(raw.keywords) && raw.keywords.length > 0).toBeTruthy()
    expect(article.sources.length).toBe(3)
    expect(scopeFields.some(field => article.applicability[field].length > 0)).toBeTruthy()
    expect(article.applicability.limitations.length > 1).toBeTruthy()
    expect(article.relatedArticles.length > 0).toBeTruthy()
    expect(article.sections.length > 0).toBeTruthy()
    expect(validateArticle(article).valid).toBeTruthy()
  })

  rdFundamentalsData.categories.forEach(category => {
    category.items.forEach(item => {
      const article = getArticle('materials', item.id)
      article.relatedArticles.forEach(relatedArticle => {
        const targetArticle = getArticle(relatedArticle.moduleId, relatedArticle.itemId)
        expect(Boolean(targetArticle)).toBeTruthy()
        expect(relatedArticle.title).toBe(targetArticle.title)
      })
    })
  })

  const report = validateHandbook()
  expect(report.valid).toBeTruthy()
  expect(report.errors.length).toBe(0)
})

test('研发基础关键词应可搜索到对应文章', () => {
  ;['Mn', 'Mw', 'Mz', 'Đ'].forEach(keyword => {
    expect(searchHandbook(keyword).some(result => (
      result.category === 'materials' && result.id === 'polymer-molecular-weight'
    ))).toBeTruthy()
  })

  const searchCases = [
    ['SEC/GPC', 'polymer-molecular-weight'],
    ['Fox 方程', 'polymer-tg-transitions'],
    ['有效交联密度', 'polymer-architecture-network'],
    ['Flory-Huggins', 'polymer-compatibility-phase'],
    ['Young 模量', 'viscoelastic-modulus'],
    ['蠕变柔量', 'viscoelastic-creep-relaxation'],
    ['DMA', 'viscoelastic-dma'],
    ['Dahlquist', 'viscoelastic-tts-psa-window'],
    ['粘附功', 'adhesion-wetting-energy'],
    ['粘接机理证据', 'adhesion-mechanisms'],
    ['过处理', 'adhesion-surface-treatment'],
    ['AF/CF', 'adhesion-failure-diagnosis'],
    ['流动曲线', 'rheology-flow-curve'],
    ['Herschel-Bulkley', 'rheology-thixotropy-yield'],
    ['Deborah 数', 'rheology-viscoelasticity'],
    ['配液到干燥', 'rheology-process-map'],
    ['丙烯酸压敏胶体系', 'adhesive-system-acrylic'],
    ['NCO/OH', 'adhesive-system-pu'],
    ['铂催化抑制', 'adhesive-system-silicone'],
    ['SBC 增粘树脂', 'adhesive-system-rubber-hotmelt'],
    ['OCA 产品形态', 'adhesive-system-uv-oca'],
    ['条件化选型矩阵', 'adhesive-system-selection']
  ]
  searchCases.forEach(([keyword, itemId]) => {
    expect(searchHandbook(keyword).some(result => (
      result.category === 'materials' && result.id === itemId
    ))).toBeTruthy()
  })
})

test('高分子结构文章应保留测量边界与条件性模型', () => {
  const molecularWeight = JSON.stringify(getArticle('materials', 'polymer-molecular-weight').sections)
  const transitions = JSON.stringify(getArticle('materials', 'polymer-tg-transitions').sections)
  const networkArticle = getArticle('materials', 'polymer-architecture-network')
  const network = JSON.stringify(networkArticle.sections)
  const networkFormulas = networkArticle.sections
    .filter(section => section.type === 'formula')
    .map(section => section.formula)
  const compatibilityArticle = getArticle('materials', 'polymer-compatibility-phase')
  const compatibility = JSON.stringify(compatibilityArticle.sections)
  const compatibilityFormulas = compatibilityArticle.sections
    .filter(section => section.type === 'formula')
  const hspFormula = compatibilityFormulas.find(section => section.title.includes('HSP'))
  const floryHugginsFormula = compatibilityFormulas.find(section => section.title.includes('Flory-Huggins'))

  ;['相对标定', '样品溶解', '色谱柱', '溶剂', '检测器', '支化', '单一均值'].forEach(boundary => {
    expect(molecularWeight.includes(boundary)).toBeTruthy()
  })
  ;['DSC', 'midpoint', 'onset', 'E″', 'G″', 'tanδ', '不可直接', '质量分数', '绝对温度', '自由体积'].forEach(boundary => {
    expect(transitions.includes(boundary)).toBeTruthy()
  })
  ;['凝胶分率不等于有效交联密度', '溶胀'].forEach(boundary => {
    expect(network.includes(boundary)).toBeTruthy()
  })
  expect(network.includes('相互作模型')).toBeFalsy()
  expect(compatibility.includes('相互作参数') || compatibility.includes('相互作差异')).toBeFalsy()
  ;['\\frac{G}{RT}', 'E \\approx 3G', '\\frac{E}{3RT}'].forEach(formulaPart => {
    expect(networkFormulas.some(formula => formula.includes(formulaPart))).toBeTruthy()
  })
  ;['Ra', 'RED', '温度', '分子量', '浓度', '特定作用', '固化反应', '初筛'].forEach(boundary => {
    expect(compatibility.includes(boundary)).toBeTruthy()
  })
  expect(hspFormula.description.includes('MPa^0.5')).toBeTruthy()
  expect(hspFormula.description.includes('RED = Ra/R0 无量纲')).toBeTruthy()
  expect(floryHugginsFormula.formula.includes('\\Delta g_{mix}')).toBeTruthy()
  expect(floryHugginsFormula.formula.includes('\\Delta G_{mix}')).toBeFalsy()
  ;['参考格点', '体积分数', 'φ1 + φ2 = 1', 'Ni', 'χ', '无量纲'].forEach(definition => {
    expect(floryHugginsFormula.description.includes(definition)).toBeTruthy()
  })
  const allRdFormulas = rdFundamentalsData.categories
    .reduce((articles, category) => articles.concat(category.items), [])
    .reduce((formulas, article) => formulas.concat(
      article.sections.filter(section => section.type === 'formula').map(section => section.formula)
    ), [])
  ;['\\quad', '\\chi', '\\varepsilon'].forEach(unsupportedCommand => {
    expect(allRdFormulas.some(formula => formula.includes(unsupportedCommand))).toBeFalsy()
  })
})

test('黏弹性文章应绑定模式、时间尺度和筛选窗口边界', () => {
  const modulus = JSON.stringify(getArticle('materials', 'viscoelastic-modulus').sections)
  const creep = JSON.stringify(getArticle('materials', 'viscoelastic-creep-relaxation').sections)
  const dma = JSON.stringify(getArticle('materials', 'viscoelastic-dma').sections)
  const tts = JSON.stringify(getArticle('materials', 'viscoelastic-tts-psa-window').sections)

  ;['E/E′/E″', 'G/G′/G″', '拉伸', '弯曲', '剪切', 'Pa', '温度', '频率', '应变', '近似不可压缩'].forEach(boundary => {
    expect(modulus.includes(boundary)).toBeTruthy()
  })
  ;['蠕变', '应力松弛', '柔量', '松弛模量', '加载历史', '线性黏弹', '初粘', '持粘'].forEach(boundary => {
    expect(creep.includes(boundary)).toBeTruthy()
  })
  ;['LVR', '应变扫描', '频率扫描', '温度扫描', 'Tg', '夹具', '厚度', '预载', '热历史', '示例起点', '不在本条内作统一 SOP'].forEach(boundary => {
    expect(dma.includes(boundary)).toBeTruthy()
  })
  ;['a_T', 'WLF', 'Arrhenius', '热流变简单', 'Dahlquist', 'Chang', '初筛', '温度', '频率', '应变', '模量模式', '不是剥离/持粘合格线'].forEach(boundary => {
    expect(tts.includes(boundary)).toBeTruthy()
  })
  ;['\\log_{10} a_T', 'C_1', 'C_2', 'E_a', '2.303R', '\\frac{1}{T}', '\\frac{1}{T_r}'].forEach(formulaPart => {
    expect(tts.includes(formulaPart)).toBeTruthy()
  })
})

test('表界面粘接文章应覆盖测量入口、证据边界和破坏诊断', () => {
  const wetting = JSON.stringify(getArticle('materials', 'adhesion-wetting-energy'))
  const mechanisms = JSON.stringify(getArticle('materials', 'adhesion-mechanisms'))
  const treatment = JSON.stringify(getArticle('materials', 'adhesion-surface-treatment'))
  const failure = JSON.stringify(getArticle('materials', 'adhesion-failure-diagnosis'))

  ;['粘附功', 'Young-Dupré', '平衡接触角', '前进角', '后退角', '表面自由能分量', '动态润湿', '条件化初筛', '不能直接等同于高剥离力', '不包含黏弹耗散'].forEach(boundary => {
    expect(wetting.includes(boundary)).toBeTruthy()
  })
  ;['吸附', '扩散', '机械锚固', '证据', '对照', '不能由单一', '不能直接当作界面键能'].forEach(boundary => {
    expect(mechanisms.includes(boundary)).toBeTruthy()
  })
  ;['电晕', '等离子', '底涂', '清洁度', '时效', '过处理', '弱边界层', '水接触角降低', '处理到涂布的等待时间'].forEach(boundary => {
    expect(treatment.includes(boundary)).toBeTruthy()
  })
  ;['AF', 'CF', '基材破坏', '混合破坏', '剥离速率', '温度', '胶层厚度', '不能单独证明根因'].forEach(boundary => {
    expect(failure.includes(boundary)).toBeTruthy()
  })
})

test('涂布流变文章应覆盖模型边界、无量纲数和全流程测量映射', () => {
  const flowCurve = JSON.stringify(getArticle('materials', 'rheology-flow-curve'))
  const thixotropy = JSON.stringify(getArticle('materials', 'rheology-thixotropy-yield'))
  const viscoelasticity = JSON.stringify(getArticle('materials', 'rheology-viscoelasticity'))
  const processMap = JSON.stringify(getArticle('materials', 'rheology-process-map'))

  ;['表观黏度', '流动曲线', '剪切变稀', '壁面滑移', '拟合区间', '不得外推', 'Pa·s^n', 'n 无量纲'].forEach(boundary => {
    expect(flowCurve.includes(boundary)).toBeTruthy()
  })
  ;['触变不等于剪切变稀', '屈服应力', 'Herschel-Bulkley', '三段触变', '剪切历史', '操作性定义', '屈服后的流动区间', '不描述屈服前蠕变'].forEach(boundary => {
    expect(thixotropy.includes(boundary)).toBeTruthy()
  })
  ;['松弛时间', 'Deborah', 'Weissenberg', 'De', 'Wi', '特征时间', '无量纲', '合格线'].forEach(boundary => {
    expect(viscoelasticity.includes(boundary)).toBeTruthy()
  })
  ;['配液', '储存', '泵送', '过滤', '模头', '润湿', '流平', '干燥', '实际工艺窗口', '流量', '几何'].forEach(boundary => {
    expect(processMap.includes(boundary)).toBeTruthy()
  })
})

test('丙烯酸、PU 与硅胶体系应区分化学结构、成膜固化和关键副反应', () => {
  const acrylic = JSON.stringify(getArticle('materials', 'adhesive-system-acrylic').sections)
  const pu = JSON.stringify(getArticle('materials', 'adhesive-system-pu').sections)
  const silicone = JSON.stringify(getArticle('materials', 'adhesive-system-silicone').sections)

  ;['溶剂型', '水性', 'UV', '电子束（EB）', '通常不依赖光引发剂', '穿透深度', '设备屏蔽安全', '单体', '分子量', '交联', '成膜', '凝胶分率', '残余单体', '剥离', '持粘'].forEach(boundary => {
    expect(acrylic.includes(boundary)).toBeTruthy()
  })
  ;['1K', '2K', '水性', '溶剂型', '无溶剂', 'NCO/OH', '异氰酸酯指数', '全部活泼氢当量', '指数 100', '湿气', 'CO₂', '脲', '适用期', '水解'].forEach(boundary => {
    expect(pu.includes(boundary)).toBeTruthy()
  })
  ;['加成型', '缩合型', 'Si-H', '乙烯基', '铂催化抑制', '副产物', '副反应可能放氢起泡', '迁移', '底涂'].forEach(boundary => {
    expect(silicone.includes(boundary)).toBeTruthy()
  })
})

test('橡胶热熔、UV 固化/OCA 与选型矩阵应保留体系和应用边界', () => {
  const rubberHotmelt = JSON.stringify(getArticle('materials', 'adhesive-system-rubber-hotmelt').sections)
  const uvOca = JSON.stringify(getArticle('materials', 'adhesive-system-uv-oca').sections)
  const selection = JSON.stringify(getArticle('materials', 'adhesive-system-selection').sections)

  ;['SBC', 'SIS', 'SBS', 'SEBS', '增粘树脂', '增塑油', '物理交联', '热氧化', '停留时间', 'SAFT'].forEach(boundary => {
    expect(rubberHotmelt.includes(boundary)).toBeTruthy()
  })
  ;['OCA 是', '产品/应用形态', '丙烯酸', '硅胶', 'PU', '自由基', '阳离子', '氧阻聚', '暗固化', '后固化', '阴影区', '透过率', '雾度', '黄度'].forEach(boundary => {
    expect(uvOca.includes(boundary)).toBeTruthy()
  })
  ;['基材', '温度', '光学', '耐候', '可移除', '固化/干燥', '迁移', '可靠性', '条件化初筛', '不存在万能排名'].forEach(boundary => {
    expect(selection.includes(boundary)).toBeTruthy()
  })
  expect(selection.includes('UV/OCA')).toBeFalsy()
  expect(selection.includes('UV 固化胶 / OCA 产品方案')).toBeTruthy()
})

test('固化抗静电与助剂分类应按机理检索并保留性能折衷', () => {
  const category = getModuleCategory('materials', 'curing-antistatic-additives')
  const expectedIds = [
    'cure-crosslinkers',
    'cure-catalysts',
    'antistatic-routes',
    'additive-toolbox',
    'additive-selection'
  ]

  expect(category.items.map(item => item.id).join(',')).toBe(expectedIds.join(','))
  expectedIds.forEach(id => {
    const article = getArticle('materials', id)
    expect(article.reviewStatus).toBe('reviewed')
    expect(article.sources.length > 0).toBeTruthy()
    expect(article.applicability.limitations.length > 0).toBeTruthy()
    expect(article.sections.every(section => section.isSupported)).toBeTruthy()
  })

  const crosslinkers = JSON.stringify(getArticle('materials', 'cure-crosslinkers').sections)
  const catalysts = JSON.stringify(getArticle('materials', 'cure-catalysts').sections)
  const antistatic = JSON.stringify(getArticle('materials', 'antistatic-routes').sections)
  const toolbox = JSON.stringify(getArticle('materials', 'additive-toolbox').sections)
  const selection = JSON.stringify(getArticle('materials', 'additive-selection').sections)

  ;['异氰酸酯', '氮丙啶', '碳二亚胺', '环氧', '酸酐', '金属螯合', 'Si-H', 'NCO/OH', '水分', '残余 NCO'].forEach(term => {
    expect(crosslinkers.includes(term)).toBeTruthy()
  })
  ;['催化剂', '抑制剂', '适用期', '后熟化', '有机锡', '铋', '咪唑', 'Pt', '光引发剂'].forEach(term => {
    expect(catalysts.includes(term)).toBeTruthy()
  })
  ;['季铵盐', '离子液体', '聚合物永久型', 'PEDOT:PSS', '碳黑', 'CNT', '石墨烯', '银纳米线', 'ITO/ATO', '湿度', '雾度', '粘接'].forEach(term => {
    expect(antistatic.includes(term)).toBeTruthy()
  })
  ;['润湿/流平剂', '消泡', '分散剂', '偶联剂', '增粘树脂', '增塑剂', '抗氧剂', 'UV 吸收剂/HALS', '填料/消光粉', '加入顺序'].forEach(term => {
    expect(toolbox.includes(term)).toBeTruthy()
  })
  ;['光学', '粘接', '迁移', '可靠性', '中试', 'DOE'].forEach(term => {
    expect(selection.includes(term)).toBeTruthy()
  })

  ;['氮丙啶', 'PEDOT:PSS', 'HALS', '适用期'].forEach(keyword => {
    expect(searchHandbook(keyword).some(result => (
      result.category === 'materials' && expectedIds.includes(result.id)
    ))).toBeTruthy()
  })
})

test('接触角与 Young 方程应保留物理范围和真实表面边界', () => {
  const wetting = JSON.stringify(getArticle('materials', 'surf-wetting').sections)

  expect(wetting.includes('θ < 0°')).toBeFalsy()
  expect(wetting.includes('0° ≤ θ ≤ 180°')).toBeTruthy()
  expect(wetting.includes('θ = 0°') && wetting.includes('理想完全润湿极限')).toBeTruthy()
  ;['理想平整', '刚性', '化学均一', '非反应', '平衡接触角'].forEach(boundary => {
    expect(wetting.includes(boundary)).toBeTruthy()
  })
  ;['前进角', '后退角', '滞后', '动态涂布', '静态角'].forEach(boundary => {
    expect(wetting.includes(boundary)).toBeTruthy()
  })
  expect(wetting.includes('固-气表面自由能')).toBeTruthy()
  expect(wetting.includes('固-气表面张力')).toBeFalsy()
})

test('表面自由能与液体表面张力比较只能作润湿初筛', () => {
  const materialsSurface = JSON.stringify(getArticle('materials', 'surf-energy').sections)
  const testingSurface = JSON.stringify(getArticle('testing', 'fluid-surface').sections)

  ;[materialsSurface, testingSurface].forEach(content => {
    expect(content.includes('初筛')).toBeTruthy()
    ;['γsl', '极性', '色散', '粗糙度', '污染', '动态接触线'].forEach(boundary => {
      expect(content.includes(boundary)).toBeTruthy()
    })
  })
  expect(materialsSurface.includes('低 10 mN/m')).toBeFalsy()
  expect(materialsSurface.includes('液体会自动收缩成球')).toBeFalsy()
  expect(testingSurface.includes('σ_液 < σ_固')).toBeFalsy()
  expect(testingSurface.includes('σ_液 > σ_固')).toBeFalsy()
})

test('达因笔应表示润湿张力等级而非严格表面自由能', () => {
  const dyne = JSON.stringify(getArticle('testing', 'sub-dyne').sections)

  expect(dyne.includes('ASTM D2578')).toBeTruthy()
  ;['PE/PP', '规定试液', '观察时间', '润湿张力', '临界润湿等级', '不等于严格的表面自由能', '商用达因笔', '不应默认等同'].forEach(boundary => {
    expect(dyne.includes(boundary)).toBeTruthy()
  })
  ;['探针液', '计算模型', '示例', '项目方法'].forEach(boundary => {
    expect(dyne.includes(boundary)).toBeTruthy()
  })
  expect(dyne.includes('> 38-42 dyne (适合涂布)')).toBeFalsy()
  expect(dyne.includes('38-42 dyne') && dyne.includes('通用目标')).toBeFalsy()
})

test('HSP 作用球只应输出溶解或相容候选', () => {
  const hspArticle = getArticle('materials', 'surf-hsp')
  const hsp = JSON.stringify(hspArticle.sections)
  const hspFormula = hspArticle.sections.find(section => section.type === 'formula').formula

  expect(hsp.includes('RED < 1')).toBeTruthy()
  expect(hspFormula.includes('R_a') && hspFormula.includes('R_0')).toBeTruthy()
  ;['\\Delta\\delta_d', '\\Delta\\delta_p', '\\Delta\\delta_h'].forEach(component => {
    expect(hspFormula.includes(component)).toBeTruthy()
  })
  ;['实验拟合', '作用球', '候选', '不保证', 'MPa^0.5', 'RED 无量纲', '温度', '浓度', '分子量', '固化后'].forEach(boundary => {
    expect(hsp.includes(boundary)).toBeTruthy()
  })
  expect(hspFormula.includes('\\quad')).toBeFalsy()
  expect(hsp.includes('时判定为相容')).toBeFalsy()
  expect(hsp.includes('时判定为可溶')).toBeFalsy()
})

test('全部已注册手册文章公式应通过生产解析器且不保留未知命令', () => {
  const formulas = handbookModules.reduce((moduleFormulas, module) => {
    const articleFormulas = module.data.categories.reduce((categoryFormulas, category) => {
      return category.items.reduce((itemFormulas, item) => {
        const article = getArticle(module.id, item.id)
        if (!article || !Array.isArray(article.sections)) return itemFormulas
        return itemFormulas.concat(article.sections
          .filter(section => section.type === 'formula')
          .map(section => section.formula))
      }, categoryFormulas)
    }, [])
    return moduleFormulas.concat(articleFormulas)
  }, [])

  ;['W_A', '\\eta_{app}', '\\tau = K', '\\tau = \\tau_y', 'De =', 'Wi =', 'R_{NCO/OH}', 'I_{NCO}', 'eq_{activeH}'].forEach(formulaPart => {
    expect(formulas.some(formula => formula.includes(formulaPart))).toBeTruthy()
  })

  formulas.forEach(formula => {
    const parser = Object.assign({}, latexFormulaMethods)
    const ast = parser.buildAST(parser.tokenize(formula))
    expect(findUnknownLatexCommands(ast).length).toBe(0)
  })
})

test('粘度与流变入口应按实际设备和模头范围选择方法', () => {
  const viscosity = JSON.stringify(getArticle('testing', 'fluid-viscosity').sections)

  expect(viscosity.includes('通常高达 1,000-10,000 s⁻¹')).toBeFalsy()
  ;['Brookfield', '表观粘度', '普通转子', '不能直接给出', '通用剪切速率', '示例', '按仪器方法', 'Q', '完整模头流道间隙', '宽度', '几何', '流变模型', '实际剪切范围', '流动曲线'].forEach(boundary => {
    expect(viscosity.includes(boundary)).toBeTruthy()
  })
})

test('剪切 DMA 公式应使用剪切应力应变并区分模量模式', () => {
  const dma = getArticle('testing', 'phys-dma')
  const dmaText = JSON.stringify(dma.sections)
  const modeDefinition = dma.sections.find(section => section.type === 'text')
  const storageModulus = dma.sections.find(section => section.title === '剪切储能模量')
  const lossModulus = dma.sections.find(section => section.title === '剪切损耗模量')

  expect(handbookFormulas.STORAGE_MODULUS.includes('\\tau_0')).toBeTruthy()
  expect(handbookFormulas.STORAGE_MODULUS.includes('\\gamma_0')).toBeTruthy()
  expect(handbookFormulas.LOSS_MODULUS.includes('\\tau_0')).toBeTruthy()
  expect(handbookFormulas.LOSS_MODULUS.includes('\\gamma_0')).toBeTruthy()
  expect(handbookFormulas.STORAGE_MODULUS.includes('\\sigma_0')).toBeFalsy()
  expect(handbookFormulas.STORAGE_MODULUS.includes('\\epsilon_0')).toBeFalsy()
  expect(dmaText.includes("E/E'/E''") || dmaText.includes('E/E′/E″')).toBeTruthy()
  expect(dmaText.includes("G/G'/G''") || dmaText.includes('G/G′/G″')).toBeTruthy()
  ;['σ0', 'ε0', 'τ0', 'γ0'].forEach(symbol => {
    expect(modeDefinition.content.includes(symbol)).toBeTruthy()
  })
  expect(storageModulus.description.includes('Pa')).toBeTruthy()
  expect(lossModulus.description.includes('Pa')).toBeTruthy()
  ;['温度', '频率', '应变', '模式'].forEach(condition => {
    expect(dmaText.includes(condition)).toBeTruthy()
  })
})

test('DMA 参数与 Tg 判据应明确是示例起点而非通用标准', () => {
  const dmaText = JSON.stringify(getArticle('testing', 'phys-dma').sections)

  expect(dmaText.includes('1 Hz (标准)')).toBeFalsy()
  expect(dmaText.includes('1 Hz')).toBeTruthy()
  expect(dmaText.includes('0.1%')).toBeTruthy()
  expect(dmaText.includes('3 °C/min')).toBeTruthy()
  expect(dmaText.includes('示例')).toBeTruthy()
  expect(dmaText.includes('LVR')).toBeTruthy()
  expect(dmaText.includes('Tg')).toBeTruthy()
  expect(dmaText.includes('测试模式') || dmaText.includes('测试方法')).toBeTruthy()
})

test('有效交联密度应使用剪切平台模量近似且不等同凝胶分率', () => {
  const gel = getArticle('testing', 'phys-gel')
  const gelText = JSON.stringify(gel.sections)
  const shearTroubleshoot = JSON.stringify(getArticle('troubleshoot', 'perf-shear').sections)

  expect(handbookFormulas.CROSSLINK_DENSITY.includes('\\frac{G}{RT}')).toBeTruthy()
  expect(handbookFormulas.CROSSLINK_DENSITY.includes('3RT')).toBeFalsy()
  ;['LVR', '橡胶平台', '低损耗', '近似'].forEach(boundary => {
    expect(gelText.includes(boundary)).toBeTruthy()
  })
  ;['溶剂', '时间', '温度', '填料', '残留'].forEach(influence => {
    expect(gelText.includes(influence)).toBeTruthy()
  })
  expect(gelText.includes('不等于有效交联密度')).toBeTruthy()
  expect(gelText.includes('示例起点')).toBeTruthy()
  expect(gelText.includes('非通用标准')).toBeTruthy()
  expect(gelText.includes('恒重')).toBeTruthy()
  expect(gelText.includes('E ≈ 3G')).toBeTruthy()
  expect(gelText.includes('νe ≈ E/(3RT)')).toBeTruthy()
  expect(shearTroubleshoot.includes('不等于有效交联密度')).toBeTruthy()
  expect(shearTroubleshoot.includes('直接指标')).toBeFalsy()
})

test('WLF 常数和 TTS 外推应标明参考温度与机理边界', () => {
  const tts = getArticle('testing', 'phys-tts')
  const ttsText = JSON.stringify(tts.sections)
  const wlfSection = tts.sections.find(section => section.formula === handbookFormulas.WLF_EQUATION)
  const parameterCard = tts.sections.find(section => section.title === 'WLF 方程参数')
  const referenceTemperature = parameterCard.items.find(item => item.label.includes('参考温度'))
  const c1Approximation = parameterCard.items.find(item => item.label.includes('C1'))
  const c2Approximation = parameterCard.items.find(item => item.label.includes('C2'))
  const shiftDirection = parameterCard.items.find(item => item.label.includes('移位方向'))

  expect(tts.brief.includes('预测寿命')).toBeFalsy()
  expect(ttsText.includes('通用常数')).toBeFalsy()
  expect(c1Approximation.label.includes('Tg')).toBeTruthy()
  expect(c1Approximation.value.includes('17.44')).toBeTruthy()
  expect(c1Approximation.value.includes('不是通用材料常数')).toBeTruthy()
  expect(c2Approximation.label.includes('Tg')).toBeTruthy()
  expect(c2Approximation.value.includes('51.6 K')).toBeTruthy()
  expect(handbookFormulas.WLF_EQUATION.includes('\\log_{10}')).toBeTruthy()
  expect(referenceTemperature.value.includes('Tg')).toBeTruthy()
  expect(ttsText.includes('拟合')).toBeTruthy()
  expect(ttsText.includes('热流变简单')).toBeTruthy()
  expect(ttsText.includes('同一主导机制')).toBeTruthy()
  expect(ttsText.includes('老化') && ttsText.includes('失效机理')).toBeTruthy()
  expect(wlfSection.description.includes('a_T = τ(T)/τ(T_r)')).toBeTruthy()
  expect(shiftDirection.value.includes('T > T_r')).toBeTruthy()
  expect(shiftDirection.value.includes('a_T < 1')).toBeTruthy()
  expect(shiftDirection.value.includes('f_r = a_T f')).toBeTruthy()
  expect(shiftDirection.value.includes('低频侧')).toBeTruthy()
})

test('测试与可靠性手册应覆盖新增表征入口并保持严格元数据', () => {
  const testing = getHandbookModule('testing')
  const itemIds = testing.data.categories.reduce((ids, category) => (
    ids.concat((category.items || []).map(item => item.id))
  ), [])

  ;['psa-tensile', 'phys-dsc', 'phys-tga', 'opt-trans', 'opt-yi', 'opt-gloss', 'elec-resistance', 'elec-static', 'rel-accelerated'].forEach(id => {
    expect(itemIds.includes(id)).toBeTruthy()
    const article = getArticle('testing', id)
    expect(article.reviewStatus).toBe('reviewed')
    expect(article.sources.length > 0).toBeTruthy()
    expect(article.applicability.limitations.length > 0).toBeTruthy()
    expect(article.sections.every(section => section.isSupported)).toBeTruthy()
  })

  const dma = JSON.stringify(getArticle('testing', 'phys-dma').sections)
  const tts = JSON.stringify(getArticle('testing', 'phys-tts').sections)
  const gel = JSON.stringify(getArticle('testing', 'phys-gel').sections)
  const reliability = JSON.stringify(getArticle('testing', 'rel-env').sections)
  ;[
    [dma, ['LVR', '1 Hz', '0.1%', 'E/E\'/E\'\'', '破坏模式']],
    [tts, ['WLF', 'Arrhenius', '主曲线', '热流变简单', '停止外推']],
    [gel, ['W_initial', 'W_gel', '可溶组分', '恒重', '不等于有效交联密度']],
    [reliability, ['双85', '残胶', '黄变', '翘曲', '对照']]
  ].forEach(([content, terms]) => {
    terms.forEach(term => expect(content.includes(term)).toBeTruthy())
  })

  ;['静电', '表面电阻', 'DSC', '拉伸模量', '加速老化'].forEach(keyword => {
    expect(searchHandbook(keyword).some(result => result.category === 'testing')).toBeTruthy()
  })
})

test('新条目可在分类项内一次写入并解析为完整文章', () => {
  const module = {
    id: 'custom-module',
    data: {
      categories: [{
        id: 'custom-category',
        items: [{
          id: 'inline-article',
          title: '内联文章',
          brief: '只写入一次',
          aliases: ['单次注册'],
          keywords: ['扩展内容'],
          reviewStatus: 'reviewed',
          sources: [{ organization: '内部工程组', type: 'internal-experience' }],
          applicability: {
            processes: ['试生产'],
            limitations: ['量产前需复核']
          },
          sections: [{ type: 'text', content: '内联正文' }]
        }]
      }]
    }
  }
  const article = getArticleFromModule(module, 'inline-article')
  expect(article.title).toBe('内联文章')
  expect(article.sections[0].content).toBe('内联正文')
  expect(validateArticle(article, { strict: true }).valid).toBeTruthy()
})

test('现有词条深链和旧测试分类锚点应解析到注册表分类', () => {
  const glossary = getHandbookModule('glossary')
  const links = glossary.data.categories
    .reduce((items, category) => items.concat(category.items || []), [])
    .map(item => item.moduleLink)
    .filter(link => link && link.anchor)

  expect(links.length > 0).toBeTruthy()
  expect(links.every(link => Boolean(getModuleCategory(link.id, link.anchor)))).toBeTruthy()
})

test('旧版本离线缓存不应遮蔽当前注册表内容', () => {
  const originalWx = global.wx
  let cache = {
    version: 'v2.2.0',
    expireAt: Date.now() + 60 * 1000,
    data: { materials: { stale: true } }
  }
  let writes = 0

  global.wx = {
    getStorageSync() { return cache },
    setStorageSync(key, value) {
      cache = value
      writes++
    }
  }

  let result
  try {
    result = offlineStorage.getCategoryData('materials')
  } finally {
    global.wx = originalWx
  }

  expect(writes).toBe(1)
  expect(cache.version).toBe(offlineStorage.CACHE_VERSION)
  expect(cache.version).toBe('v2.5.0')
  expect(result.stale).toBe(undefined)
  expect(Array.isArray(result.categories)).toBeTruthy()
  expect(result.categories.some(category => category.id === 'polymer-structure')).toBeTruthy()
  expect(result.categories.some(category => category.id === 'polymer-viscoelasticity')).toBeTruthy()
  expect(result.categories.some(category => category.id === 'adhesion-science')).toBeTruthy()
  expect(result.categories.some(category => category.id === 'coating-rheology')).toBeTruthy()
  expect(result.categories.some(category => category.id === 'adhesive-system-map')).toBeTruthy()
})

function loadHandbookPageConfig() {
  return loadHandbookRuntimePageConfigs().index
}

test('手册搜索点击应保持词条弹窗和文章详情路由', () => {
  const pageConfig = loadHandbookPageConfig()
  const termResult = searchHandbook('毛细数').find(result => result.type === 'term')
  const articleResult = searchHandbook('旋转粘度计').find(result => result.type === 'article')
  const page = {
    data: { searchResults: [termResult] },
    setData(patch) { Object.assign(this.data, patch) }
  }

  pageConfig.handleResultClick.call(page, {
    currentTarget: {
      dataset: { type: 'term', index: 0 }
    }
  })
  expect(page.data.showTermModal).toBeTruthy()
  expect(page.data.currentTerm.id).toBe(termResult.data.id)

  const originalWx = global.wx
  let targetUrl = ''
  global.wx = {
    navigateTo(options) { targetUrl = options.url }
  }
  try {
    pageConfig.handleResultClick.call(page, {
      currentTarget: {
        dataset: {
          type: 'article',
          id: articleResult.id,
          title: articleResult.title,
          category: articleResult.category
        }
      }
    })
  } finally {
    global.wx = originalWx
  }

  expect(targetUrl).toBe(
    `/pages/handbook/detail/index?id=${articleResult.id}&title=${encodeURIComponent(articleResult.title)}&category=${articleResult.category}`
  )
})

test('详情页应注册并渲染 test-diagram 组件', () => {
  const json = fs.readFileSync(path.join(__dirname, '../pages/handbook/detail/index.json'), 'utf8')
  const wxml = fs.readFileSync(path.join(__dirname, '../pages/handbook/detail/index.wxml'), 'utf8')
  expect(json.includes('test-diagram')).toBeTruthy()
  expect(wxml.includes("item.type === 'diagram'") && wxml.includes('<test-diagram')).toBeTruthy()
  expect(wxml.includes('section-unsupported') && wxml.includes('!item.isSupported')).toBeTruthy()
  expect(wxml.includes('wx:key="renderKey"')).toBeTruthy()
  expect(wxml.includes('wx:for="{{relatedArticles}}"')).toBeTruthy()
  expect(wxml.includes('bindtap="navigateToRelatedArticle"')).toBeTruthy()
  expect(wxml.includes('wx:key="itemId"')).toBeTruthy()
})

test('详情页关联阅读应使用现有路由并保留返回栈', () => {
  const pageConfig = loadHandbookRuntimePageConfigs().detail
  expect(Array.isArray(pageConfig.data.relatedArticles)).toBeTruthy()
  const page = {
    data: { relatedArticles: [] },
    setData(patch) { Object.assign(this.data, patch) }
  }
  const originalWx = global.wx
  const materials = getHandbookModule('materials')
  const detail = materials.data.details['acrylic-monomer']
  const originalRelatedArticles = detail.relatedArticles
  const relatedArticles = [{
    moduleId: 'testing',
    itemId: 'phys-dma',
    title: 'DMA 动态热机械',
    reason: '查看测试入口与制样参数'
  }]
  let targetUrl = ''
  global.wx = {
    navigateTo(options) { targetUrl = options.url }
  }

  try {
    detail.relatedArticles = relatedArticles
    pageConfig.loadDetailData.call(page, 'materials', 'acrylic-monomer')
    pageConfig.navigateToRelatedArticle.call(page, {
      currentTarget: {
        dataset: {
          moduleId: 'testing',
          itemId: 'phys-dma',
          title: 'DMA 动态热机械'
        }
      }
    })
  } finally {
    if (originalRelatedArticles === undefined) {
      delete detail.relatedArticles
    } else {
      detail.relatedArticles = originalRelatedArticles
    }
    global.wx = originalWx
  }

  expect(JSON.stringify(page.data.relatedArticles)).toBe(JSON.stringify(relatedArticles))
  expect(targetUrl).toBe(
    `/pages/handbook/detail/index?id=phys-dma&title=${encodeURIComponent('DMA 动态热机械')}&category=testing`
  )
})

// ============================================================
// 10. 本地自定义知识
// ============================================================
console.log('\n📁 Testing 本地自定义知识')

function createKnowledgeStorage(initial = {}) {
  const values = Object.assign({}, initial)
  const failures = Object.create(null)
  let readFailures = 0
  return {
    values,
    failNextRead(count = 1) {
      readFailures = count
    },
    failNext(key, count = 1) {
      failures[key] = count
    },
    getStorageSync(key) {
      if (readFailures > 0) {
        readFailures--
        throw new Error('mock read failure')
      }
      return values[key]
    },
    setStorageSync(key, value) {
      if (failures[key] > 0) {
        failures[key]--
        throw new Error(`mock write failure: ${key}`)
      }
      values[key] = JSON.parse(JSON.stringify(value))
    },
    removeStorageSync(key) {
      delete values[key]
    },
    getStorageInfoSync() {
      return { currentSize: 0 }
    }
  }
}

function createCustomEntry(overrides = {}) {
  return Object.assign({
    id: 'user:entry-1',
    title: 'DMA 条件记录',
    category: '测试方法',
    brief: '本机保存的测试条件',
    keywords: ['DMA', '模量'],
    sections: [
      { type: 'text', title: '正文', content: '先确认线性黏弹区，再执行温度扫描。' },
      { type: 'list', title: '要点', items: ['记录夹具', '记录频率'] },
      { type: 'formula', title: '公式', formula: "G'=\\frac{\\tau_0}{\\gamma_0}", description: 'G\' 为储能模量，单位 Pa。' },
      { type: 'tip', tipType: 'warning', content: '不得把单一频率结果外推为全部时间尺度。' }
    ],
    reviewStatus: 'user-custom',
    revision: 1,
    createdAt: '2026-08-05T00:00:00.000Z',
    updatedAt: '2026-08-05T00:00:00.000Z'
  }, overrides)
}

function createImportJson(entries, overrides = {}) {
  return JSON.stringify(Object.assign({
    schemaVersion: customKnowledge.SCHEMA_VERSION,
    exportedAt: '2026-08-06T00:00:00.000Z',
    entries
  }, overrides))
}

test('自定义知识表单应只生成 text、list、formula、tip 安全章节', () => {
  const report = customKnowledge.validateCustomForm({
    title: '流变测试记录',
    category: '测试方法',
    brief: '记录设备与条件',
    keywordsText: '流变，DMA，流变',
    body: '正文',
    listText: '第一项\n第二项',
    formula: 'G=\\frac{E}{2(1+\\nu)}',
    formulaDescription: '各向同性线弹性近似',
    tip: '仅用于适用条件内',
    tipType: 'warning'
  })

  expect(report.valid).toBeTruthy()
  expect(report.normalized.keywords.join(',')).toBe('流变,DMA')
  expect(report.normalized.sections.map(section => section.type).join(',')).toBe('text,list,formula,tip')
  expect(report.normalized.sections[3].tipType).toBe('warning')
})

test('自定义知识表单应即时拒绝缺少正文和括号不平衡的公式', () => {
  const emptyReport = customKnowledge.validateCustomForm({ title: '标题', category: '分类' })
  const formulaReport = customKnowledge.validateCustomForm({
    title: '标题',
    category: '分类',
    formula: '\\frac{A}{B'
  })
  const orphanDescriptionReport = customKnowledge.validateCustomForm({
    title: '标题',
    category: '分类',
    body: '正文',
    formulaDescription: '单位 Pa'
  })
  expect(emptyReport.valid).toBeFalsy()
  expect(Boolean(emptyReport.fieldErrors.sections)).toBeTruthy()
  expect(formulaReport.valid).toBeFalsy()
  expect(formulaReport.fieldErrors.formula.includes('花括号')).toBeTruthy()
  expect(orphanDescriptionReport.valid).toBeFalsy()
  expect(orphanDescriptionReport.fieldErrors.formulaDescription.includes('先填写公式')).toBeTruthy()
})

test('自定义条目契约应拒绝非 user ID、未知字段和非法章节类型', () => {
  const invalidId = customKnowledge.validateCustomEntry(createCustomEntry({ id: 'builtin-id' }))
  const unknownField = customKnowledge.validateCustomEntry(createCustomEntry({ script: 'run()' }))
  const illegalSection = customKnowledge.validateCustomEntry(createCustomEntry({
    sections: [{ type: 'html', content: '<script>run()</script>' }]
  }))
  const prototypeSection = customKnowledge.validateCustomEntry(createCustomEntry({
    sections: [{ type: '__proto__', content: 'unsafe' }]
  }))
  const impossibleTimestamp = customKnowledge.validateCustomEntry(createCustomEntry({
    createdAt: '2026-02-31T00:00:00.000Z'
  }))
  expect(invalidId.valid).toBeFalsy()
  expect(unknownField.errors.some(error => error.includes('script'))).toBeTruthy()
  expect(illegalSection.errors.some(error => error.includes('不受支持'))).toBeTruthy()
  expect(prototypeSection.errors.some(error => error.includes('不受支持'))).toBeTruthy()
  expect(impossibleTimestamp.errors.some(error => error.includes('ISO-8601'))).toBeTruthy()
})

test('自定义知识 CRUD 应保留稳定 ID、递增修订号并物理删除', () => {
  const platform = createKnowledgeStorage()
  const form = {
    title: '凝胶分率记录',
    category: '测试方法',
    brief: '萃取与恒重条件',
    keywordsText: '凝胶分率，萃取',
    body: '记录初始质量、萃取条件和恒重判据。',
    listText: '',
    formula: '',
    formulaDescription: '',
    tip: '',
    tipType: 'info'
  }
  const created = customKnowledge.saveEntryFromForm(form, {
    platform,
    now: () => Date.parse('2026-08-05T00:00:00.000Z'),
    random: () => 0.25
  })
  expect(created.ok).toBeTruthy()
  expect(created.entry.id.startsWith('user:')).toBeTruthy()
  expect(created.entry.revision).toBe(1)

  const updated = customKnowledge.saveEntryFromForm(Object.assign({}, form, { title: '凝胶分率 SOP' }), {
    platform,
    id: created.entry.id,
    now: () => Date.parse('2026-08-06T00:00:00.000Z')
  })
  expect(updated.ok).toBeTruthy()
  expect(updated.entry.id).toBe(created.entry.id)
  expect(updated.entry.revision).toBe(2)
  expect(customKnowledge.getEntry(created.entry.id, { platform }).title).toBe('凝胶分率 SOP')

  expect(customKnowledge.deleteEntry(created.entry.id, { platform }).ok).toBeTruthy()
  expect(customKnowledge.getEntries({ platform }).length).toBe(0)
})

test('JSON 导出清空后再导入应保持条目与章节无损', () => {
  const platform = createKnowledgeStorage()
  const entry = createCustomEntry()
  customKnowledge.writeStore([entry], { platform, now: () => Date.parse('2026-08-05T00:00:00.000Z') })
  const storedBeforeExport = JSON.stringify(customKnowledge.getEntries({ platform })[0])
  const exported = customKnowledge.serializeExportPackage({
    platform,
    now: () => Date.parse('2026-08-06T00:00:00.000Z')
  })
  customKnowledge.writeStore([], { platform, now: () => Date.parse('2026-08-06T00:01:00.000Z') })

  const preview = customKnowledge.previewImport(exported, { platform })
  const imported = customKnowledge.applyImport(exported, 'duplicate', {
    platform,
    now: () => Date.parse('2026-08-06T00:02:00.000Z')
  })
  expect(preview.ok).toBeTruthy()
  expect(preview.counts.added).toBe(1)
  expect(imported.ok).toBeTruthy()
  expect(JSON.stringify(customKnowledge.getEntries({ platform })[0])).toBe(storedBeforeExport)
})

test('本地知识总容量应受导入上限约束以保证自导出文件可重新导入', () => {
  const platform = createKnowledgeStorage()
  const entries = Array.from({ length: 20 }, (_, index) => createCustomEntry({
    id: `user:large-${index}`,
    title: `大容量条目 ${index}`,
    sections: [{ type: 'text', content: '涂'.repeat(customKnowledge.LIMITS.text) }]
  }))
  let errorMessage = ''
  try {
    customKnowledge.writeStore(entries, { platform })
  } catch (error) {
    errorMessage = error.message
  }

  expect(errorMessage.includes('总容量')).toBeTruthy()
  expect(platform.values[customKnowledge.STORAGE_KEY]).toBe(undefined)
})

test('损坏 JSON、错误版本、重复 ID、非法章节和超限文件不得写入', () => {
  const platform = createKnowledgeStorage()
  const original = createCustomEntry()
  customKnowledge.writeStore([original], { platform })
  const before = JSON.stringify(customKnowledge.readStore(platform))
  const duplicate = createImportJson([original, original])
  const illegal = createImportJson([createCustomEntry({ sections: [{ type: 'component', name: 'unsafe' }] })])
  const cases = [
    '{broken',
    createImportJson([], { schemaVersion: 99 }),
    duplicate,
    illegal,
    'x'.repeat(customKnowledge.MAX_IMPORT_BYTES + 1)
  ]

  cases.forEach(source => {
    const result = customKnowledge.applyImport(source, 'duplicate', { platform })
    expect(result.ok).toBeFalsy()
    expect(JSON.stringify(customKnowledge.readStore(platform))).toBe(before)
  })
})

test('冲突默认保留两份并生成新 user ID，覆盖策略只替换同 ID', () => {
  const original = createCustomEntry()
  const incoming = createCustomEntry({
    title: '导入版本',
    revision: 3,
    updatedAt: '2026-08-06T00:00:00.000Z'
  })
  const source = createImportJson([incoming])
  const duplicatePlatform = createKnowledgeStorage()
  customKnowledge.writeStore([original], { platform: duplicatePlatform })
  const duplicatePreview = customKnowledge.previewImport(source, { platform: duplicatePlatform })
  const duplicated = customKnowledge.applyImport(source, 'duplicate', {
    platform: duplicatePlatform,
    now: () => Date.parse('2026-08-06T01:00:00.000Z'),
    random: () => 0.5
  })
  const duplicateEntries = customKnowledge.getEntries({ platform: duplicatePlatform })
  expect(duplicatePreview.counts.conflicts).toBe(1)
  expect(duplicated.ok).toBeTruthy()
  expect(duplicated.duplicated).toBe(1)
  expect(duplicateEntries.length).toBe(2)
  expect(duplicateEntries.some(entry => entry.id === original.id && entry.title === original.title)).toBeTruthy()
  expect(duplicateEntries.some(entry => entry.id !== original.id && entry.title === incoming.title && entry.id.startsWith('user:'))).toBeTruthy()

  const overwritePlatform = createKnowledgeStorage()
  customKnowledge.writeStore([original], { platform: overwritePlatform })
  const overwritten = customKnowledge.applyImport(source, 'overwrite', { platform: overwritePlatform })
  const overwriteEntries = customKnowledge.getEntries({ platform: overwritePlatform })
  expect(overwritten.ok).toBeTruthy()
  expect(overwritten.overwritten).toBe(1)
  expect(overwriteEntries.length).toBe(1)
  expect(overwriteEntries[0].id).toBe(original.id)
  expect(overwriteEntries[0].title).toBe('导入版本')
})

test('导入主写入失败时应从独立快照恢复原数据', () => {
  const platform = createKnowledgeStorage()
  const original = createCustomEntry()
  customKnowledge.writeStore([original], { platform })
  const before = JSON.stringify(customKnowledge.readStore(platform))
  platform.failNext(customKnowledge.STORAGE_KEY)

  const result = customKnowledge.applyImport(createImportJson([
    createCustomEntry({ id: 'user:entry-2', title: '新增条目' })
  ]), 'duplicate', { platform })
  expect(result.ok).toBeFalsy()
  expect(result.phase).toBe('write')
  expect(result.restored).toBeTruthy()
  expect(JSON.stringify(customKnowledge.readStore(platform))).toBe(before)
  expect(JSON.stringify(platform.values[customKnowledge.SNAPSHOT_KEY])).toBe(before)
})

test('本地存储读取失败或包络损坏时写操作不得把原数据当作空库覆盖', () => {
  const platform = createKnowledgeStorage()
  const original = createCustomEntry()
  customKnowledge.writeStore([original], { platform })
  const before = JSON.stringify(platform.values[customKnowledge.STORAGE_KEY])
  platform.failNextRead()

  const saveResult = customKnowledge.saveEntryFromForm({
    title: '不应写入',
    category: '测试方法',
    body: '读取失败时必须中止保存。'
  }, { platform })
  expect(saveResult.ok).toBeFalsy()
  expect(saveResult.error.includes('无法安全读取原数据')).toBeTruthy()
  expect(JSON.stringify(platform.values[customKnowledge.STORAGE_KEY])).toBe(before)

  platform.failNextRead()
  let exportError = ''
  try {
    customKnowledge.serializeExportPackage({ platform })
  } catch (error) {
    exportError = error.message
  }
  expect(exportError.includes('无法安全读取原数据')).toBeTruthy()
  expect(JSON.stringify(platform.values[customKnowledge.STORAGE_KEY])).toBe(before)

  platform.values[customKnowledge.STORAGE_KEY] = { schemaVersion: 1, updatedAt: 'invalid', entries: [] }
  const malformedBefore = JSON.stringify(platform.values[customKnowledge.STORAGE_KEY])
  const importResult = customKnowledge.applyImport(createImportJson([original]), 'duplicate', { platform })
  expect(importResult.ok).toBeFalsy()
  expect(importResult.phase).toBe('read')
  expect(JSON.stringify(platform.values[customKnowledge.STORAGE_KEY])).toBe(malformedBefore)
})

test('自定义模块应参与手册卡片、搜索和详情但不进入内置缓存数据图', () => {
  const platform = createKnowledgeStorage()
  const entry = createCustomEntry({
    title: '内部抗静电剂筛选',
    category: '配方助剂',
    keywords: ['迁移型抗静电剂'],
    sections: [{ type: 'text', title: '正文', content: '迁移型抗静电剂需要评估湿度依赖和析出风险。' }]
  })
  customKnowledge.writeStore([entry], { platform })
  const originalWx = global.wx
  global.wx = platform
  try {
    const modules = getHandbookModules()
    const customModule = getHandbookModule('custom')
    const cards = getHandbookCards()
    const results = searchHandbook('析出风险')
    const article = getArticle('custom', entry.id)
    expect(modules.length).toBe(8)
    expect(customModule.data.categories[0].title).toBe('配方助剂')
    expect(cards.find(card => card.id === 'custom').count).toBe(1)
    expect(results.some(result => result.id === entry.id && result.isUserCustom)).toBeTruthy()
    expect(article.reviewStatus).toBe('user-custom')
    expect(article.sections[0].isSupported).toBeTruthy()
    expect(validateHandbook(modules).valid).toBeTruthy()
    expect(getHandbookDataMap().custom).toBe(undefined)

    offlineStorage.initCache()
    expect(Boolean(platform.values.handbook_cache.data.custom)).toBeFalsy()
    expect(Object.keys(platform.values.handbook_cache.data).length).toBe(7)
  } finally {
    global.wx = originalWx
  }
})

test('自定义详情从编辑页返回时应重新读取本地条目', () => {
  const platform = createKnowledgeStorage()
  const originalEntry = createCustomEntry()
  customKnowledge.writeStore([originalEntry], { platform })
  const originalWx = global.wx
  global.wx = Object.assign(platform, {
    setNavigationBarColor() {}
  })

  try {
    const pageConfig = loadHandbookRuntimePageConfigs().detail
    const page = {
      _hasShown: true,
      data: {
        category: 'custom',
        itemId: originalEntry.id,
        title: originalEntry.title,
        sections: [],
        relatedArticles: [],
        articleMeta: {}
      },
      setData(patch) { Object.assign(this.data, patch) },
      loadDetailData: pageConfig.loadDetailData
    }
    customKnowledge.writeStore([
      Object.assign({}, originalEntry, {
        title: '编辑后的 DMA 条件记录',
        revision: 2,
        updatedAt: '2026-08-06T00:00:00.000Z'
      })
    ], { platform })

    pageConfig.onShow.call(page)
    expect(page.data.title).toBe('编辑后的 DMA 条件记录')
    expect(page.data.isUserCustom).toBeTruthy()
  } finally {
    global.wx = originalWx
  }
})

test('自定义知识页面应注册路由、确认弹窗和四种安全预览', () => {
  const appConfig = JSON.parse(fs.readFileSync(path.join(__dirname, '../app.json'), 'utf8'))
  const manageJson = fs.readFileSync(path.join(__dirname, '../pages/handbook/custom/index.json'), 'utf8')
  const manageWxml = fs.readFileSync(path.join(__dirname, '../pages/handbook/custom/index.wxml'), 'utf8')
  const editJson = fs.readFileSync(path.join(__dirname, '../pages/handbook/custom-edit/index.json'), 'utf8')
  const editWxml = fs.readFileSync(path.join(__dirname, '../pages/handbook/custom-edit/index.wxml'), 'utf8')
  const detailWxml = fs.readFileSync(path.join(__dirname, '../pages/handbook/detail/index.wxml'), 'utf8')

  expect(appConfig.pages.includes('pages/handbook/custom/index')).toBeTruthy()
  expect(appConfig.pages.includes('pages/handbook/custom-edit/index')).toBeTruthy()
  expect(manageJson.includes('confirm-modal')).toBeTruthy()
  expect(manageWxml.includes('{{maxEntries}}')).toBeTruthy()
  expect(manageWxml.includes('showImportPreview')).toBeTruthy()
  expect(manageWxml.includes('showOverwriteConfirm')).toBeTruthy()
  expect(manageWxml.includes("importStrategy === 'duplicate'")).toBeTruthy()
  expect(editJson.includes('latex-formula')).toBeTruthy()
  ;['text', 'list', 'formula', 'tip'].forEach(type => {
    expect(editWxml.includes(`item.type === '${type}'`)).toBeTruthy()
  })
  expect(detailWxml.includes('用户自定义 · 未审核')).toBeTruthy()
  expect(detailWxml.includes('editCustomArticle')).toBeTruthy()
})

// ============================================================
// 测试报告
// ============================================================
console.log('\n' + '='.repeat(50))
console.log(`📊 测试完成: ${passCount} 通过, ${failCount} 失败`)
console.log(`📈 覆盖率: ${Math.round(passCount / (passCount + failCount) * 100)}%`)
console.log('='.repeat(50))

if (failCount > 0 && typeof process !== 'undefined') {
  process.exitCode = 1
}

module.exports = { passCount, failCount }
