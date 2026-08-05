/**
 * 流体压降纯计算。所有输入和输出均使用 SI 单位。
 */

const ERROR_CODES = Object.freeze({
  INVALID_INPUT: 'INVALID_INPUT',
  NUMERIC_ERROR: 'NUMERIC_ERROR',
  MODEL_OUT_OF_RANGE: 'MODEL_OUT_OF_RANGE'
})

const FLUID_MODELS = Object.freeze({
  NEWTONIAN: 'newtonian',
  POWER_LAW: 'power-law'
})

const GRAVITY = 9.81
const LAMINAR_REYNOLDS_LIMIT = 2100
const MIN_SLOT_ASPECT_RATIO = 10

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function isPositive(value) {
  return isFiniteNumber(value) && value > 0
}

function allFinite(values) {
  return values.every(isFiniteNumber)
}

function createFailure(errorCode, model, geometry, reason, diagnostics) {
  return Object.assign({
    ok: false,
    value: null,
    pressureDrop: null,
    pressure: null,
    unit: 'Pa',
    model: model || null,
    geometry,
    regime: errorCode === ERROR_CODES.MODEL_OUT_OF_RANGE ? 'out-of-range' : 'invalid',
    errorCode,
    reason
  }, diagnostics || {})
}

function validateRheology(input, geometry) {
  if (input.model === FLUID_MODELS.NEWTONIAN) {
    if (!isPositive(input.mu)) {
      return createFailure(ERROR_CODES.INVALID_INPUT, input.model, geometry, 'mu_must_be_positive')
    }
    return { ok: true, model: input.model, mu: input.mu }
  }

  if (input.model === FLUID_MODELS.POWER_LAW) {
    if (!isPositive(input.consistency) || !isPositive(input.flowBehaviorIndex)) {
      return createFailure(ERROR_CODES.INVALID_INPUT, input.model, geometry, 'power_law_parameters_must_be_positive')
    }
    return {
      ok: true,
      model: input.model,
      consistency: input.consistency,
      flowBehaviorIndex: input.flowBehaviorIndex
    }
  }

  return createFailure(ERROR_CODES.INVALID_INPUT, input.model, geometry, 'unsupported_fluid_model')
}

/**
 * 由几何修正后的壁面剪切速率计算壁面流变量。
 * apparentViscosity 表示 eta_app,w = tau_w / gamma_w，不是可直接代入
 * 牛顿 Poiseuille 公式的全流道水力等效黏度。
 */
function calculateRheology(rheology, baseShearRate, correctionFactor, geometry) {
  const shearRate = baseShearRate * correctionFactor
  let shearStress

  if (rheology.model === FLUID_MODELS.NEWTONIAN) {
    shearStress = rheology.mu * shearRate
  } else {
    shearStress = rheology.consistency * Math.pow(shearRate, rheology.flowBehaviorIndex)
  }

  const apparentViscosity = shearStress / shearRate
  if (!allFinite([shearRate, shearStress, apparentViscosity]) || shearRate <= 0 || shearStress <= 0 || apparentViscosity <= 0) {
    return createFailure(ERROR_CODES.NUMERIC_ERROR, rheology.model, geometry, 'rheology_calculation_overflow')
  }

  return { ok: true, shearRate, shearStress, apparentViscosity }
}

/**
 * 计算圆管层流压降。
 * 牛顿流体严格退化为 Poiseuille；纯幂律流体直接使用：
 * gamma_w = ((3n+1)/(4n)) * 8v/D，
 * deltaP_major = (4LK/D) * gamma_w^n。
 * Metzner-Reed: Re_g = rho*v^(2-n)*D^n /
 * [K*8^(n-1)*((3n+1)/(4n))^n]。
 *
 * @param {object} input
 * @param {number} input.rho kg/m3
 * @param {number} input.flowRate m3/s
 * @param {number} input.diameter m
 * @param {number} input.length m
 * @param {number} input.elevation m，向上为正
 * @param {number} input.lossCoefficient 局部损失系数之和
 * @param {'newtonian'|'power-law'} input.model
 * @param {number} [input.mu] Pa.s
 * @param {number} [input.consistency] Pa.s^n
 * @param {number} [input.flowBehaviorIndex]
 * @returns {object} 结构化结果，压力单位为 Pa
 */
function calculateCircularPipe(input) {
  const geometry = 'circular-pipe'
  const params = input || {}
  const { rho, flowRate, diameter, length, elevation, lossCoefficient } = params

  if (!isPositive(rho) || !isPositive(flowRate) || !isPositive(diameter) ||
      !isFiniteNumber(length) || length < 0 || !isFiniteNumber(elevation) ||
      !isFiniteNumber(lossCoefficient) || lossCoefficient < 0) {
    return createFailure(ERROR_CODES.INVALID_INPUT, params.model, geometry, 'invalid_pipe_input')
  }

  const rheology = validateRheology(params, geometry)
  if (!rheology.ok) return rheology

  const velocity = 4 * flowRate / (Math.PI * Math.pow(diameter, 2))
  const baseShearRate = 8 * velocity / diameter
  const correctionFactor = rheology.model === FLUID_MODELS.POWER_LAW
    ? (3 * rheology.flowBehaviorIndex + 1) / (4 * rheology.flowBehaviorIndex)
    : 1
  const wall = calculateRheology(rheology, baseShearRate, correctionFactor, geometry)
  if (!wall.ok) return wall

  let reynolds
  if (rheology.model === FLUID_MODELS.NEWTONIAN) {
    reynolds = rho * velocity * diameter / rheology.mu
  } else {
    const n = rheology.flowBehaviorIndex
    const denominator = rheology.consistency * Math.pow(8, n - 1) * Math.pow(correctionFactor, n)
    reynolds = rho * Math.pow(velocity, 2 - n) * Math.pow(diameter, n) / denominator
  }

  const diagnostics = {
    velocity,
    reynolds,
    shearRate: wall.shearRate,
    shearStress: wall.shearStress,
    apparentViscosity: wall.apparentViscosity,
    reynoldsDefinition: rheology.model === FLUID_MODELS.POWER_LAW ? 'metzner-reed' : 'newtonian'
  }
  if (!allFinite(Object.keys(diagnostics).filter(key => key !== 'reynoldsDefinition').map(key => diagnostics[key])) || reynolds < 0) {
    return createFailure(ERROR_CODES.NUMERIC_ERROR, rheology.model, geometry, 'pipe_calculation_overflow')
  }

  if (reynolds > LAMINAR_REYNOLDS_LIMIT) {
    return createFailure(
      ERROR_CODES.MODEL_OUT_OF_RANGE,
      rheology.model,
      geometry,
      'laminar_reynolds_limit_exceeded',
      diagnostics
    )
  }

  const major = 4 * length * wall.shearStress / diameter
  const gravity = rho * GRAVITY * elevation
  const local = lossCoefficient * rho * Math.pow(velocity, 2) / 2
  const total = major + gravity + local
  if (!allFinite([major, gravity, local, total])) {
    return createFailure(ERROR_CODES.NUMERIC_ERROR, rheology.model, geometry, 'pipe_pressure_overflow', diagnostics)
  }

  return Object.assign({
    ok: true,
    value: total,
    pressureDrop: total,
    pressure: { major, gravity, local, total },
    unit: 'Pa',
    model: rheology.model,
    geometry,
    regime: 'laminar',
    errorCode: null,
    reason: null
  }, diagnostics)
}

/**
 * 计算宽狭缝层流压降，gap 为上下壁面之间的完整间隙。
 * 纯幂律宽缝模型直接使用：
 * gamma_w = ((2n+1)/(3n)) * 6v/H，
 * deltaP = (2LK/H) * gamma_w^n。
 *
 * @param {object} input
 * @param {number} input.rho kg/m3
 * @param {number} input.flowRate m3/s
 * @param {number} input.width m
 * @param {number} input.gap m，完整间隙
 * @param {number} input.length m
 * @param {'newtonian'|'power-law'} input.model
 * @param {number} [input.mu] Pa.s
 * @param {number} [input.consistency] Pa.s^n
 * @param {number} [input.flowBehaviorIndex]
 * @returns {object} 结构化结果，压力单位为 Pa
 */
function calculateSlot(input) {
  const geometry = 'wide-slot'
  const params = input || {}
  const { rho, flowRate, width, gap, length } = params

  if (!isPositive(rho) || !isPositive(flowRate) || !isPositive(width) ||
      !isPositive(gap) || !isFiniteNumber(length) || length < 0) {
    return createFailure(ERROR_CODES.INVALID_INPUT, params.model, geometry, 'invalid_slot_input')
  }

  const rheology = validateRheology(params, geometry)
  if (!rheology.ok) return rheology

  const velocity = flowRate / (width * gap)
  const baseShearRate = 6 * velocity / gap
  const correctionFactor = rheology.model === FLUID_MODELS.POWER_LAW
    ? (2 * rheology.flowBehaviorIndex + 1) / (3 * rheology.flowBehaviorIndex)
    : 1
  const wall = calculateRheology(rheology, baseShearRate, correctionFactor, geometry)
  if (!wall.ok) return wall

  const hydraulicDiameter = 2 * width * gap / (width + gap)
  const reynolds = rho * velocity * hydraulicDiameter / wall.apparentViscosity
  const aspectRatio = width / gap
  const diagnostics = {
    velocity,
    reynolds,
    shearRate: wall.shearRate,
    shearStress: wall.shearStress,
    apparentViscosity: wall.apparentViscosity,
    hydraulicDiameter,
    aspectRatio,
    reynoldsDefinition: 'apparent-slot-screening'
  }
  if (!allFinite(Object.keys(diagnostics).filter(key => key !== 'reynoldsDefinition').map(key => diagnostics[key])) || reynolds < 0) {
    return createFailure(ERROR_CODES.NUMERIC_ERROR, rheology.model, geometry, 'slot_calculation_overflow')
  }

  if (aspectRatio < MIN_SLOT_ASPECT_RATIO) {
    return createFailure(
      ERROR_CODES.MODEL_OUT_OF_RANGE,
      rheology.model,
      geometry,
      'slot_aspect_ratio_below_limit',
      diagnostics
    )
  }

  if (reynolds > LAMINAR_REYNOLDS_LIMIT) {
    return createFailure(
      ERROR_CODES.MODEL_OUT_OF_RANGE,
      rheology.model,
      geometry,
      'laminar_reynolds_limit_exceeded',
      diagnostics
    )
  }

  const pressureDrop = 2 * length * wall.shearStress / gap
  if (!isFiniteNumber(pressureDrop)) {
    return createFailure(ERROR_CODES.NUMERIC_ERROR, rheology.model, geometry, 'slot_pressure_overflow', diagnostics)
  }

  return Object.assign({
    ok: true,
    value: pressureDrop,
    pressureDrop,
    pressure: { major: pressureDrop, gravity: 0, local: 0, total: pressureDrop },
    unit: 'Pa',
    model: rheology.model,
    geometry,
    regime: 'laminar',
    errorCode: null,
    reason: null
  }, diagnostics)
}

module.exports = {
  ERROR_CODES,
  FLUID_MODELS,
  LAMINAR_REYNOLDS_LIMIT,
  MIN_SLOT_ASPECT_RATIO,
  calculateCircularPipe,
  calculateSlot
}
