/**
 * 涂布工程专家 - 成本计算核心模块
 *
 * 结构化函数是成本计算唯一公式入口；页面只负责输入编排和显示。
 */

const ERROR_CODES = Object.freeze({
  MISSING_INPUT: 'MISSING_INPUT',
  INVALID_INPUT: 'INVALID_INPUT',
  OUT_OF_RANGE: 'OUT_OF_RANGE',
  NUMERIC_ERROR: 'NUMERIC_ERROR'
})

function failure(errorCode, field, reason) {
  return {
    ok: false,
    value: null,
    errorCode,
    field: field || null,
    reason: reason || null
  }
}

function success(value, details) {
  return Object.assign({
    ok: true,
    value,
    errorCode: null,
    field: null,
    reason: null
  }, details || {})
}

function parseFinite(value, field) {
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    return failure(ERROR_CODES.MISSING_INPUT, field, 'required')
  }
  const number = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(number)) return failure(ERROR_CODES.INVALID_INPUT, field, 'finite_number_required')
  return success(number)
}

function validateNonNegative(value, field) {
  const parsed = parseFinite(value, field)
  if (!parsed.ok) return parsed
  if (parsed.value < 0) return failure(ERROR_CODES.OUT_OF_RANGE, field, 'must_be_non_negative')
  return parsed
}

function validatePositive(value, field) {
  const parsed = parseFinite(value, field)
  if (!parsed.ok) return parsed
  if (parsed.value <= 0) return failure(ERROR_CODES.OUT_OF_RANGE, field, 'must_be_positive')
  return parsed
}

function validatePercentageValue(value, field, allowZero) {
  const parsed = parseFinite(value, field)
  if (!parsed.ok) return parsed
  if (parsed.value < 0 || parsed.value > 100 || (!allowZero && parsed.value === 0)) {
    return failure(ERROR_CODES.OUT_OF_RANGE, field, allowZero ? 'must_be_between_0_and_100' : 'must_be_between_0_exclusive_and_100')
  }
  return parsed
}

function validateFactor(value) {
  if (value === undefined) return success(1)
  const parsed = parseFinite(value, 'toExFactor')
  if (!parsed.ok) return parsed
  if (parsed.value <= 0) return failure(ERROR_CODES.OUT_OF_RANGE, 'toExFactor', 'must_be_positive')
  return parsed
}

function calculateGlueCost(params = {}) {
  const price = validateNonNegative(params.price, 'price')
  const solid = validatePercentageValue(params.solid, 'solid', false)
  const gsm = validateNonNegative(params.gsm, 'gsm')
  const eff = validatePercentageValue(params.eff, 'eff', false)
  const factor = validateFactor(params.toExFactor)
  const values = [price, solid, gsm, eff, factor]
  const invalid = values.find(item => !item.ok)
  if (invalid) return invalid

  const wetGsm = gsm.value / (solid.value / 100) / (eff.value / 100)
  const cost = wetGsm / 1000 * price.value * factor.value
  if (!Number.isFinite(wetGsm) || !Number.isFinite(cost)) return failure(ERROR_CODES.NUMERIC_ERROR, null, 'glue_cost_not_finite')
  return success(cost, { wetGsm, unit: '元/m²', taxFactor: factor.value })
}

function calculateFilmCost(params = {}) {
  const price = validateNonNegative(params.price, 'price')
  const widthRaw = validatePositive(params.widthRaw, 'widthRaw')
  const widthValid = validatePositive(params.widthValid, 'widthValid')
  const factor = validateFactor(params.toExFactor)
  const values = [price, widthRaw, widthValid, factor]
  const invalid = values.find(item => !item.ok)
  if (invalid) return invalid
  if (widthValid.value > widthRaw.value) return failure(ERROR_CODES.OUT_OF_RANGE, 'widthValid', 'must_not_exceed_widthRaw')

  const utilization = widthValid.value / widthRaw.value
  const cost = price.value * factor.value / utilization
  if (!Number.isFinite(utilization) || !Number.isFinite(cost)) return failure(ERROR_CODES.NUMERIC_ERROR, null, 'film_cost_not_finite')
  return success(cost, { utilization, unit: '元/m²', taxFactor: factor.value })
}

function calculateProcessCost(params = {}) {
  const machRate = validateNonNegative(params.machRate, 'machRate')
  const laborRate = validateNonNegative(params.laborRate, 'laborRate')
  const speed = validatePositive(params.speed, 'speed')
  const orderLen = validatePositive(params.orderLen, 'orderLen')
  const wasteLen = validateNonNegative(params.wasteLen, 'wasteLen')
  const refWidth = validatePositive(params.refWidth, 'refWidth')
  const factor = validateFactor(params.toExFactor)
  const values = [machRate, laborRate, speed, orderLen, wasteLen, refWidth, factor]
  const invalid = values.find(item => !item.ok)
  if (invalid) return invalid

  const hourlyOutput = speed.value * 60 * (refWidth.value / 1000)
  const lossFactor = (orderLen.value + wasteLen.value) / orderLen.value
  const cost = (machRate.value + laborRate.value) * factor.value / hourlyOutput * lossFactor
  if (!Number.isFinite(hourlyOutput) || !Number.isFinite(lossFactor) || !Number.isFinite(cost)) {
    return failure(ERROR_CODES.NUMERIC_ERROR, null, 'process_cost_not_finite')
  }
  return success(cost, { hourlyOutput, lossFactor, unit: '元/m²', taxFactor: factor.value })
}

function calculateYield(cost, yieldPercent) {
  const baseCost = validateNonNegative(cost, 'cost')
  const yieldValue = validatePercentageValue(yieldPercent, 'yieldPercent', false)
  const invalid = [baseCost, yieldValue].find(item => !item.ok)
  if (invalid) return invalid
  const fraction = yieldValue.value / 100
  const result = baseCost.value / fraction
  if (!Number.isFinite(result)) return failure(ERROR_CODES.NUMERIC_ERROR, null, 'yield_cost_not_finite')
  return success(result, { yieldFraction: fraction })
}

function calculateTaxFactor(taxMode, vatRate) {
  if (taxMode !== 'ex' && taxMode !== 'inc') return failure(ERROR_CODES.INVALID_INPUT, 'taxMode', 'unsupported_tax_mode')
  const rate = validatePercentageValue(vatRate, 'vatRate', true)
  if (!rate.ok) return rate
  const factor = taxMode === 'inc' ? 1 / (1 + rate.value / 100) : 1
  if (!Number.isFinite(factor) || factor <= 0) return failure(ERROR_CODES.NUMERIC_ERROR, 'vatRate', 'tax_factor_not_finite')
  return success(factor, { taxMode, vatRate: rate.value })
}

function calculateMaterialCost(material, toExFactor) {
  if (!material || typeof material !== 'object') return failure(ERROR_CODES.INVALID_INPUT, 'material', 'material_object_required')
  if (material.type === 'glue') {
    return calculateGlueCost(Object.assign({}, material, { toExFactor }))
  }
  if (material.type === 'film') {
    return calculateFilmCost(Object.assign({}, material, { toExFactor }))
  }
  return failure(ERROR_CODES.INVALID_INPUT, 'type', 'unsupported_material_type')
}

function findReferenceWidth(stages, fromStageIndex) {
  if (!Array.isArray(stages)) return failure(ERROR_CODES.INVALID_INPUT, 'stages', 'stages_array_required')
  for (let index = fromStageIndex; index >= 0; index--) {
    const materials = stages[index] && Array.isArray(stages[index].materials) ? stages[index].materials : []
    const film = materials.find(item => item && item.type === 'film' && validatePositive(item.widthValid, 'widthValid').ok)
    if (film) return success(Number(film.widthValid), { stageIndex: index })
  }
  return failure(ERROR_CODES.MISSING_INPUT, 'refWidth', 'no_valid_film_width')
}

function calculateStageCost(stage, context = {}) {
  const stageIndex = Number.isInteger(context.stageIndex) ? context.stageIndex : 0
  const stages = Array.isArray(context.stages) ? context.stages : [stage]
  const materials = stage && Array.isArray(stage.materials) ? stage.materials : []
  const materialResults = materials.map((material, materialIndex) => ({
    materialIndex,
    result: calculateMaterialCost(material, context.toExFactor)
  }))
  const materialErrors = materialResults
    .filter(item => !item.result.ok)
    .map(item => ({ source: 'material', materialIndex: item.materialIndex, result: item.result }))
  const materialCost = materialResults.reduce((sum, item) => sum + (item.result.ok ? item.result.value : 0), 0)

  const referenceWidth = findReferenceWidth(stages, stageIndex)
  const processResult = referenceWidth.ok
    ? calculateProcessCost(Object.assign({}, stage && stage.process, {
        refWidth: referenceWidth.value,
        toExFactor: context.toExFactor
      }))
    : referenceWidth
  const errors = materialErrors.slice()
  if (!processResult.ok) errors.push({ source: 'process', result: processResult })
  if (errors.length > 0) {
    return Object.assign(failure(ERROR_CODES.INVALID_INPUT, null, 'stage_cost_invalid'), {
      stageIndex,
      materialCost: materialErrors.length > 0 ? null : materialCost,
      processCost: processResult.ok ? processResult.value : null,
      materialResults,
      processResult,
      referenceWidth,
      errors
    })
  }

  return success(materialCost + processResult.value, {
    stageIndex,
    materialCost,
    processCost: processResult.value,
    materialResults,
    processResult,
    referenceWidth,
    errors: []
  })
}

function calculateCostPlan(params = {}) {
  const stages = Array.isArray(params.stages) ? params.stages : []
  const taxResult = calculateTaxFactor(params.taxMode, params.vatRate)
  if (!taxResult.ok) {
    return Object.assign(taxResult, { stages: [], errors: [{ source: 'tax', result: taxResult }] })
  }

  const lastIndex = params.targetStage === undefined
    ? stages.length - 1
    : Math.min(Number(params.targetStage), stages.length - 1)
  if (!Number.isInteger(lastIndex) || lastIndex < 0) {
    const empty = failure(ERROR_CODES.MISSING_INPUT, 'stages', 'at_least_one_stage_required')
    return Object.assign(empty, { stages: [], errors: [{ source: 'stages', result: empty }] })
  }

  const stageResults = []
  const errors = []
  let accumulatedCost = 0
  let totalYield = 1
  let accumulationAvailable = true

  for (let stageIndex = 0; stageIndex <= lastIndex; stageIndex++) {
    const stage = stages[stageIndex]
    const stageResult = calculateStageCost(stage, {
      stages,
      stageIndex,
      toExFactor: taxResult.value
    })
    const yieldResult = validatePercentageValue(stage && stage.yield, 'yield', false)
    if (!stageResult.ok) {
      stageResult.errors.forEach(error => errors.push(Object.assign({ stageIndex }, error)))
    }
    if (!yieldResult.ok) errors.push({ source: 'yield', stageIndex, result: yieldResult })

    let stageAccumulatedCost = null
    if (accumulationAvailable && stageResult.ok && yieldResult.ok) {
      const appliedYield = calculateYield(accumulatedCost + stageResult.value, yieldResult.value)
      if (appliedYield.ok) {
        accumulatedCost = appliedYield.value
        totalYield *= yieldResult.value / 100
        stageAccumulatedCost = accumulatedCost
      } else {
        errors.push({ source: 'yield', stageIndex, result: appliedYield })
        accumulationAvailable = false
      }
    } else {
      accumulationAvailable = false
    }

    stageResults.push({
      stageIndex,
      stageResult,
      yieldResult,
      accumulatedCost: stageAccumulatedCost
    })
  }

  if (errors.length > 0 || !accumulationAvailable) {
    return Object.assign(failure(ERROR_CODES.INVALID_INPUT, null, 'cost_plan_invalid'), {
      tax: taxResult,
      stages: stageResults,
      errors,
      finalYield: null
    })
  }

  const finalCost = params.taxMode === 'inc' ? accumulatedCost / taxResult.value : accumulatedCost
  if (!Number.isFinite(finalCost)) {
    const numeric = failure(ERROR_CODES.NUMERIC_ERROR, null, 'final_cost_not_finite')
    return Object.assign(numeric, { tax: taxResult, stages: stageResults, errors: [{ source: 'final', result: numeric }] })
  }
  return success(finalCost, {
    tax: taxResult,
    stages: stageResults,
    errors: [],
    accumulatedCostExTax: accumulatedCost,
    finalYield: totalYield * 100,
    unit: '元/m²'
  })
}

// 兼容旧调用方：成功返回数字，失败返回 NaN，避免继续把失败伪装成合法 0。
function unwrap(result) {
  return result.ok ? result.value : NaN
}

function calcGlueCost(params) { return unwrap(calculateGlueCost(params)) }
function calcFilmCost(params) { return unwrap(calculateFilmCost(params)) }
function calcProcessCost(params) { return unwrap(calculateProcessCost(params)) }
function applyYield(cost, yieldPercent) { return unwrap(calculateYield(cost, yieldPercent)) }
function getTaxFactor(taxMode, vatRate) { return unwrap(calculateTaxFactor(taxMode, vatRate)) }

/** 验证字段是否为空，保留旧表单调用契约。 */
function validateField(val) {
  return !(val === undefined || val === null || val === '')
}

/** 验证百分比字段 (0-100)，供旧表单错误映射使用。 */
function validatePercentage(val) {
  if (val === undefined || val === null || val === '') return 'empty'
  const num = Number(val)
  if (!Number.isFinite(num) || num < 0 || num > 100) return 'range'
  return true
}

module.exports = {
  ERROR_CODES,
  calculateGlueCost,
  calculateFilmCost,
  calculateProcessCost,
  calculateYield,
  calculateTaxFactor,
  calculateMaterialCost,
  findReferenceWidth,
  calculateStageCost,
  calculateCostPlan,
  calcGlueCost,
  calcFilmCost,
  calcProcessCost,
  applyYield,
  getTaxFactor,
  validateField,
  validatePercentage
}
