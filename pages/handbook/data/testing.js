/**
 * 测试与质量数据 (Quality & Testing) V6.5 Digital SOP
 * 架构：7-Pillar Architecture (Fluid, Substrate, PSA, Coating Physics, Polymer Physics, Optical, Reliability)
 */
const Formulas = require('./formula-lib');

const REVIEWED_AT = '2026-08-06'
const DEFAULT_TESTING_SOURCES = Object.freeze([
  { title: 'ISO 6721 series - Plastics: dynamic mechanical properties', organization: 'ISO', documentId: 'ISO 6721 series', type: 'standard' },
  { title: 'Handbook of Pressure Sensitive Adhesive Technology', organization: 'Satas & Associates', edition: '3rd edition', year: 1999, type: 'book' }
])

function reviewedTestDetail(input = {}) {
  return {
    ...input,
    revision: input.revision === undefined ? 1 : input.revision,
    reviewStatus: 'reviewed',
    reviewedAt: input.reviewedAt || REVIEWED_AT,
    sources: input.sources || DEFAULT_TESTING_SOURCES,
    applicability: input.applicability || {
      testMethods: ['研发测试方法'],
      limitations: ['示例条件不能替代客户规范、材料 TDS 或企业 SOP']
    }
  }
}

module.exports = {
  categories: [
    {
      id: 'fluid',
      title: '流体与流变 (Fluid)',
      icon: '💧',
      items: [
        { id: 'fluid-viscosity', title: '粘度特性', brief: '旋转粘度/流变曲线' },
        { id: 'fluid-solid', title: '固含量', brief: 'ASTM D2369' },
        { id: 'fluid-fineness', title: '细度 (刮板)', brief: 'ASTM D1210' },
        { id: 'fluid-surface', title: '液体表面张力', brief: '悬滴法' }
      ]
    },
    {
      id: 'substrate',
      title: '基材与离型 (Substrate)',
      icon: '📜',
      items: [
        { id: 'sub-thickness', title: '厚度测量', brief: 'ASTM D374 (千分尺)' },
        { id: 'sub-release', title: '离型力', brief: 'FTM 3 / FTM 10' },
        { id: 'sub-sas', title: '残余粘着率 (SAS)', brief: 'FTM 11 (硅油转移)' },
        { id: 'sub-dyne', title: '润湿张力与达因笔', brief: 'ASTM D2578 / 项目方法' }
      ]
    },
    {
      id: 'psa',
      title: '压敏胶性能 (PSA)',
      icon: '🤏',
      items: [
        { id: 'psa-peel', title: '剥离强度', brief: '180°(标准) / 90° / T型' },
        { id: 'psa-tack', title: '初粘力', brief: '环形(Loop) vs 滚球/探针' },
        { id: 'psa-shear', title: '剪切保持力', brief: '静态剪切 / SAFT / 动态剪切' },
        { id: 'psa-tensile', title: '拉伸性能', brief: '模量 / 强度 / 伸长率 / 破坏模式' }
      ]
    },
    {
      id: 'coating-phys',
      title: '涂层物理性能 (Physicals)',
      icon: '🛡️',
      items: [
        { id: 'phys-hardness', title: '硬度 (铅笔)', brief: 'ASTM D3363' },
        { id: 'phys-adhesion', title: '附着力 (百格)', brief: 'ASTM D3359' },
        { id: 'phys-abrasion', title: '耐磨性', brief: 'RCA/钢丝绒' }
      ]
    },
    {
      id: 'polymer-phys',
      title: '高分子物理深度 (Physics)',
      icon: '🧬',
      items: [
        { id: 'phys-dma', title: 'DMA 动态热机械', brief: 'Tg/模量/损耗' },
        { id: 'phys-tts', title: '时温等效 (TTS)', brief: '主曲线/移位因子' },
        { id: 'phys-gel', title: '凝胶分率', brief: '指定萃取条件下的不溶物分率' },
        { id: 'phys-dsc', title: 'DSC 差示扫描量热', brief: 'Tg/熔融/结晶/反应焓' },
        { id: 'phys-tga', title: 'TGA 热重分析', brief: '失重阶段/残炭/热稳定性' }
      ]
    },
    {
      id: 'optical',
      title: '光学性能 (Optical)',
      icon: '👁️',
      items: [
        { id: 'opt-trans', title: '透光率 & 雾度', brief: 'ASTM D1003' },
        { id: 'opt-yi', title: '黄度指数 (YI)', brief: 'ASTM E313' },
        { id: 'opt-gloss', title: '光泽度', brief: 'ASTM D523' }
      ]
    },
    {
      id: 'electrical',
      title: '电学与静电 (Electrical)',
      icon: '⚡',
      items: [
        { id: 'elec-resistance', title: '表面/体积电阻', brief: '电阻率与环境条件' },
        { id: 'elec-static', title: '静电衰减', brief: '电荷半衰期/残余电压' }
      ]
    },
    {
      id: 'reliability',
      title: '可靠性 (Reliability)',
      icon: '⚡',
      items: [
        { id: 'rel-env', title: '环境老化', brief: '双85/冷热冲击' },
        { id: 'rel-weather', title: '耐候性 (UV)', brief: 'ASTM G154' },
        { id: 'rel-pct', title: '高压蒸煮 (PCT)', brief: '121°C/100%RH' },
        { id: 'rel-accelerated', title: '加速老化与性能衰减', brief: 'Arrhenius/对照/失效判定' }
      ]
    }
  ],
  details: {
    // === 1. Fluid (V6.5 Localized) ===
    'fluid-viscosity': {
      sections: [
        { type: 'text', content: '粘度 (Viscosity) 是涂布工艺窗口的核心。对于非牛顿流体，Brookfield 单点结果是依赖转子、转速、容器和读数时间的表观粘度；普通转子不能直接给出可跨条件比较的通用剪切速率。需区分单点粘度 (QC) 与流变行为 (研发)。' },
        // V6.5 Canvas Diagram
        { type: 'diagram', mode: 'viscosity', caption: 'Brookfield 旋转粘度计原理' },

        { type: 'standard-card', title: 'Brookfield 单点粘度记录参数', items: [
           { label: '温度控制', value: '25.0 ± 0.1 °C 仅为示例，按仪器方法或项目方法规定' },
           { label: '转子选择', value: '按仪器方法选择转子，并在制造商建议扭矩区间内测试' },
           { label: '转速设定', value: '10/100 rpm 仅为触变检查示例，需报告实际转速与读数时间' },
           { label: '测试容器', value: '按仪器方法规定容器、装样量、浸入深度与防壁效应条件' }
        ]},

        { type: 'table', title: '常用测试方法', headers: ['方法', '设备', '剪切范围说明', '用途'], rows: [
          ['旋转法', 'Brookfield', '依转子、转速与几何换算，不能用固定范围代替', '规定条件下的出货 QC'],
          ['流变仪', 'Rheometer', '依夹具、间隙、扭矩和惯性能力确定', '流动曲线与触变性分析'],
          ['杯式法', 'Ford/Zahn Cup', '重力流出', '现场粗测']
        ]},
        { type: 'formula', title: '狭缝流道表观壁面剪切速率估算', formula: "\\dot{\\gamma}_{app} \\approx \\frac{6Q}{b h^2}", description: '适用于宽度远大于间隙的平行狭缝牛顿流体量级估算；复杂流道和非牛顿流体需使用对应几何与流变模型修正', params: [
           { symbol: '\\dot{\\gamma}_{app}', desc: '表观壁面剪切速率 (1/s)' },
           { symbol: 'Q', desc: '通过模头的体积流量 (m³/s)' },
           { symbol: 'b', desc: '有效流道宽度 (m)' },
           { symbol: 'h', desc: '两壁之间的完整模头流道间隙 (m)' }
        ]},
        { type: 'tip', tipType: 'warning', content: '应根据实际设备的流量 Q、模头间隙、宽度、流道几何和流变模型估算工艺剪切范围，再在覆盖实际剪切范围的条件下测量流动曲线；单点低剪粘度不足以预测涂布性。' }
      ]
    },
    'fluid-solid': {
      sections: [
        { type: 'text', content: '固含量 (Solid Content) 决定了干膜厚度与湿膜厚度的换算比例。' },
        { type: 'table', title: '标准程序 (ASTM D2369)', headers: ['步骤', '参数'], rows: [
          ['取样量', '0.5 ± 0.1 g (避免厚膜表面结皮)'],
          ['烘烤温度', '110 ± 5 °C (通用)'],
          ['烘烤时间', '60 min (或至恒重)'],
          ['冷却', '干燥皿中冷却至室温']
        ]},
        { type: 'formula', title: '固含量计算', formula: Formulas.SOLID_CONTENT, description: '质量百分比', params: [
          { symbol: 'W_{dry}', desc: '烘干后质量 (g)' },
          { symbol: 'W_{wet}', desc: '测试前质量 (g)' }
        ]}
      ]
    },
    'fluid-fineness': {
      sections: [
        { type: 'text', content: '刮板细度计 (Hegman Gauge) 用于检测浆料中未分散的颗粒或聚集体。' },
        { type: 'list', items: [
          '标准：ASTM D1210',
          '量程：通常 0-50μm 或 0-100μm',
          '读数：出现连续划痕或密集颗粒点的位置'
        ]},
        { type: 'tip', tipType: 'info', content: '对于精密涂布，颗粒度应小于干膜厚度的 1/2，否则易产生划痕(Streaks)。' }
      ]
    },
    'fluid-surface': {
      sections: [
        { type: 'text', content: '液体表面张力与固体表面自由能的简单大小比较只能作为润湿初筛，不能单独判定铺展或缩孔。' },
        { type: 'list', items: [
          '界面项：Young 方程还包含固-液界面张力 γsl，两个总量不能替代完整界面平衡',
          '分量匹配：需结合探针液和计算模型分析极性分量、色散分量及其匹配关系',
          '样品状态：基材粗糙度、污染、电晕时效和添加剂迁移会改变接触角结果',
          '动态验证：静态表面测试还需结合涂布速度、流变和动态接触线稳定性'
        ]},
        { type: 'tip', tipType: 'warning', content: '添加流平剂可以降低液体表面张力，但过量可能导致层间附着力下降。' }
      ]
    },

    // === 2. Substrate (V6.5 Localized & Canvas) ===
    'sub-thickness': {
      sections: [
        { type: 'text', content: '厚度 (Thickness) 均一性是精密涂布的基石。不同基材需选用对应的测量原理。' },
        {
          type: 'standard-card',
          title: 'ASTM D374 测厚标准',
          items: [
            { label: '千分尺法', value: '精度: 1μm (接触式)' },
            { label: 'LVDT法', value: '恒定压力: 50kPa' },
            { label: '光谱共焦', value: '精度: 0.01μm (非接触)' },
            { label: '统计要求', value: '报告: 平均值/极差/标准差' }
          ]
        },
        { type: 'table', title: '测量设备对比', headers: ['类型', '精度', '适用场景'], rows: [
          ['千分尺', '1 μm', '硬基材 (PET/Glass)'],
          ['LVDT', '0.1 μm', '软薄膜 (需恒定压力)'],
          ['光谱共焦', '0.01 μm', '在线检测 / 液膜']
        ]}
      ]
    },
    'sub-release': {
      sections: [
        { type: 'text', content: '离型力 (Release Force) 决定了模切排废和客户端解卷的顺畅度。' },
        // V6.5 Canvas Diagram
        { type: 'diagram', mode: 'release', caption: '高速离型力测试 (FTM 3/10)' },

        {
          type: 'standard-card',
          title: 'FTM 3 / FTM 10 标准参数',
          items: [
            { label: '测试胶带', value: 'TESA 7475 (标准测试胶带)' },
            { label: '低速剥离', value: '0.3 m/min (人工手感模拟)' },
            { label: '高速剥离', value: '10-300 m/min (自动化模拟)' },
            { label: '剥离角度', value: '180° (水平剥离)' }
          ]
        },

        { type: 'text', content: '**常见分级标准 (g/25mm)**：' },
        { type: 'list', items: [
          '超轻离型 (Ultra-light): 1-3 g',
          '轻离型 (Light): 3-5 g',
          '中离型 (Medium): 10-15 g',
          '重离型 (Heavy): 30-50 g'
        ]},
        {
          type: 'analysis-block',
          title: '失效模式分析 (Failure Analysis)',
          items: [
             { mode: 'Lock-up', desc: '锁死断裂: 离型力过大导致基材拉断。' },
             { mode: 'Zipping', desc: '拉链声: 涂布不均或固化不全导致的震荡。' },
             { mode: 'Rub-off', desc: '掉硅: 硅油层附着力差，从基材脱落。' }
          ]
        }
      ]
    },
    'sub-sas': {
      sections: [
        { type: 'text', content: 'SAS (残余粘着率) 用于评价离型膜硅油固化程度及转移情况。' },
        {
           type: 'standard-card',
           title: 'FTM 11 测试参数',
           items: [
             { label: '步骤 1', value: '胶带贴合离型膜 (70°C/20h)' },
             { label: '步骤 2', value: '撕下胶带，测试对钢板剥离力' },
             { label: '对照组', value: '未经贴合的空白胶带剥离力' },
             { label: '计算公式', value: 'SAS% = 测试组 / 对照组' }
           ]
        },
        { type: 'formula', title: 'SAS 计算', formula: "SAS% = \\frac{F_{tested}}{F_{initial}} \\times 100%", description: '越接近100%越好', params: [
          { symbol: 'F_{tested}', desc: '接触离型膜后的剥离力 (N/25mm)' },
          { symbol: 'F_{initial}', desc: '原始胶带剥离力 (N/25mm)' }
        ]},
        { type: 'tip', tipType: 'warning', content: 'SAS < 85% 通常意味着硅油转移严重，会导致下游产品这一面“甚至粘不住”。' }
      ]
    },
    'sub-dyne': {
      sections: [
         { type: 'text', content: 'ASTM D2578 以 PE/PP 薄膜为适用对象，使用规定试液并在规定观察时间内判读液膜状态，输出润湿张力或临界润湿等级；该结果适合电晕处理的快速过程比较，但不等于严格的表面自由能。' },
         {
           type: 'standard-card',
           title: '润湿张力测试入口',
           items: [
             { label: '标准边界', value: 'ASTM D2578 面向 PE/PP 薄膜；其他基材应定义并注明项目方法' },
             { label: '标准试液法', value: '按适用标准版本使用规定试液，并记录试液等级、测试面和环境条件' },
             { label: '商用达因笔', value: '记录品牌、批次、测试面和环境条件；项目快速法不应默认等同 ASTM D2578 标准试液法' },
             { label: '观察时间', value: '2 秒仅为判读参数示例，实际按适用标准版本或项目方法要求执行' },
             { label: '结果报告', value: '报告润湿张力/临界润湿等级及单位，不直接换算固体表面自由能' },
             { label: '接触角法', value: '表面自由能分量结果依赖探针液组合和计算模型，应完整报告方法' }
           ]
         },
         { type: 'tip', tipType: 'warning', content: '达因等级不是所有胶系的通用合格线。应按具体涂布液、基材、老化时间和客户规范建立项目方法，并用实际涂布与附着结果验证。' }
      ]
    },

    // === 3. PSA (V6.5 Localized & Canvas) ===
    'psa-peel': reviewedTestDetail({
      sections: [
        { type: 'text', content: '剥离强度 (Peel Strength) 是衡量压敏胶粘性最核心的指标，代表破坏粘接界面所需的单位力。' },
        // V6.5 Interactive Simulation

        // V6.5 Localized Card
        {
          type: 'standard-card',
          title: 'ASTM D3330 关键参数',
          items: [
            { label: '制样宽度', value: '24 mm / 25 mm (1 inch)' },
            { label: '剥离速度', value: '300 mm/min ± 30' },
            { label: '压滚负载', value: '2040 g (4.5 lb)' },
            { label: '压滚速度', value: '10 mm/s (无气泡)' },
            { label: '停放时间', value: '1 min (初粘) / 20 min (标准)' }
          ]
        },
        { type: 'formula', title: '结果计算', formula: Formulas.PEEL_STRENGTH, description: '取中间80%数据的平均值', params: [
           { symbol: 'F_{peel}', desc: '剥离强度 (N/25mm)' },
           { symbol: 'F_{avg}', desc: '有效行程平均力值 (N)' },
           { symbol: 'Width', desc: '测试条宽度 (mm)' }
        ]},
        // V6.5 Localized Analysis
        {
          type: 'analysis-block',
          title: '失效模式判定 (Failure Modes)',
          subtitle: '代码基于 ASTM 缩写标准',
          items: [
             { mode: 'AF', label: '界面破坏 (Adhesive Failure)', desc: '正常模式: 胶带从被贴面干净剥离，无残胶。表明粘接力小于内聚力。' },
             { mode: 'CF', label: '内聚破坏 (Cohesive Failure)', desc: '异常模式: 胶层内部撕裂，被贴面和背材均有胶。原因：固化不全或分子量太低。' },
             { mode: 'ATB', label: '脱胶 (Adhesive Transfer)', desc: '异常模式: 胶层全部留在被贴面上。原因：与背材结合力差或底涂剂失效。' }
          ]
        },
        // --- Method Comparison ---
        { type: 'text', content: '不同剥离角度适用场景对比：' },
        {
          type: 'table',
          title: '剥离方法选择 (Method Selection)',
          headers: ['类型', '角度', '适用场景'],
          rows: [
            ['180°剥离', '180°', '标准胶带 (PET/BOPP等柔性背材)'],
            ['90°剥离', '90°', '刚性背材 (金属/硬塑料) 或 易折背材'],
            ['T型剥离', 'T-Peel', '双面胶对贴 或 柔性基材互粘']
          ]
        },
        { type: 'standard-card', title: '调湿、报告与对照', items: [
          { label: '调湿', value: '按项目规定记录温度、RH、时间；未调湿样品不得与调湿样品直接比较' },
          { label: '对照', value: '至少包含基材/胶层批次对照，必要时加入表面处理和老化前后对照' },
          { label: '报告', value: '报告平均值、标准差、原始曲线、稳定段、剥离方向和 AF/CF/转移模式' }
        ]}
      ]
    }),
    'psa-tack': reviewedTestDetail({
      sections: [
        { type: 'text', content: '初粘力 (Tack) 指胶面与被粘物以极轻压力瞬间接触后抵抗分离的能力。' },
        { type: 'diagram', mode: 'tack-loop', caption: 'PSTC-16: 环形初粘力测试 (Loop Tack)' },
        {
          type: 'standard-card',
          title: 'Loop Tack 测试参数',
          items: [
            { label: '环形长度', value: '150 mm' },
            { label: '接触面积', value: '25 mm x 25 mm' },
            { label: '测试速度', value: '300 mm/min' },
            { label: '接触时间', value: '< 3 seconds (瞬间接触)' }
          ]
        },
        { type: 'tip', tipType: 'info', content: 'Loop Tack 能更好地反映自动化贴标机的抓取性能，比滚球法(Rolling Ball)更具指导意义。' },
         {
          type: 'analysis-block',
          title: '判定标准 (Judgment)',
          subtitle: '结果分析',
          items: [
             { mode: 'High', label: '高初粘 (High Tack)', tagType: 'tag-success', desc: '峰值力 > 10 N/25mm。应用：如防伪封口、重型包装 (难以重贴)。' },
             { mode: 'Low', label: '低初粘 (Low Tack)', tagType: 'tag-info', desc: '峰值力 < 2 N/25mm。应用：如保护膜、可移除标签 (排气性好)。' },
             { mode: 'Slip', label: '震荡 (Slip-Stick)', tagType: 'tag-warning', desc: '锯齿状曲线: 表明模量过高或涂布不均 (Coating Defects)。' }
          ]
        },
        // --- Method Comparison ---
        { type: 'text', content: '不同初粘测试方法对比：' },
        {
           type: 'table',
           title: '初粘测试方法 (Tack Methods)',
           headers: ['方法', 'ASTM', '特点'],
           rows: [
             ['环形法 (Loop)', 'D6195', '最通用，模拟贴标，重现性好'],
             ['滚球法 (Ball)', 'D3121', '设备简单，适合产线速测，灵敏度低'],
             ['探针法 (Probe)', 'D2979', '适合微小面积，可测模量，设备昂贵']
           ]
        },
        { type: 'standard-card', title: '报告与干扰因素', items: [
          { label: '报告字段', value: '峰值力、平均力、接触时间、速度、温度、被粘物和破坏模式' },
          { label: '干扰', value: '表面污染、粗糙度、胶面保护膜剥离、环形预应变、探针平行度和仪器顺应性' }
        ]}
      ]
    }),
    'psa-shear': reviewedTestDetail({
      sections: [
        { type: 'text', content: '剪切保持力 (Holding Power) 反映胶体的内聚强度 (Cohesion) 和耐蠕变性。' },
        { type: 'diagram', mode: 'shear-static', caption: 'ASTM D3654: 静态剪切测试' },
        {
          type: 'standard-card',
          title: '静态剪切 (Static Shear) 参数',
          items: [
            { label: '负载重量', value: '1000 g (标准)' },
            { label: '接触面积', value: '25 mm x 25 mm' },
            { label: '倾斜角度', value: '2° (防止剥离分力)' },
            { label: '测试钢板', value: '不锈钢 (抛光处理)' }
          ]
        },
        {
            type: 'standard-card',
            title: 'SAFT (剪切失效温度)',
            items: [
                { label: '起始温度', value: '40 °C' },
                { label: '升温速率', value: '1 °C/min' },
                { label: '失效判定', value: '记录砝码滑落时的温度' }
            ]
        },
        { type: 'analysis-block', title: '失效模式与调湿条件', items: [
          { mode: 'CF', label: '内聚失效', desc: '胶层产生持续蠕变、拉丝或断裂；结合模量、温度和固化历史分析' },
          { mode: 'AF', label: '界面失效', desc: '界面污染、表面处理、湿气或边缘剥离先于胶体屈服' },
          { mode: 'Report', label: '必须报告', desc: '失效时间/截止时间、位移、负载、搭接面积、温湿度和失效照片' }
        ]},
        { type: 'tip', tipType: 'warning', content: '高内聚胶水剪切时间应 > 10,000 min (7天不滑落) 只能作为某项目的门槛；若发生滑落，必须记录是 CF、AF 还是边缘剥离。' }
      ]
    }),

    'psa-tensile': reviewedTestDetail({
      sources: [
        { title: 'Rubber, Vulcanized or Thermoplastic - Determination of Tensile Stress-Strain Properties', organization: 'ISO', documentId: 'ISO 37', type: 'standard' },
        { title: 'Standard Test Method for Tensile Properties of Plastics', organization: 'ASTM International', documentId: 'ASTM D638', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['压敏胶膜', '弹性体胶层', 'PU 膜/涂层'],
        substrates: ['独立胶膜', '带基材复合膜', '固化涂层'],
        testMethods: ['拉伸应力-应变', '定伸应力', '断裂伸长率'],
        conditions: ['调湿', '拉伸速度', '标距/试样几何'],
        limitations: ['带基材复合样的结果不是纯胶层本征模量；薄膜夹持滑移和应变测量方式会显著影响结果']
      },
      sections: [
        { type: 'text', content: '拉伸测试用于评价胶膜或涂层在单轴载荷下的模量、强度、屈服/断裂和伸长率。研发报告必须区分纯胶层与复合结构，注明试样几何、调湿、应变测量和破坏模式。' },
        { type: 'standard-card', title: '样品与设备', items: [
          { label: '试样', value: '记录厚度、宽度、标距、刀模方向和边缘缺陷；薄膜应避免缺口和气泡' },
          { label: '夹具', value: '使用防滑夹具或加衬垫，验证夹持滑移；优先用引伸计/视频应变而非横梁位移' },
          { label: '速度', value: '按 ISO 37/ASTM D638 或项目方法设定；不同速度不得混为同一模量' },
          { label: '调湿', value: '报告温度、RH、时间；吸湿胶和水凝胶需要记录含水状态' }
        ]},
        { type: 'table', title: '结果字段', headers: ['字段', '单位', '解释'], rows: [
          ['初始/割线模量', 'MPa', '明确应变区间和应变测量方式；小应变线性区不一定存在'],
          ['拉伸强度', 'MPa', '最大工程应力或指定应变应力，需注明定义'],
          ['断裂伸长率', '%', '断裂时标距变化；颈缩、夹持滑移和横梁位移会造成高估'],
          ['破坏模式', '文字/照片', '胶层断裂、界面脱离、背材断裂、夹持滑移或边缘撕裂']
        ]},
        { type: 'tip', tipType: 'warning', content: '不要用带 PET/BOPP 基材的复合膜拉伸模量直接代表胶层模量；需做纯胶膜、基材空白或层间力学分离。' }
      ]
    }),

    // === 4. Coating Phys (V6.5 Localized) ===
    'phys-hardness': {
      sections: [
        { type: 'text', content: '铅笔硬度 (Pencil Hardness) 是评价 Hard Coat (HC) 涂层表面抗刮伤能力的标准方法。' },
        {
          type: 'standard-card',
          title: 'ASTM D3363 测试参数',
          items: [
            { label: '标准铅笔', value: 'Mitsubishi Uni (三菱)' },
            { label: '负载', value: '750g (通用) / 1000g (日系)' },
            { label: '测试角度', value: '45° (使用小推车固定)' },
            { label: '判定', value: '未划破涂层的最硬铅笔号' }
          ]
        },
        { type: 'text', content: '等级排序：9H(最硬) ... H, F, HB ... 6B(最软)。常见HC膜要求 2H-3H。' }
      ]
    },
    'phys-adhesion': {
      sections: [
        { type: 'text', content: '百格测试 (Cross-Cut) 评价涂层与基材的结合牢度。' },
        {
          type: 'standard-card',
          title: 'ASTM D3359 Method B',
          items: [
            { label: '刀具选择', value: '1mm间距 x 11刃 (硬基材)' },
            { label: '测试胶带', value: '3M 600 或 3M 610 (关键)' },
            { label: '撕拉操作', value: '180°反向迅速撕下' },
            { label: '观察', value: '使用放大镜 + 光源' }
          ]
        },
        { type: 'table', title: '等级判定', headers: ['等级', '脱落情况', '合格判定'], rows: [
          ['5B', '切口边缘完全光滑，无脱落', '优秀'],
          ['4B', '交叉点微小脱落 (<5%)', '合格'],
          ['3B', '脱落面积 5-15%', '不合格 (通常)'],
          ['0B', '脱落面积 > 65%', '严重失效']
        ]}
      ]
    },
    'phys-abrasion': {
      sections: [
        { type: 'text', content: '耐磨测试评价功能涂层（如AF防指纹、疏水层）的耐久性。' },
        {
           type: 'standard-card',
           title: '钢丝绒耐磨 SOP',
           items: [
             { label: '磨料', value: '#0000 号钢丝绒' },
             { label: '负载', value: '1000 g / 1 cm² 磨头' },
             { label: '速率', value: '40-60 次/分钟' },
             { label: '失效点', value: '水接触角 < 100°' }
           ]
        },
        {
           type: 'standard-card',
           title: 'RCA 纸带耐磨 (ASTM F2357)',
           items: [
             { label: '负载', value: '175g (标准) / 275g' },
             { label: '检查频率', value: '每 50-100 次停机检查' },
             { label: '失效', value: '基材裸露 (Substrate Exposure)' }
           ]
        }
      ]
    },

    // === 5. Polymer Phys (V6.5 Localized) ===
    'phys-dma': reviewedTestDetail({
      sources: [
        { title: 'Plastics - Determination of dynamic mechanical properties', organization: 'ISO', documentId: 'ISO 6721 series', type: 'standard' },
        { title: 'Dynamic Mechanical Analysis: A Practical Introduction', organization: 'CRC Press', type: 'book' }
      ],
      applicability: {
        adhesiveSystems: ['丙烯酸压敏胶', 'PU 胶', '硅胶', 'OCA/光学胶'],
        testMethods: ['DMA 拉伸', 'DMA 弯曲', 'DMA 剪切三明治'],
        conditions: ['温度扫描', '频率扫描', '应变扫描'],
        limitations: ['不同模式和夹具的模量不可直接横向比较', 'Tg 随频率、升温速率和判据变化，不能脱离测试条件引用']
      },
      relatedArticles: [{ moduleId: 'testing', itemId: 'phys-tts', title: '时温等效 (TTS)', reason: '将多温度 DMA 数据用于主曲线前先确认热流变简单性' }],
      sections: [
        { type: 'text', content: 'DMA（动态热机械分析）用小振幅周期载荷测量材料的黏弹响应。测试前先确定测试模式、样品形态、夹具和线性黏弹区（LVR）；报告必须绑定模式、夹具、温度、频率、应变/位移、升温速率和样品厚度。拉伸/弯曲模式报告 E、E′、E″（E/E\'/E\'\'），其动态分量以 σ0/ε0 定义；剪切模式报告 G、G′、G″（G/G\'/G\'\'），其动态分量以 τ0/γ0 定义；不同模式的数值不能直接比较。' },
        {
          type: 'standard-card',
          title: 'DMA 制样与夹具选择',
          items: [
            { label: '剪切三明治', value: '薄胶层/压敏胶优先；记录有效面积、间隙、垫片和是否存在滑移' },
            { label: '拉伸模式', value: '独立膜条；记录宽度、厚度、标距和夹持方式，避免夹持端应力集中' },
            { label: '弯曲模式', value: '硬质片材或涂层复合片；记录支撑跨度和几何换算假设' },
            { label: '样品前处理', value: '记录固化/后熟化、调湿、贴合排泡和边缘修整；不得把基材响应当成胶层响应' },
            { label: '示例起点', value: '1 Hz、0.1% 应变、3 °C/min 可作为 PSA 初筛起点，但必须先做 LVR 并按仪器/项目方法调整；报告破坏模式' }
          ]
        },
        {
          type: 'table',
          title: '扫描顺序与关键条件',
          headers: ['步骤', '目的', '推荐记录字段'],
          rows: [
            ['应变/位移扫描', '确定 LVR 和可用信噪比', '频率、温度、应变幅、G′/G″或E′/E″平台区'],
            ['频率扫描', '观察时间尺度和损耗峰移动', '频率范围、每 decade 点数、平衡时间、是否扫升/降频'],
            ['温度扫描', '观察 Tg、橡胶平台和后固化', '起止温度、升温速率、气氛、温度滞后校正'],
            ['重复样', '分离制样与仪器重复性', 'n、均值、标准差、异常点处理规则']
          ]
        },
        { type: 'formula', title: '剪切储能模量', formula: Formulas.STORAGE_MODULUS, description: '剪切模式的弹性部分（Pa）；τ0 为剪切应力幅值（Pa），γ0 为剪切应变幅值（无量纲），δ 为相位角' },
        { type: 'formula', title: '剪切损耗模量', formula: Formulas.LOSS_MODULUS, description: '剪切模式的黏性耗散部分（Pa），与 G′同样需报告温度、频率和应变' },
        { type: 'formula', title: '损耗因子', formula: Formulas.TAN_DELTA, description: 'tanδ = G″/G′（或 E″/E′）；峰温只是 Tg 定义之一，必须注明采用 E″、G″还是 tanδ 峰' },
        {
          type: 'analysis-block',
          title: '结果解读与失效排查',
          items: [
            { mode: 'Tg', label: '玻璃化转变', desc: 'E′骤降、E″峰或 tanδ 峰的温度可能不同；应用判据应由客户规范或项目相关性确定' },
            { mode: 'Rubber plateau', label: '橡胶平台', desc: '平台模量可反映网络/缠结约束趋势，但填料、相分离、滑移和未充分平衡会造成偏差' },
            { mode: 'Artifact', label: '测试伪影', desc: '边缘溢胶、夹具滑移、厚度误差、温度梯度、基材叠加和超出 LVR 都会扭曲模量' }
          ]
        },
        { type: 'tip', tipType: 'warning', content: 'DMA 结果是“条件绑定”的材料响应，不是单一材料常数；把 1 Hz 或某个 Tg 直接当作所有频率和工况的设计值会导致错误放大。' }
      ]
    }),
    'phys-tts': reviewedTestDetail({
      sources: [
        { title: 'Viscoelastic Properties of Polymers', organization: 'Wiley', edition: '3rd edition', year: 1980, type: 'book' },
        { title: 'Plastics - Determination of dynamic mechanical properties', organization: 'ISO', documentId: 'ISO 6721 series', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['丙烯酸压敏胶', 'PU 胶', '热熔压敏胶'],
        testMethods: ['DMA 频率扫描', '流变频率扫描', '主曲线拟合'],
        conditions: ['参考温度 Tr', '温度窗口', '平衡时间'],
        limitations: ['热流变不简单、发生后固化/老化/相变或机制切换时不能强行移位', '主曲线外推不是寿命保证，必须用独立老化数据验证']
      },
      relatedArticles: [{ moduleId: 'testing', itemId: 'phys-dma', title: 'DMA 动态热机械', reason: '主曲线数据来源与夹具/扫描条件' }],
      sections: [
        { type: 'text', content: '时温等效（TTS）通过水平移位不同温度的黏弹数据构建参考温度下的主曲线。核心不是套用 WLF 常数，而是确认每个温度下的曲线形状、机制和边界条件足以重叠，并保持同一主导机制；垂直移位、后固化和化学反应必须单独说明，出现新失效机理时应停止外推。' },
        {
          type: 'standard-card',
           title: 'WLF 方程参数',
           items: [
             { label: '参考温度 (Tr)', value: '可在 Tg 附近、使用温度或数据最密集处选择；必须与 aT、C1/C2 一起报告' },
             { label: '水平移位', value: '本页约定 aT = τ(T)/τ(Tr)，频率折算为 f_r = aT f；使用倒数约定时必须改名并注明' },
             { label: 'Tg 参考的常见近似 C1', value: '约 17.44，不是通用材料常数；应优先由自身数据拟合' },
             { label: 'Tg 参考的常见近似 C2', value: '约 51.6 K，随参考温度定义改变，不是通用材料常数' },
             { label: '移位方向', value: 'a_T = τ(T)/τ(T_r)。T > T_r 时通常 a_T < 1；高温数据使用 f_r = a_T f 移向低频侧' },
             { label: '采样要求', value: '各温度保持相同夹具、应变/应力、间隙和等待时间，覆盖足够重叠区间' },
             { label: '温度稳定', value: '记录达到热平衡的时间、温度校准和升/降温路径，避免把瞬态数据用于移位' }
          ]
        },
        {
          type: 'table',
          title: '移位模型选择',
          headers: ['模型', '适用提示', '报告要求'],
          rows: [
            ['WLF', '常用于 Tg 附近的自由体积控制区；C1/C2 必须由材料和 Tr 绑定', 'Tr、C1、C2、拟合温区、残差和移位方向'],
            ['Arrhenius', '远离 Tg、单一热激活过程的窄温区可作为经验筛查', 'Ea、温度范围、单位、基准反应/松弛机制'],
            ['逐温度实测 aT', '无法可靠套用 WLF/Arrhenius 时优先使用', '每个温度的重叠区、拟合误差和是否需要垂直移位']
          ]
        },
        { type: 'formula', title: 'WLF 方程', formula: Formulas.WLF_EQUATION, description: 'C1 和 C2 是与材料及参考温度 Tr 绑定的经验拟合常数；本页使用 a_T = τ(T)/τ(T_r) 约定', params: [
          { symbol: 'a_T', desc: '松弛时间比 τ(T)/τ(Tr)，频率折算为 f_r = aT f' },
          { symbol: 'C_1', desc: '需由材料数据拟合；Tr 取 Tg 时可出现 17.44 的经验近似，但不是通用材料常数' },
          { symbol: 'C_2', desc: '需由材料数据拟合；Tr 取 Tg 时可出现 51.6 K 的经验近似' },
          { symbol: 'T', desc: '测试温度 (K)' },
          { symbol: 'T_r', desc: '参考温度 (K)' }
        ]},
        { type: 'formula', title: 'Arrhenius 移位估算', formula: Formulas.ARRHENIUS_SHIFT, description: '只在单一热激活机制和有限温区内作经验拟合；Ea 为表观活化能，R 为气体常数，T 和 Tr 用 K' },
        {
          type: 'analysis-block',
          title: '热流变简单性验证',
          items: [
            { mode: 'Overlap', label: '重叠质量', desc: '相邻温度曲线在同一响应区应有足够重叠；若只能靠大幅垂直移位才能重合，应先调查样品/机制变化' },
            { mode: 'Residual', label: '拟合残差', desc: '记录 aT 拟合残差、主曲线接缝和升温/降温方向差异，不能只看软件给出的单一 R²' },
            { mode: 'Breakdown', label: '不适用信号', desc: '相变、结晶、后固化、氧化/水解、增塑剂迁移、相分离和界面破坏会改变曲线形状，TTS 失效' }
          ]
        },
        { type: 'tip', tipType: 'warning', content: 'TTS 主曲线只是经验证范围内的时间尺度映射。任何寿命或长期可靠性结论都必须用独立老化、化学稳定性和失效模式数据交叉验证。' }
      ]
    }),
    'phys-gel': reviewedTestDetail({
      sources: [
        { title: 'Principles of Polymer Chemistry', organization: 'Cornell University Press', year: 1953, type: 'book' },
        { title: 'Hansen Solubility Parameters: A User\'s Handbook', organization: 'CRC Press', edition: '2nd edition', year: 2007, type: 'book' }
      ],
      applicability: {
        adhesiveSystems: ['交联丙烯酸胶', 'PU 胶', '硅胶', 'UV 固化胶'],
        testMethods: ['溶剂萃取-恒重', '溶胀平衡', 'DMA 橡胶平台'],
        conditions: ['溶剂选择', '萃取时间/温度', '真空或热风干燥'],
        limitations: ['凝胶分率是方法定义的不溶物分率，不等于交联点数或有效交联密度', '填料、颜料、基材残留和未反应低聚物必须单独校正']
      },
      relatedArticles: [{ moduleId: 'testing', itemId: 'phys-dma', title: 'DMA 动态热机械', reason: '用橡胶平台模量辅助判断网络约束，但不能替代萃取结果' }],
      sections: [
        { type: 'text', content: '凝胶分率（Gel Fraction）是指定溶剂、萃取时间/温度和干燥条件下的不溶物质量分率。测试首先回答“在此方法下有多少质量没有被萃取”，不等于有效交联密度，也不能单独回答交联点数量、网络均匀性或长期可靠性。比较批次时必须固定方法并同时记录可溶组分和质量损失。' },
        {
          type: 'standard-card',
          title: '样品制备与萃取步骤（示例起点，非通用标准）',
          items: [
            { label: '初始质量', value: '取已知面积/厚度的胶层，先去除基材和表面污染；记录干燥后净质量 W_initial (g)' },
            { label: '溶剂选择', value: '根据溶解性参数和安全性选择能溶解线性/支化组分而不破坏网络的溶剂，并做空白验证' },
            { label: '萃取条件', value: '室温 24 h 仅为起始条件；需验证换新溶剂后质量是否继续下降，必要时控温回流并记录温度' },
            { label: '过滤与干燥', value: '使用已恒重的网袋/滤纸，萃取后干燥至连续两次称量差低于方法限值，记录温度、时间和真空度' }
          ]
        },
        {
          type: 'table',
          title: '称量与报告字段',
          headers: ['字段', '说明', '常见损失来源'],
          rows: [
            ['W_initial', '萃取前干燥试样净质量', '残余溶剂、基材碎屑、可溶助剂未扣除'],
            ['W_gel', '萃取、干燥后不溶物净质量', '网袋/滤纸空白、填料、颜料和无机灰分'],
            ['可溶组分', 'W_initial - W_gel 的质量及外观', '低聚物、增塑剂、未反应单体、可迁移助剂'],
            ['重复性', '至少 3 个平行样，报告均值/标准差', '样品厚度、边缘比、萃取充分性和称量分辨率']
          ]
        },
        { type: 'formula', title: '凝胶计算', formula: Formulas.GEL_FRACTION, description: '指定萃取与干燥条件下的不溶物质量分率；填料、网袋、溶剂残留和基材必须校正', params: [
          { symbol: 'W_{gel}', desc: '萃取、干燥至恒重后的不溶物净质量 (g)' },
          { symbol: 'W_{initial}', desc: '萃取前干燥试样净质量 (g)，需扣除基材/容器并校正填料' }
        ]},
        { type: 'formula', title: '有效交联密度近似', formula: Formulas.CROSSLINK_DENSITY, description: '对近似不可压缩橡胶网络，使用平衡/橡胶平台剪切模量 G。DMA 平台 G′仅在 LVR、橡胶平台、低损耗且响应接近平衡时可近似 G；填料、缠结和非理想网络会带来偏差。', params: [
          { symbol: '\\nu_e', desc: '有效交联密度 (mol/m³)' },
          { symbol: 'G', desc: '平衡/橡胶平台剪切模量 (Pa)' },
          { symbol: 'R', desc: '气体常数 (8.314 J/mol·K)' },
          { symbol: 'T', desc: '绝对温度 (K)' }
        ]},
        {
          type: 'analysis-block',
          title: '结果解释与边界',
          items: [
            { mode: 'Network', label: '网络聚合物', desc: '不溶物增加通常说明网络约束增强，但同样可能来自未溶填料或颜料，必须结合空白灰分/显微观察' },
            { mode: 'Soluble', label: '可溶组分', desc: '可溶比例高可能是低分子、增塑剂、未反应物或萃取损失，不能直接等同“固化不足”' },
            { mode: 'Swelling', label: '溶胀辅助', desc: '平衡溶胀可用于网络趋势比较；溶剂相容性、离子基团和样品几何会影响模型，不能脱离假设计算绝对交联点' }
          ]
        },
        { type: 'tip', tipType: 'warning', content: '若对近似不可压缩网络使用拉伸平衡模量 E，才可由 E ≈ 3G 得到 νe ≈ E/(3RT)；不得将剪切 G 或 G′再除以 3，也不能用凝胶分率直接替代 νe。萃取后的残留溶剂、填料和网袋空白必须通过恒重确认。' }
      ]
    }),
    'phys-dsc': reviewedTestDetail({
      sources: [
        { title: 'Transition Temperatures and Enthalpies of Fusion and Crystallization of Polymers by DSC', organization: 'ASTM International', documentId: 'ASTM D3418', type: 'standard' },
        { title: 'Polymer Physics', organization: 'Oxford University Press', year: 2003, type: 'book' }
      ],
      applicability: {
        adhesiveSystems: ['热塑性树脂', '丙烯酸胶', 'PU 胶', 'OCA'],
        testMethods: ['DSC 升温/降温', '调制 DSC（如适用）'],
        conditions: ['氮气/空气气氛', '升温速率', '热循环次数'],
        limitations: ['DSC 峰温和焓受热历史、升温速率、样品质量和基线算法影响；弱的 Tg 或重叠反应需结合 DMA/TGA 判断']
      },
      sections: [
        { type: 'text', content: 'DSC 通过热流差异观察玻璃化转变、熔融、结晶、固化/后固化和反应焓。它适合建立热历史和相变基线，但单一 Tg 不等同 DMA 的黏弹 Tg，也不能单独证明固化完全。' },
        { type: 'standard-card', title: 'DSC 测试设置', items: [
          { label: '样品', value: '通常 5-15 mg；记录取样位置、胶层/基材分离、密封盘类型和实际质量' },
          { label: '气氛', value: '氮气用于抑制氧化；空气/氧气用于研究氧化起始但必须明确用途' },
          { label: '程序', value: '常用第一次升温消除热历史，冷却后第二次升温用于比较；报告升温/降温速率和温区' },
          { label: '输出', value: 'Tg 判据、熔融峰/结晶峰、焓值 (J/g)、固化/反应峰和循环间变化' }
        ]},
        { type: 'table', title: '热事件解释', headers: ['事件', '可见信号', '需要排除的干扰'], rows: [
          ['Tg', '基线阶跃/热容变化', '含水量、升温速率、样品质量、基材稀释'],
          ['熔融/结晶', '吸热/放热峰', '晶型、冷却速率、热历史和峰重叠'],
          ['固化/后固化', '放热峰或残余焓', '氧阻聚、样品取样位置、气氛和反应转化率'],
          ['焓值', '积分面积 (J/g)', '基线、归一化质量、填料/基材比例']
        ]},
        { type: 'tip', tipType: 'warning', content: 'DSC 的“无放热峰”不等于零残余反应；峰可能低于灵敏度、与其他热事件重叠或受样品质量/基线影响，需用 DMA、FTIR 或转化率方法交叉验证。' }
      ]
    }),
    'phys-tga': reviewedTestDetail({
      sources: [
        { title: 'Thermogravimetric Analysis of Polymers', organization: 'ASTM International', documentId: 'ASTM E1131', type: 'standard' },
        { title: 'Thermal Analysis of Polymeric Materials', organization: 'Elsevier', type: 'book' }
      ],
      applicability: {
        adhesiveSystems: ['丙烯酸胶', 'PU 胶', '硅胶', '热熔胶'],
        testMethods: ['TGA 惰性气氛', 'TGA 空气/氧化气氛', 'DTG'],
        conditions: ['升温速率', '气体流量', '样品质量'],
        limitations: ['TGA 失重温度不是唯一的“分解温度”；升温速率、气氛、样品质量和多组分挥发会改变曲线']
      },
      sections: [
        { type: 'text', content: 'TGA 记录样品质量随温度或时间的变化，用于区分挥发物/水分、增塑剂、聚合物分解、无机填料和残炭。应同时查看 TG 和 DTG 曲线，并把每个失重阶段与配方或化学分析对应，而不是只报一个起始温度。' },
        { type: 'standard-card', title: 'TGA 条件与样品', items: [
          { label: '样品质量', value: '约 5-20 mg 为常见起点；记录称量分辨率、取样位置和是否含基材/填料' },
          { label: '气氛', value: '氮气用于热裂解基线，空气/氧气用于氧化阶段；气体流量必须记录' },
          { label: '升温', value: '10 °C/min 仅为常见起点；不同速率的起始温度不可直接排序' },
          { label: '报告', value: '各阶段失重%、DTG 峰温、残余质量%、气氛、速率和是否有交叉验证' }
        ]},
        { type: 'table', title: '失重阶段与工程用途', headers: ['阶段', '可能来源', '验证建议'], rows: [
          ['低温失重', '水分、残余溶剂、挥发助剂', '恒重、GC/FTIR、真空干燥空白'],
          ['主分解段', '聚合物主链/侧链裂解', '结合配方、DTG 峰、气氛对比'],
          ['高温残余', '颜料、无机填料、灰分、残炭', '灼烧/灰分、元素分析或配方理论值']
        ]},
        { type: 'tip', tipType: 'warning', content: 'TGA 只能在声明的气氛和升温速率下比较热稳定趋势，不能把某个 5% 失重温度直接当作产品长期使用上限。' }
      ]
    }),

    // === 6. Optical (V6.5 Localized) ===
    'opt-trans': reviewedTestDetail({
      sources: [
        { title: 'Haze and Luminous Transmittance of Transparent Plastics', organization: 'ASTM International', documentId: 'ASTM D1003', type: 'standard' },
        { title: 'Colorimetry - Part 1: CIE standard colorimetric observers', organization: 'CIE', documentId: 'ISO/CIE 11664-1', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['OCA/光学胶', '透明保护膜', '硬涂层'],
        substrates: ['PET', '玻璃', 'PC', '复合光学膜'],
        testMethods: ['总透光率', '雾度', '分光透过率'],
        conditions: ['光源/观察者', '测量几何', '样品贴合状态'],
        limitations: ['雾度受样品厚度、表面纹理、气泡和参比方式影响；不同仪器几何和光谱设置不可直接混用']
      },
      sections: [
        { type: 'text', content: '透光率和雾度（Haze）是 OCA、透明保护膜和硬涂层的关键光学指标。测试必须固定样品厚度、贴合/消泡状态、参比、光源和几何，报告总透过、散射和局部缺陷，不能只给一个“透明/不透明”结论。' },
        {
          type: 'standard-card',
          title: 'ASTM D1003 参数',
          items: [
            { label: '光源', value: 'C光源 或 D65光源' },
            { label: '观察角', value: '2度 (2 Degree)' },
            { label: '制样', value: '贴合在玻璃上（Film on Glass）或按项目定义裸膜；记录胶层厚度、消泡和边缘状态' },
            { label: '参比', value: '空气、空白玻璃或基材参比必须固定，不能跨参比比较' },
            { label: '报告', value: '总透过率、雾度、波长/光源、测量面积、重复性、气泡/颗粒/条纹照片' }
          ]
        },
        { type: 'formula', title: '雾度计算', formula: Formulas.HAZE_CALC, description: '散射光比例', params: [
           { symbol: 'T_{diffuse}', desc: '散射光透射率 (%)' },
           { symbol: 'T_{total}', desc: '总透射率 (%)' }
        ]},
        { type: 'tip', tipType: 'warning', content: '雾度升高可能来自微气泡、结晶、相分离、表面粗糙或仪器光阱设置；应结合显微、厚度和贴合状态排查。' }
      ]
    }),
    'opt-yi': reviewedTestDetail({
      sources: [
        { title: 'Standard Practice for Calculating Yellowness and Whiteness Indices from Instrumentally Measured Color Coordinates', organization: 'ASTM International', documentId: 'ASTM E313', type: 'standard' },
        { title: 'Colorimetry - Part 4: CIE 1976 L*a*b* Colour Space', organization: 'CIE', documentId: 'ISO/CIE 11664-4', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['OCA/光学胶', 'UV 固化胶', '透明涂层'],
        substrates: ['PET', '玻璃', 'PC', '光学复合件'],
        testMethods: ['YI E313', '分光光度计/积分球'],
        conditions: ['光源/观察者', 'd/8 或 45/0 几何', 'UV 包含/排除'],
        limitations: ['YI 依赖光源、观察者和几何；不同算法/仪器的绝对值不可直接混用，必须同时报告色差或原始 XYZ/Lab']
      },
      sections: [
        { type: 'text', content: '黄度指数 (YI - Yellowness Index) 评价材料的“泛黄”程度。' },
        { type: 'standard-card', title: 'ASTM E313 参数', items: [
             { label: '标准', value: 'ASTM E313-20' },
             { label: '几何结构', value: 'd/8 (积分球)' },
             { label: 'UV分量', value: '包含UV / 排除UV' },
             { label: '合格判据', value: 'ΔYI < 1.0 只能作为项目示例，必须由客户规范和未老化基线定义' },
             { label: '报告字段', value: 'YI、ΔYI、X/Y/Z 或 L*/a*/b*、光源、观察者、几何、UV 条件和厚度' }
        ]},
        { type: 'formula', title: 'YI E313', formula: Formulas.YI_CALC, description: '基于CIE三刺激值', params: [
          { symbol: 'X, Y, Z', desc: 'CIE 三刺激值' }
        ]},
        { type: 'tip', tipType: 'warning', content: '黄度指数适合比较同一方法下的相对变化；它不能单独定位黄变机理，需结合 UV/热老化、FTIR 和色谱/配方信息。' }
      ]
    }),
    'opt-gloss': reviewedTestDetail({
      sources: [
        { title: 'Standard Test Method for Specular Gloss', organization: 'ASTM International', documentId: 'ASTM D523', type: 'standard' },
        { title: 'Paints and varnishes - Determination of specular gloss', organization: 'ISO', documentId: 'ISO 2813', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['硬涂层', '防眩光涂层', '保护膜表层'],
        substrates: ['PET', '玻璃', '涂层复合件'],
        testMethods: ['20°/60°/85° 光泽度'],
        conditions: ['测量角度', '表面清洁', '样品平整度'],
        limitations: ['光泽度只表示镜面反射几何下的表面响应；粗糙度、纹理和曲率会影响读数，不能替代雾度或外观评价']
      },
      sections: [
         { type: 'text', content: '光泽度 (Gloss) 评价表面的镜面反射能力 (ASTM D523)。' },
         { type: 'standard-card', title: '角度选择建议', items: [
           { label: '20°角', value: '高光泽 (>70 GU)' },
           { label: '60°角', value: '中光泽 (10-70 GU)' },
           { label: '85°角', value: '低光泽/哑光 (<10 GU)' }
         ]},
         { type: 'list', items: [
           '高光泽：60°角测试值 > 70GU (如钢琴黑)',
           '哑光 (Matte)：< 10GU (如AG防眩光膜)；项目阈值需绑定角度和表面纹理'
         ]}
       ]
    }),

    'elec-resistance': reviewedTestDetail({
      sources: [
        { title: 'Standard Test Methods for DC Resistance or Conductance of Insulating Materials', organization: 'ASTM International', documentId: 'ASTM D257', type: 'standard' },
        { title: 'Electrical Resistivity of Polymeric Materials', organization: 'IEC', documentId: 'IEC 60093', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['抗静电涂层', '导电胶', '绝缘胶膜', 'OCA/保护膜'],
        substrates: ['PET', 'PI', '玻璃', '金属复合件'],
        testMethods: ['表面电阻', '体积电阻', '体积电阻率'],
        conditions: ['温度', '相对湿度', '电压/电极几何'],
        limitations: ['表面电阻对湿度、污染和电极压力高度敏感；薄膜、层压结构和各向异性材料不能用一个读数代表全部方向']
      },
      sections: [
        { type: 'text', content: '表面电阻用于评价电荷在材料表面的泄放能力，体积电阻/电阻率用于评价材料内部导电路径。抗静电剂迁移、吸湿、表面污染和电极接触会让表面值随时间变化，报告必须绑定温湿度和预处理。' },
        { type: 'standard-card', title: '电阻测试条件', items: [
          { label: '调湿', value: '至少记录 23 ± 2 °C、50 ± 5% RH 或项目条件，以及样品平衡时间' },
          { label: '电极', value: '记录同心环/平行电极几何、护环、接触压力、极性和施加电压' },
          { label: '读数', value: '记录充电/稳定时间、重复次数、量程和是否达到仪器上限/下限' },
          { label: '方向', value: '薄膜若有涂布方向或各向异性，分别报告 MD/CD 或正反面' }
        ]},
        { type: 'table', title: '报告字段与解释', headers: ['结果', '单位', '解释'], rows: [
          ['表面电阻 Rs', 'Ω 或 Ω/sq', '由表面电流路径决定；必须注明电极几何和环境'],
          ['体积电阻 Rv', 'Ω', '受厚度、面积和电极接触影响'],
          ['体积电阻率 ρv', 'Ω·m 或 Ω·cm', '由几何换算，需注明厚度和面积'],
          ['重复性', '%RSD', '报告样品间、位置间和时间漂移，不只给单点']
        ]},
        { type: 'tip', tipType: 'warning', content: '表面电阻的数量级不能脱离应用要求直接判定“抗静电合格”；应结合静电衰减、摩擦起电、环境湿度和终端 ESD 规范。' }
      ]
    }),
    'elec-static': reviewedTestDetail({
      sources: [
        { title: 'Electrostatics - Test methods for evaluating the electrostatic propensity of clothing', organization: 'ISO', documentId: 'ISO 18080 series', type: 'standard' },
        { title: 'Electrostatic Discharge Association test methods', organization: 'ESDA', type: 'industry-method' }
      ],
      applicability: {
        adhesiveSystems: ['抗静电保护膜', '抗静电涂层', '电子胶带'],
        testMethods: ['静电衰减', '摩擦起电', '电荷半衰期'],
        conditions: ['温湿度', '充电电压', '放电/测量距离'],
        limitations: ['不同充电方式、探头距离和接地条件的衰减时间不能直接互换；静电衰减快不代表所有摩擦起电场景都安全']
      },
      sections: [
        { type: 'text', content: '静电衰减测试观察样品被充电后电压或电荷随时间下降的速度，通常报告残余电压、半衰期或指定时间内衰减比例。它比单一表面电阻更接近材料在现场的放电行为，但仍依赖充电、接地和环境条件。' },
        { type: 'standard-card', title: '静电衰减测试设置', items: [
          { label: '环境', value: '记录温度、RH、调湿时间和离子风/接地状态；抗静电剂对湿度常有强依赖' },
          { label: '充电', value: '记录正/负极性、充电电压、充电时间、探头距离和样品面积' },
          { label: '测量', value: '记录 V0、指定时间 Vt、半衰时间 t1/2、采样频率和仪器响应时间' },
          { label: '对照', value: '包含未处理基材、不同抗静电剂配方和老化前后样品；必要时增加摩擦起电对照' }
        ]},
        { type: 'analysis-block', title: '结果解释', items: [
          { mode: 'Fast', label: '快速衰减', desc: '说明表面/体积存在泄放通路，但需确认是否依赖吸湿、迁移或外部接地' },
          { mode: 'Slow', label: '衰减变慢', desc: '可能来自低湿、抗静电剂迁移/耗尽、涂层覆盖或表面污染' },
          { mode: 'Charge', label: '残余电压高', desc: '结合摩擦方式、电荷极性、接地和表面电阻查找局部绝缘区域' }
        ]},
        { type: 'tip', tipType: 'warning', content: '静电衰减曲线应与表面/体积电阻、摩擦起电和实际接地方式联合判读，不能用一个“半衰期合格线”替代终端 ESD 评价。' }
      ]
    }),

    // === 7. Reliability (V6.5 Localized) ===
    'rel-env': reviewedTestDetail({
      sources: [
        { title: 'Environmental testing - Damp heat, steady state', organization: 'IEC', documentId: 'IEC 60068-2-78', type: 'standard' },
        { title: 'Environmental testing - Change of temperature', organization: 'IEC', documentId: 'IEC 60068-2-14', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['OCA/光学胶', '压敏胶', 'PU 胶', '硅胶'],
        substrates: ['PET', '玻璃', '金属', '电子器件复合件'],
        testMethods: ['双 85', '湿热稳态', '冷热循环/热冲击'],
        conditions: ['温度/RH', '循环驻留时间', '样品通电/装配状态'],
        limitations: ['双85不是所有产品的默认寿命模型；温湿度、应力、封装和失效判据需按产品规范定义']
      },
      sections: [
        { type: 'text', content: '环境可靠性测试用受控温湿度和温度循环加速暴露分层、起泡、吸水、黄变、残胶、翘曲和粘接衰减。测试设计必须有初始基线、未老化对照、多个时间点和明确失效判据，不能只报“通过/不通过”。' },
        { type: 'standard-card', title: '常用信赖性条件（项目起点）', items: [
          { label: '双85', value: '85°C / 85% RH / 1000h 仅为常见筛查条件，时间和失效判据按项目定义' },
          { label: '冷热循环', value: '-40°C ↔ 85°C 仅为示例；记录驻留、转换时间、循环数和样品装配约束' },
          { label: '湿热稳态', value: '60°C / 90% RH 可作项目起点；吸水性材料需记录质量/厚度变化' },
          { label: '低温存储', value: '-40°C 仅说明低温暴露，不等于热循环或低温冲击' }
        ]},
        { type: 'analysis-block', title: '常见老化失效', items: [
          { mode: 'Delamination', label: '分层/起泡', desc: '湿气侵入、界面污染、应力失配或挥发物聚集；记录位置和扩展速度' },
          { mode: 'Whitening', label: '白化/发雾', desc: '吸水、微相分离、结晶或微空洞；需结合透光率/雾度和显微观察' },
          { mode: 'Yellowing', label: '黄变', desc: '氧化、UV、金属离子或光引发剂残留；同步记录 YI/色差' },
          { mode: 'Shrink', label: '翘曲/收缩', desc: '基材与胶层热湿膨胀不匹配、后固化或内应力释放' }
        ]},
        { type: 'table', title: '可靠性报告与对照', headers: ['项目', '时间点', '判定字段'], rows: [
          ['外观', '0 h、中间点、终点', '残胶、气泡、白化、黄变、裂纹、分层照片'],
          ['粘接', '初始与每个时间点', '剥离、初粘、剪切及破坏模式'],
          ['光学', '初始与终点', '透光率、雾度、YI、局部缺陷和厚度'],
          ['尺寸', '初始与终点', '长度/宽度/翘曲/收缩率、装配应力']
        ]},
        { type: 'tip', tipType: 'warning', content: '高温高湿加速可能改变主导失效机理；不能只用时间比例把 1000 h 外推为固定年限，必须用真实使用条件和失效模式验证。' }
      ]
    }),
    'rel-weather': reviewedTestDetail({
      sources: [
        { title: 'Operating Practice for Fluorescent UV-Exposure Apparatus', organization: 'ASTM International', documentId: 'ASTM G154', type: 'standard' },
        { title: 'Standard Practice for Operating Xenon Arc Light Apparatus', organization: 'ASTM International', documentId: 'ASTM G155', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['UV 固化胶', 'OCA', '透明保护膜', '耐候涂层'],
        substrates: ['PET', 'PC', '玻璃', '涂层复合件'],
        testMethods: ['QUV UVA-340', '氙灯耐候'],
        conditions: ['辐照度', '黑板温度', '冷凝/喷淋', '循环时间'],
        limitations: ['QUV 与氙灯光谱不同，不能用小时数直接互换；人工光源结果不等于自然暴晒寿命']
      },
      sections: [
        { type: 'text', content: '耐候性测试（QUV/氙灯）用于比较光、热、水和湿气共同作用下的黄变、雾度、裂纹、粉化、残胶及粘接衰减。应根据产品暴露场景选择光谱和循环，不能把所有 UV 设备归为同一种“加速倍数”。' },
        { type: 'standard-card', title: 'ASTM G154 (QUV) SOP 示例', items: [
          { label: '灯管', value: 'UVA-340 仅适合特定 UV 短波段模拟；记录灯管类型和老化状态' },
          { label: '辐照度', value: '0.89 W/m² @ 340nm 仅为一种设定，按标准版本校准并记录' },
          { label: '循环条件', value: '8h UV @60°C / 4h 冷凝 @50°C 为常见循环，不能代表所有户外场景' },
          { label: '测试时长', value: '500h / 1000h 仅为筛查时间；报告累计辐照量和循环数' }
        ]},
        { type: 'table', title: '耐候结果字段', headers: ['类别', '记录内容', '建议对照'], rows: [
          ['光学', '透光率、雾度、YI、色差', '未老化、遮光区和基材空白'],
          ['外观', '裂纹、粉化、起泡、分层、残胶', '不同位置照片和显微观察'],
          ['粘接', '剥离、初粘、剪切、失效模式', '老化前后同方法同速度'],
          ['条件', '辐照度、黑板温度、RH/冷凝、喷淋', '设备校准和灯管寿命记录']
        ]},
        { type: 'tip', tipType: 'warning', content: 'UV、热和水会同时影响材料；若目标是户外寿命，必须用自然暴露或经过相关性验证的加速程序建立模型。' }
      ]
    }),
    'rel-pct': reviewedTestDetail({
      sources: [
        { title: 'Accelerated Moisture Resistance - Unbiased HAST and PCT', organization: 'JEDEC', documentId: 'JESD22-A102', type: 'standard' }
      ],
      applicability: {
        adhesiveSystems: ['电子封装胶', 'OCA/光学胶', '耐水解 PU 胶'],
        substrates: ['玻璃/金属装配件', '电子封装件'],
        testMethods: ['PCT', 'HAST（如项目适用）'],
        conditions: ['温度/压力/RH', '装配状态', '电性能/光学性能前后对比'],
        limitations: ['PCT 可能引发非现场的极端水解/界面失效，不能直接等同普通湿热寿命']
      },
      sections: [
        { type: 'text', content: 'PCT（Pressure Cooker Test）在高温高压饱和蒸汽下快速暴露水解、吸水和界面失效。它适合作为耐水解/封装筛查，不应直接等同普通湿热寿命；取出后必须按规定恢复并复测。' },
        { type: 'standard-card', title: 'JEDEC JESD22-A102 参数示例', items: [
          { label: '温度/湿度', value: '121 °C / 100% RH；按方法确认实际饱和蒸汽状态' },
          { label: '压力', value: '约 2 atm（约 205 kPa）作为对应条件记录' },
          { label: '时长', value: '96 h 仅为典型筛查值；项目需定义恢复时间和终点' },
          { label: '装配', value: '记录样品是否封装、通电、边缘暴露和夹具限制' }
        ]},
        { type: 'analysis-block', title: '必须观察的失效', items: [
          { mode: 'Hydrolysis', label: '水解/降解', desc: '记录质量、透明度、模量、剥离和化学变化；必要时做 FTIR/凝胶分率' },
          { mode: 'Interface', label: '界面失效', desc: '记录分层位置、气泡、残胶和边缘进水，不把所有失效归因于胶体本体' },
          { mode: 'Recovery', label: '恢复性', desc: '取出后按规定恢复时间复测，区分可逆吸水和不可逆损伤' }
        ]},
        { type: 'tip', tipType: 'warning', content: 'PCT 是破坏性极强的测试，必须定义恢复、外观、光学、粘接和电性能判据。' }
      ]
    }),
    'rel-accelerated': reviewedTestDetail({
      sources: [
        { title: 'Standard Practice for Developing Accelerated Tests', organization: 'ASTM International', documentId: 'ASTM E1877', type: 'standard' },
        { title: 'Polymer Degradation and Stability', organization: 'Elsevier', type: 'reference' }
      ],
      applicability: {
        adhesiveSystems: ['丙烯酸胶', 'PU 胶', '硅胶', 'UV 固化胶'],
        testMethods: ['多温度老化', 'Arrhenius 筛查', '性能衰减曲线'],
        conditions: ['至少 3 个温度', '多个时间点', '失效判据'],
        limitations: ['Arrhenius 只适用于同一主导机制和热激活过程；相变、氧化扩散控制、后固化和界面失效会破坏外推']
      },
      sections: [
        { type: 'text', content: '加速老化的目标是用多个温度和时间点建立性能衰减趋势，而不是用单个高温点“换算寿命”。先定义响应（剥离、剪切、黄变、雾度、模量、残胶等）和失效阈值，再判断不同温度是否保持相同失效机理。' },
        { type: 'standard-card', title: '最小实验设计', items: [
          { label: '温度', value: '至少 3 个温度点，避开明显相变、玻璃化跃迁或配方后固化区' },
          { label: '时间', value: '每个温度设置 4 个以上时间点，包含初始基线和接近失效的区间' },
          { label: '样本量', value: '每个时间点保留平行样和牺牲样，避免反复取样改变暴露面积' },
          { label: '响应', value: '同时记录性能数值、外观、质量/厚度和破坏模式，不能只拟合一个指标' }
        ]},
        { type: 'table', title: '模型适用性审查', headers: ['检查', '可接受信号', '停止外推信号'], rows: [
          ['曲线形状', '不同温度衰减曲线可按同一机制比较', '温度越高出现新峰、新裂纹或新失效模式'],
          ['活化能', '不同时间窗拟合 Ea 变化小', 'Ea 随时间/温度显著变化'],
          ['失效模式', 'AF/CF/黄变/翘曲排序一致', '由胶体失效转为界面、氧化或基材失效'],
          ['外推范围', '仅覆盖验证温区和时间尺度', '跨相变、跨后固化或远超实测时间尺度']
        ]},
        { type: 'tip', tipType: 'warning', content: '加速老化模型应输出置信区间和适用边界；没有机理一致性证据时，优先报告比较性趋势，不给出确定寿命年限。' }
      ]
    })
  }
};
