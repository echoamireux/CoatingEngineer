# Technical Design

## Pure Calculation Modules

- 新建或扩展可在 Node 中直接调用的流体纯函数模块；`pages/fluid/index.js` 保留表单、模式选择、格式化、历史和提示编排。
- `utils/cost-calc.js` 继续作为成本公式唯一入口；`utils/validator.js` 承担可复用边界规则。
- 纯函数返回结构化结果，例如 `{ ok, value, unit, regime, model, errorCode }`，避免页面用 `0` 同时表示真实零值和失败。

## Fluid Contracts

### Circular Pipe

输入统一换算为 SI：`rho(kg/m3)`、`Q(m3/s)`、`D/L/dz(m)`、`K(Pa.s^n)`、`n(-)`。

- 平均速度：`v = 4Q / (pi D^2)`。
- 牛顿壁面剪切速率：`gammaW = 8v / D`。
- 幂律壁面剪切速率：`gammaW = ((3n + 1) / (4n)) * 8v / D`。
- 壁面剪切应力：牛顿 `tauW = mu * gammaW`；幂律 `tauW = K * gammaW^n`。
- 沿程压降：`deltaPMajor = 4L * tauW / D`。
- 牛顿雷诺数：`Re = rho * v * D / mu`。
- 幂律广义雷诺数使用 Metzner-Reed 定义，并在代码注释和公式说明中给出完整表达式与来源。
- 总压降：`deltaPMajor + rho*g*dz + sumK*rho*v^2/2`；允许负位差，但总结果和分项必须明确。

### Slot

几何使用全间隙 `H`、宽度 `W` 和流长 `Ls`。

- 平均速度：`v = Q / (W*H)`。
- 牛顿壁面剪切速率：`gammaW = 6v/H`。
- 幂律壁面剪切速率：`gammaW = ((2n + 1) / (3n)) * 6v/H`。
- 壁面剪切应力同上；压降 `deltaP = 2Ls*tauW/H`。
- 狭缝雷诺数只作为层流适用性筛查，界面明确其几何和表观粘度定义，不把它描述为普适流态判据。

### Applicability

- 无效输入返回 `INVALID_INPUT`。
- 非有限中间量返回 `NUMERIC_ERROR`。
- 雷诺数进入过渡/湍流区返回 `MODEL_OUT_OF_RANGE`，压降值为空，页面提示当前层流模型不适用。
- 首版不在缺少粗糙度、完整流变模型和入口信息时提供湍流估算。

## Cost Contracts

- `getTaxFactor('ex', rate)` 返回 `1`；`getTaxFactor('inc', 0)` 返回 `1`；非法税率返回可识别的无效结果，不静默回退 13%。
- 页面默认值仍为 13%，但默认值只在初始化/旧记录缺字段时设置，不在公式函数中替用户纠错。
- 材料、工艺、阶段和最终成本分别返回成功/错误状态；完整计算只在所有阶段成功后发布最终结果。
- 分项与全量路径均调用 `calcGlueCost`、`calcFilmCost`、`calcProcessCost`、`applyYield` 和共享验证规则。

## Compatibility And Rollback

- 保留现有表单字段和页面路由；历史恢复对缺少新模型状态的旧记录使用明确默认值。
- 先添加纯函数和基准测试，再切换页面；若 UI 集成失败，可回滚页面提交而保留已验证的纯函数测试。
