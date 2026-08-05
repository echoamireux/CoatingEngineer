# Fluid Calculation Contract

## 1. Scope / Trigger

Read this contract before changing `utils/fluid-calc.js`, `pages/fluid/`, fluid
history fields, formula copy, or rheology-related tests. It prevents a local
non-Newtonian apparent viscosity from being treated as a constant Newtonian
viscosity for an entire flow passage.

## 2. Signatures

```js
calculateCircularPipe({
  rho, flowRate, diameter, length, elevation, lossCoefficient,
  model, mu, consistency, flowBehaviorIndex
})

calculateSlot({
  rho, flowRate, width, gap, length,
  model, mu, consistency, flowBehaviorIndex
})
```

Both functions accept SI units and return wall diagnostics plus pressure in Pa:

```js
{
  ok, pressureDrop, pressure, model, geometry, regime,
  velocity, reynolds, reynoldsDefinition,
  shearRate, shearStress, apparentViscosity,
  errorCode, reason
}
```

`shearRate`, `shearStress`, and `apparentViscosity` are wall values.

## 3. Contracts

- Newtonian pipe: `gammaW = 8v/D`, `tauW = mu*gammaW`,
  `deltaPMajor = 4L*tauW/D`, which is exactly Poiseuille.
- Power-law pipe: `gammaW = ((3n+1)/(4n))*8v/D`,
  `tauW = K*gammaW^n`, `deltaPMajor = 4L*tauW/D`.
- Newtonian slot: `gammaW = 6v/H`, `tauW = mu*gammaW`,
  `deltaP = 2Ls*tauW/H`.
- Power-law slot: `gammaW = ((2n+1)/(3n))*6v/H`,
  `tauW = K*gammaW^n`, `deltaP = 2Ls*tauW/H`.
- `apparentViscosity = tauW/gammaW = K*gammaW^(n-1)` in power-law mode.
  It is the wall apparent viscosity `eta_app,w`, not a geometry-independent
  hydraulic equivalent viscosity and not a substitute for `mu` in Poiseuille.
- The page receives `rho` in g/cm3, `Q` in L/min, `mu` in cP, pipe/width/length
  in mm or m as labeled, and slot gap in micrometres; conversion to SI happens
  only in `pages/fluid/index.js#_getFluidBaseInput` and `_calculateFluid`.
- UI terminology is model-specific: Newtonian input/result uses dynamic
  viscosity `mu`; power-law input uses `K,n` and output uses wall apparent
  viscosity. Pipe power-law `Re_g` is Metzner-Reed; slot `Re_app` is screening
  only. `H` is the full wall-to-wall gap and `W` is effective flow width.

## 4. Validation & Error Matrix

- Missing, non-finite, or non-positive rheology/denominator input ->
  `INVALID_INPUT`, no pressure publication.
- Intermediate overflow or non-finite wall result -> `NUMERIC_ERROR`, no
  pressure publication.
- Pipe `Re`/`Re_g > 2100`, slot screening `Re_app > 2100`, or slot `W/H < 10`
  -> `MODEL_OUT_OF_RANGE`, diagnostics retained and pressure set to `null`.
- Old history without current model, regime, and raw pressure metadata ->
  discard the cached result and retain restorable inputs only.

## 5. Good / Base / Bad Cases

- Good: `n=1` and `K=mu` produces the same pipe and slot result as Newtonian
  mode within test tolerance.
- Base: power-law `K,n` fitted over the relevant shear range produces separate
  pipe and slot wall apparent viscosities because their wall rates differ.
- Bad: calculate `eta_app,w = K*gammaW^(n-1)` and insert it into
  `128*eta*L*Q/(pi*D^4)` as though it were constant Newtonian viscosity.

## 6. Tests Required

- Independent closed-form pipe and slot power-law pressure checks.
- `n=1` Newtonian-degeneration checks for both geometries.
- Page-unit mapping checks, including micrometre full-gap conversion.
- Invalid input, overflow, aspect-ratio, layer-range, history-cache, and formula
  terminology regressions.
- Native WeChat compilation and narrow-screen visual review for WXML/WXSS
  changes; Node tests do not replace this check.

## 7. Wrong vs Correct

```js
// Wrong: wall apparent viscosity is treated as a constant pipe viscosity.
const etaWall = K * Math.pow(gammaWall, n - 1)
const deltaP = 128 * etaWall * L * Q / (Math.PI * Math.pow(D, 4))

// Correct: pressure follows the wall stress obtained from the constitutive model.
const tauWall = K * Math.pow(gammaWall, n)
const deltaP = 4 * L * tauWall / D
```
