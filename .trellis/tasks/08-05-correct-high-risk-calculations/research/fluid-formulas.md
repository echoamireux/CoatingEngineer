# 流体计算公式与适用性核对

## 变量与单位约定

- 所有纯函数只接收 SI 单位：密度 `rho` 为 `kg/m3`，体积流量 `flowRate` 为 `m3/s`，长度为 `m`，动力黏度 `mu` 为 `Pa.s`，幂律稠度系数 `consistency` 为 `Pa.s^n`。
- 圆管 `diameter` 是内径，狭缝 `gap` 是上下壁面的完整间隙，不是半间隙。
- 幂律模型采用 `tau = K * gamma^n`。只在用户输入数据所代表的剪切速率区间内解释结果；本任务不外推到屈服、零剪切平台或无限剪切平台。
- 压降分项统一返回 `Pa`，页面再换算为 `kPa`。正高差表示流体向上输送，负高差表示重力助流。

## 圆管层流

平均速度和壁面剪切速率：

```text
v = 4Q / (pi D^2)
gammaW,newton = 8v / D
gammaW,power = ((3n + 1) / (4n)) * 8v / D
```

壁面剪切应力和沿程压降：

```text
tauW,newton = mu * gammaW,newton
tauW,power = K * gammaW,power^n
deltaPMajor = 4L * tauW / D
```

当 `n = 1` 且 `K = mu` 时，Rabinowitsch 修正系数为 1，幂律结果严格退化为牛顿 Poiseuille 关系。

圆管流态筛查：

```text
Re = rho * v * D / mu
ReMR = rho * v^(2-n) * D^n /
       (K * 8^(n-1) * ((3n + 1) / (4n))^n)
```

`ReMR` 采用 Metzner-Reed 广义雷诺数定义；`n = 1` 时退化为普通雷诺数。首版将 `Re <= 2100` 作为保守的层流计算发布边界。该阈值是工程筛查值，不代表所有入口扰动、脉动、壁面滑移和黏弹性体系都在同一点转捩。

总压降分项：

```text
deltaPGravity = rho * g * dz
deltaPLocal = sumK * rho * v^2 / 2
deltaPTotal = deltaPMajor + deltaPGravity + deltaPLocal
```

## 狭缝层流

矩形狭缝使用宽度 `W`、完整间隙 `H` 和流长 `Ls`：

```text
v = Q / (W * H)
gammaW,newton = 6v / H
gammaW,power = ((2n + 1) / (3n)) * 6v / H
tauW = mu * gammaW 或 K * gammaW^n
deltaP = 2Ls * tauW / H
```

这些关系采用宽缝近似，要求 `W >> H`，忽略侧壁、入口收缩、歧管横向分配、模唇变形、壁面滑移和黏弹性入口效应。实现中以 `W/H >= 10` 作为最低几何适用条件；低于该比值返回模型不适用，不把平行板结果作为精确值发布。

狭缝不宣称存在一个普适临界雷诺数。首版仅使用以下表观筛查量：

```text
Dh = 2WH / (W + H)
muApp = tauW / gammaW
ReApp = rho * v * Dh / muApp
```

`n = 1` 时 `muApp = mu`。当 `ReApp > 2100` 时返回 `MODEL_OUT_OF_RANGE`；即使小于该值，也只能说明没有触发表观惯性筛查，不能排除入口、黏弹性或几何造成的模型失效。

## 错误与发布规则

- 非有限值、缺失值、非正的密度/流量/黏度/稠度/指数/分母几何返回 `INVALID_INPUT`。
- 负长度、负局部损失系数返回 `INVALID_INPUT`；高差允许为任意有限实数。
- 中间量溢出或结果非有限返回 `NUMERIC_ERROR`。
- 超过流态筛查阈值或不满足宽缝近似返回 `MODEL_OUT_OF_RANGE`，保留速度、雷诺数和诊断信息，但压降值为 `null`，页面不得显示成功压降或保存该次无效结果。

## 公开参考来源

1. Metzner, A. B.; Reed, J. C. (1955), *Flow in Non-Newtonian Systems: Generalized Reynolds Number*, AIChE Journal 1(4), 434-440。用于圆管幂律广义雷诺数。
2. Bird, R. B.; Stewart, W. E.; Lightfoot, E. N., *Transport Phenomena*, 2nd ed.。用于圆管动量衡算、Poiseuille 关系和壁面剪切应力表达。
3. Macosko, C. W., *Rheological Principles, Measurements, and Applications*。用于幂律本构、Rabinowitsch 修正及其适用边界。
4. Gutoff, E. B.; Cohen, E. D., *Coating and Drying Defects: Troubleshooting Operating Problems*, 2nd ed.。用于涂布狭缝几何、流变与工业适用性限制。
