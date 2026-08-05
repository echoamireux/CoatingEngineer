# Execution Plan

1. [ ] 为 `relatedArticles` 规范化、死链校验、详情路由和搜索投影添加失败测试。
2. [ ] 实现关联阅读内容契约、详情页渲染和窄屏/深浅主题样式。
3. [ ] 建立 `rd-fundamentals.js` reviewed 内容工厂、权威来源表和材料数据集合并入口。
4. [ ] 增加“高分子结构与热力学”4篇和“黏弹性与力学”4篇，覆盖分子量、Tg、网络、相容性、模量、DMA、TTS 和 PSA 窗口。
5. [ ] 增加“表界面与粘接”4篇和“流变与涂布关联”4篇，覆盖润湿、粘接机理、表面处理、失效模式及各涂布阶段流变映射。
6. [ ] 增加“胶黏剂体系地图”6篇，覆盖丙烯酸、PU、硅胶、橡胶/热熔、UV/OCA 和选型矩阵。
7. [ ] 校正交联密度、动态模量和 WLF 相邻表述，所有经验窗口补充适用条件与限制。
8. [ ] 提升手册缓存版本，增加新分类数量、reviewed 元数据、关键搜索词、关联目标和旧缓存重建测试。
9. [ ] 运行 `node tests/unit.test.js`、全部变更 JS 的 `node --check` 和 `git diff --check`。
10. [ ] 在微信开发者工具验证五个新章节、代表性公式/表格、关联跳转、全文搜索、窄屏及深浅主题。
11. [ ] 运行 Trellis 全范围检查，修正发现后按逻辑批次创建中文详细提交并归档任务。

## Planned Commit Boundaries

1. `feat`: 建立手册关联阅读与研发内容子数据入口。
2. `feat`: 扩充高分子结构与黏弹性研发基础。
3. `feat`: 扩充表界面粘接与涂布流变基础。
4. `feat`: 扩充胶黏剂体系地图并完成缓存迁移。
5. `fix`: 若公式校正无法安全归入对应内容提交，则单独提交专业公式修正。

## Validation Commands

```bash
node tests/unit.test.js
node --check pages/handbook/data/rd-fundamentals.js
node --check pages/handbook/data/materials.js
node --check pages/handbook/data/index.js
node --check pages/handbook/data/formula-lib.js
node --check pages/handbook/utils/content-schema.js
node --check pages/handbook/detail/index.js
node --check tests/unit.test.js
git diff --check
```

## Rollback Points

- 关联阅读契约与详情渲染提交。
- 高分子结构/黏弹性内容提交。
- 表界面/流变内容提交。
- 胶黏剂体系、公式边界和缓存迁移提交。
