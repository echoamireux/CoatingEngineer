# 成本计算数据流与边界核对

## 当前数据流

```text
WXML 输入字符串
  -> pages/cost/index.js 输入处理与 errors
  -> 材料 / 工艺 / 工序 / 累计 / 全量计算
  -> stages 派生成本与最终结果
  -> utils/history.js 本地历史
  -> pages/cost/index.js 历史回填
```

当前页面、`behaviors/cost-calc-behavior.js` 和 `utils/cost-calc.js` 同时维护公式。页面自身方法会覆盖 Behavior 中的同名方法，因此 Behavior 不是可靠的公式真源；开发者工具也会报告同名方法覆盖。分项、工序、累计、全量和静默计算分别实现材料及工艺公式，造成税率、零值和失败传播不一致。

## 唯一计算契约

- `utils/cost-calc.js` 是公式和数值边界唯一入口。
- 所有公开计算函数返回稳定结构：成功 `{ ok: true, value }`；失败 `{ ok: false, value: null, errorCode, field }`。
- `0` 只表示合法的零价格、零费率、零涂布量或零损耗，不表示失败。
- 页面和 Behavior 不再自行拼公式，只负责把字段错误映射到 WXML、格式化成功结果和触发提示。
- 分项与完整计算必须调用同一批纯函数；完整计算任一阶段失败时，最终成本与最终良率均为 `-`，不得显示成功提示或保存。

## 数值边界

### 税率

- `taxMode` 只允许 `ex` 或 `inc`。
- `vatRate` 必填且为有限数，允许 `0`，范围为 `0-100`。
- `ex` 的去税因子为 `1`；`inc` 的去税因子为 `1 / (1 + vatRate/100)`。
- 禁止使用 `parseFloat(vatRate) / 100 || 0.13`；默认 13% 只在页面初始化或旧记录缺字段时设置。

### 胶层

```text
wetGsm = dryGsm / (solid/100) / (efficiency/100)
costEx = wetGsm / 1000 * price * taxFactor
```

- `price >= 0`、`dryGsm >= 0`。
- `0 < solid <= 100`、`0 < efficiency <= 100`。
- 固含和利用率是分母，0% 不可用于计算；0 g/m2 是合法零成本。

### 膜材

```text
costEx = price * taxFactor / (widthValid / widthRaw)
```

- `price >= 0`。
- `widthRaw > 0`、`widthValid > 0`，且 `widthValid <= widthRaw`。
- 有效宽度大于原始宽度属于物理边界错误，不得得到低于采购面积单价的伪结果。

### 工艺

```text
output = speed * 60 * (refWidth/1000)
lossFactor = (orderLen + wasteLen) / orderLen
costEx = (machRate + laborRate) * taxFactor / output * lossFactor
```

- `machRate >= 0`、`laborRate >= 0`、`wasteLen >= 0`。
- `speed > 0`、`orderLen > 0`、`refWidth > 0`。
- 含税模式按页面现有“计算原理中心”的说明，对物料与加工费都先去税；最终含税输出再统一乘回税因子。不能只对物料去税而把工艺费直接加税。

### 良率和累计

```text
accum[i] = (accum[i-1] + stageCost[i]) / (yield[i]/100)
finalYield = product(yield[i]/100)
```

- 每道良率满足 `0 < yield <= 100`；0% 会产生无穷成本，因此不是有效业务零值。
- 任一材料、工艺或良率失败后，本工序和受影响的后续累计均为不可用，不以 `0` 代替失败继续计算。

## UI 错误与历史兼容

- 页面错误键继续使用 `s{stage}_m{material}_{field}`、`s{stage}_proc_{field}`、`s{stage}_yield` 和 `vatRate`，以保持 WXML 绑定兼容。
- 旧历史缺少 `taxMode` 或 `vatRate` 时分别回填 `ex` 和 `13`；显式保存的数字或字符串 `0` 必须原样恢复，不能被 `value || default` 覆盖。
- 新历史增加计算契约版本和成功状态；旧记录没有这些字段时可展示和回填，但重新保存前必须按新规则重算。
- 输入、税率模式、阶段或材料发生变化后，已有最终结果应失效，避免用户保存与当前输入不一致的旧结果。

## 验证矩阵

1. 税率 0%、13%、100%，空值、非数字、负数和超过 100。
2. 胶层零价格、零干涂量、零固含、零利用率和负数。
3. 膜材零宽、负宽、有效宽度等于及大于原始宽度。
4. 工艺零费率、零损耗、零速度、零订单长度、负损耗和无上游有效膜宽。
5. 单工序及多工序良率累计，前序失败后后序不得产生伪累计。
6. 分项、工序、累计和完整计算对同一输入产生一致结果。
7. 完整计算失败后无成功提示、最终结果为 `-` 且保存被阻止。
8. 历史中的 0% 税率可原样恢复，旧记录缺字段时使用明确默认值。
