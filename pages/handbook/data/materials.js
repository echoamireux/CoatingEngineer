/**
 * 材料科学数据 (Materials Science)
 * 包含：胶黏剂体系(原Adhesive)、基材科学、界面科学
 */
const rdFundamentalsData = require('./rd-fundamentals')
const { reviewedArticle } = rdFundamentalsData

const ADDITIVE_SOURCES = Object.freeze({
  pocius: Object.freeze({
    title: 'Adhesion and Adhesives Technology: An Introduction',
    organization: 'Hanser',
    edition: '3rd edition',
    year: 2012,
    type: 'book'
  }),
  oertel: Object.freeze({
    title: 'Polyurethane Handbook',
    organization: 'Hanser',
    edition: '2nd edition',
    year: 1993,
    type: 'book'
  }),
  petrie: Object.freeze({
    title: 'Handbook of Adhesives and Sealants',
    organization: 'McGraw-Hill',
    edition: '2nd edition',
    year: 2007,
    type: 'book'
  }),
  coatingsAdditives: Object.freeze({
    title: 'Additives for Coatings',
    organization: 'European Coatings',
    type: 'reference'
  }),
  astmD257: Object.freeze({
    title: 'DC Resistance or Conductance of Insulating Materials',
    organization: 'ASTM International',
    documentId: 'ASTM D257',
    type: 'standard'
  }),
  internalSafety: Object.freeze({
    organization: '企业 EHS/SDS 体系',
    type: 'internal-experience'
  })
})

const baseMaterialsData = {
  categories: [
    // --- 胶黏剂体系 (Migrated from adhesive.js) ---
    {
      id: 'acrylic',
      title: '丙烯酸酯压敏胶',
      icon: '🧪',
      items: [
        { id: 'acrylic-monomer', title: '单体体系', brief: '软单体/硬单体/功能单体' },
        { id: 'acrylic-tg', title: 'Tg调控理论', brief: 'Fox方程与配方设计' },
        { id: 'acrylic-crosslink', title: '交联体系', brief: '金属螯合/异氰酸酯/环氧' },
        { id: 'acrylic-type', title: '乳液vs溶剂型', brief: '溶剂/乳液 性能对比' }
      ]
    },
    {
      id: 'silicone',
      title: '有机硅压敏胶',
      icon: '🔬',
      items: [
        { id: 'silicone-resin', title: 'MQ树脂体系', brief: '胶/树脂比 (M/Q Ratio)' },
        { id: 'silicone-cure', title: '固化体系', brief: '加成/过氧化物/缩合' },
        { id: 'silicone-hightemp', title: '高温特性', brief: 'Si-O键能 / 耐温应用' }
      ]
    },
    {
      id: 'uv-curable',
      title: 'UV/光固化胶系',
      icon: '☀️',
      items: [
        { id: 'uv-prepolymer', title: '预聚物体系', brief: 'PUA/EA/聚酯丙烯酸酯' },
        { id: 'uv-initiator', title: '光引发剂', brief: '自由基/阳离子型' },
        { id: 'uv-cure', title: '固化工艺', brief: '能量剂量与深层固化' }
      ]
    },
    {
      id: 'hotmelt',
      title: '热熔压敏胶',
      icon: '🔥',
      items: [
        { id: 'hmpsa-polymer', title: '基础聚合物', brief: 'SIS/SBS/SEBS' },
        { id: 'hmpsa-tackifier', title: '增粘树脂', brief: '松香酯/萜烯/石油树脂' },
        { id: 'hmpsa-formula', title: '配方设计', brief: '配比与开放时间' }
      ]
    },
    {
      id: 'rubber',
      title: '橡胶型压敏胶',
      icon: '⚫',
      items: [
        { id: 'rubber-nr', title: '天然橡胶', brief: 'NR体系与塑炼' },
        { id: 'rubber-sr', title: '合成橡胶', brief: 'SBR/CR/NBR' }
      ]
    },

    // --- 新增章节 (New Chapters) ---
    {
      id: 'substrate',
      title: '基材科学',
      icon: '📄',
      items: [
        { id: 'sub-types', title: '常见基材', brief: 'PET/PI/COP特性对比' },
        { id: 'sub-treatment', title: '表面处理', brief: '电晕/底涂/化学刻蚀' },
        { id: 'sub-quality', title: '基材质量管控', brief: '厚度/收缩率/粗糙度' }
      ]
    },
    {
      id: 'interface',
      title: '界面与润湿',
      icon: '💧',
      items: [
        { id: 'surf-wetting', title: '接触角与润湿', brief: '杨氏方程与判据' },
        { id: 'surf-energy', title: '表面自由能与润湿张力', brief: '测试方法与适用边界' },
        { id: 'surf-hsp', title: '溶解度参数', brief: 'HSP相似相溶原理' }
      ]
    },
    {
      id: 'curing-antistatic-additives',
      title: '固化、抗静电与配方助剂',
      icon: '🧩',
      items: [
        { id: 'cure-crosslinkers', title: '固化剂与交联路线', brief: '反应基团/当量/胶系/副反应' },
        { id: 'cure-catalysts', title: '催化剂、抑制剂与适用期', brief: '速率/温湿度/后熟化/稳定性' },
        { id: 'antistatic-routes', title: '抗静电剂路线', brief: '迁移型/永久型/导电网络' },
        { id: 'additive-toolbox', title: '常用配方助剂工具箱', brief: '润湿/消泡/分散/偶联/稳定' },
        { id: 'additive-selection', title: '助剂选型与验证矩阵', brief: '性能折衷/加入顺序/验证闭环' }
      ]
    }
  ],
  details: {
    // --- Migrated Details (Adhesive) ---
    'acrylic-monomer': {
      sections: [
        { type: 'text', content: '丙烯酸酯压敏胶的单体选择是配方设计的基础，不同单体赋予胶不同的性能特征。' },
        { type: 'table', title: '软单体（主单体，占60-90%）', headers: ['单体', '简称', 'Tg(°C)', '特点'], rows: [
          ['丙烯酸丁酯', 'BA', '-54', '成本低，通用性好'],
          ['丙烯酸-2-乙基己酯', '2-EHA', '-70', '更柔软，耐水性好'],
          ['丙烯酸异辛酯', 'IOA', '-58', '低Tg，优异初粘']
        ]},
        { type: 'table', title: '硬单体（调节Tg，占5-30%）', headers: ['单体', '简称', 'Tg(°C)', '特点'], rows: [
          ['甲基丙烯酸甲酯', 'MMA', '+105', '提高内聚力'],
          ['苯乙烯', 'St', '+100', '提高硬度'],
          ['丙烯腈', 'AN', '+97', '耐油性']
        ]},
        { type: 'table', title: '功能单体（交联/极性，占1-10%）', headers: ['单体', '简称', '功能'], rows: [
          ['丙烯酸', 'AA', '提供-COOH，交联位点'],
          ['丙烯酸羟乙酯', 'HEA', '提供-OH，异氰酸酯交联'],
          ['甲基丙烯酸缩水甘油酯', 'GMA', '环氧交联']
        ]},
        { type: 'tip', tipType: 'info', content: 'OCA光学胶通常采用纯2-EHA或IOA体系，减少极性单体以提高光学透明度。' }
      ]
    },
    'acrylic-tg': {
      sections: [
        { type: 'text', content: 'Tg（玻璃化转变温度）是压敏胶配方设计的核心参数，直接影响胶的粘弹性窗口和使用性能。' },
        { type: 'formula', title: 'Fox方程', formula: '\\frac{1}{Tg} = \\sum \\frac{W_i}{Tg_i}', description: '用于预测共聚物的玻璃化转变温度', params: [
          { symbol: 'Tg', desc: '共聚物玻璃化转变温度 (K)' },
          { symbol: 'W_i', desc: '第i种单体的质量分数' },
          { symbol: 'Tg_i', desc: '第i种单体均聚物的Tg (K)' }
        ]},

        { type: 'table', title: '常用单体Tg参考值', headers: ['单体', '简称', 'Tg (°C)'], rows: [
          ['丙烯酸丁酯', 'BA', '-54'],
          ['丙烯酸-2-乙基己酯', '2-EHA', '-70'],
          ['甲基丙烯酸甲酯', 'MMA', '+105'],
          ['丙烯酸', 'AA', '+106'],
          ['丙烯酸羟乙酯', 'HEA', '-15']
        ]},
        { type: 'tip', tipType: 'info', content: '压敏胶的Tg通常设计在-30~-50°C范围，以获得良好的初粘力和常温粘弹性。' }
      ]
    },
    'acrylic-crosslink': {
      sections: [
        { type: 'text', content: '交联是提高压敏胶内聚力和耐温性能的关键手段，常见交联体系包括：' },
        { type: 'list', items: [
          '金属螯合交联：Al³⁺、Zn²⁺与-COOH形成配位键，用量0.1-0.5%',
          '异氰酸酯交联：HDI、IPDI与-OH反应，需要熟化时间',
          '环氧交联：与-COOH反应，常用于乳液型胶',
          'UV后交联：光引发剂+多官能单体，可控交联'
        ]},
        { type: 'tip', tipType: 'warning', content: '交联程度过高会导致初粘力下降，需在初粘与内聚力之间寻求平衡。' }
      ]
    },
    'acrylic-type': {
      sections: [
        { type: 'text', content: '丙烯酸酯胶按聚合方式分为溶剂型和乳液型两大类，各有优缺点。' },
        { type: 'table', title: '溶剂型 vs 乳液型对比', headers: ['特性', '溶剂型', '乳液型'], rows: [
          ['介质', '有机溶剂', '水'],
          ['固含量', '40-60%', '50-65%'],
          ['粘度', '可调范围大', '相对固定'],
          ['干燥', '较快', '依赖水分蒸发'],
          ['环保', 'VOC排放高', '环保友好'],
          ['耐水性', '较好', '略差'],
          ['成本', '溶剂回收成本', '相对较低']
        ]},
        { type: 'tip', tipType: 'info', content: '高端光学胶多采用溶剂型或UV固化型，乳液型在标签、胶带领域应用广泛。' }
      ]
    },
    'silicone-resin': {
      sections: [
        { type: 'text', content: '有机硅压敏胶由硅橡胶和MQ硅树脂共混组成，两者比例决定性能特征。' },
        { type: 'list', items: [
          '硅橡胶：提供柔软性和粘着力（PDMS主链）',
          'MQ树脂：提供内聚力和粘性（M单元(CH₃)₃SiO₀.₅ + Q单元SiO₂）',
          '典型配比：硅橡胶:MQ = 50:50 ~ 60:40'
        ]},
        { type: 'table', title: 'MQ树脂影响', headers: ['MQ含量', '初粘', '剥离力', '内聚力'], rows: [
          ['40%', '高', '中', '低'],
          ['50%', '中', '高', '中'],
          ['60%', '低', '中', '高']
        ]}
      ]
    },
    'silicone-cure': {
      sections: [
        { type: 'text', content: '有机硅压敏胶的固化体系决定其加工工艺和最终性能。' },
        { type: 'table', title: '三种固化体系对比', headers: ['固化类型', '机理', '特点', '应用'], rows: [
          ['加成固化', 'Pt催化Si-H加成', '快速、无副产物', '高端电子'],
          ['过氧化物', '自由基交联', '耐热性好', '高温胶带'],
          ['缩合固化', 'Si-OH缩合', '室温固化', '密封胶']
        ]},
        { type: 'tip', tipType: 'warning', content: '加成型硅胶对Pt毒化敏感，避免接触S、N、P等杂质。' }
      ]
    },
    'silicone-hightemp': {
      sections: [
        { type: 'text', content: '有机硅压敏胶的高温特性源于Si-O-Si主链的高键能和低活化能。' },
        { type: 'list', items: [
          'Si-O键能：452 kJ/mol（C-C为347 kJ/mol）',
          '连续使用温度：-60°C ~ +250°C',
          '短期耐温：可达300°C以上',
          '热失重起始温度：>300°C（TGA测试）'
        ]},
        { type: 'table', title: '高温应用举例', headers: ['应用', '使用温度', '要求'], rows: [
          ['烤漆遮蔽', '200°C/30min', '无残胶'],
          ['PCB高温标签', '260°C/10s', '回流焊'],
          ['散热界面', '150°C长期', '导热+绝缘']
        ]}
      ]
    },
    'uv-prepolymer': {
      sections: [
        { type: 'text', content: 'UV固化胶的预聚物决定了固化后的主体性能，常用类型包括：' },
        { type: 'table', title: '预聚物类型', headers: ['类型', '全称', '特点'], rows: [
          ['PUA', '聚氨酯丙烯酸酯', '柔韧、耐磨、附着力好'],
          ['EA', '环氧丙烯酸酯', '硬度高、耐化学'],
          ['PEA', '聚酯丙烯酸酯', '柔韧性好、光泽'],
          ['PETA', '季戊四醇三丙烯酸酯', '高交联、硬固化']
        ]},
        { type: 'tip', tipType: 'info', content: 'OCA光学胶多采用低官能度PUA，获得高柔韧和光学透明。' }
      ]
    },
    'uv-initiator': {
      sections: [
        { type: 'text', content: '光引发剂吸收UV光产生活性物种，引发聚合反应。' },
        { type: 'table', title: '光引发剂类型', headers: ['类型', '机理', '常用种类', '特点'], rows: [
          ['自由基Ⅰ型', 'α裂解', 'Irgacure 184/1173', '高效、通用'],
          ['自由基Ⅱ型', '夺氢', 'BP/ITX+胺', '表干好'],
          ['阳离子型', '光酸产生', '三芳基硫盐', '低收缩、耐水']
        ]},
        { type: 'formula', title: '引发剂用量', formula: 'C = 1\\% \\sim 5\\% \\text{ (相对于预聚物)}', description: '用量过多会导致黄变和固化不均' }
      ]
    },
    'uv-cure': {
      sections: [
        { type: 'text', content: 'UV固化工艺的关键是能量剂量和穿透深度的平衡。' },
        { type: 'formula', title: '能量剂量计算', formula: 'E = I × t', description: '固化能量 = 光强 × 曝光时间', params: [
          { symbol: 'E', desc: '能量剂量 (mJ/cm²)' },
          { symbol: 'I', desc: '光强 (mW/cm²)' },
          { symbol: 't', desc: '曝光时间 (s)' }
        ]},
        { type: 'table', title: '典型固化参数', headers: ['胶层厚度', '能量剂量', '光强'], rows: [
          ['<50μm', '200-500 mJ/cm²', '100-200 mW/cm²'],
          ['50-100μm', '500-1000 mJ/cm²', '200-500 mW/cm²'],
          ['>100μm', '>1000 mJ/cm²', '分步固化']
        ]},
        { type: 'tip', tipType: 'warning', content: '厚膜固化需注意氧阻聚和深层固化问题，可采用氮气保护或分层固化。' }
      ]
    },
    'hmpsa-polymer': {
      sections: [
        { type: 'text', content: '热熔压敏胶的基础聚合物是苯乙烯嵌段共聚物，赋予胶弹性和强度。' },
        { type: 'table', title: '常用弹性体', headers: ['类型', '结构', '特点'], rows: [
          ['SIS', '苯乙烯-异戊二烯-苯乙烯', '透明、初粘好、不耐老化'],
          ['SBS', '苯乙烯-丁二烯-苯乙烯', '成本低、耐老化略差'],
          ['SEBS', 'SBS氢化物', '耐老化、耐热、UV稳定']
        ]},
        { type: 'tip', tipType: 'info', content: 'SEBS热熔胶用于高端医疗和卫生用品，但价格是SIS的2-3倍。' }
      ]
    },
    'hmpsa-tackifier': {
      sections: [
        { type: 'text', content: '增粘树脂与弹性体相容，提高初粘力和润湿能力。' },
        { type: 'table', title: '增粘树脂类型', headers: ['类型', '来源', '特点', '相容性'], rows: [
          ['C5石油树脂', '石脑油C5馏分', '浅色、相容性好', 'SIS中间段'],
          ['C9石油树脂', 'C9芳烃', '粘性强、颜色深', 'SIS末端'],
          ['萜烯树脂', '松节油', '天然、FDA级', '通用'],
          ['松香酯', '松香酯化', '初粘好', '乳液型']
        ]}
      ]
    },
    'hmpsa-formula': {
      sections: [
        { type: 'text', content: '热熔胶配方设计需平衡粘性、内聚力和加工性。' },
        { type: 'table', title: '典型配方结构', headers: ['组分', '用量', '作用'], rows: [
          ['弹性体', '25-40%', '骨架、弹性'],
          ['增粘树脂', '40-55%', '粘性、润湿'],
          ['增塑剂/油', '0-20%', '降粘度、柔软'],
          ['抗氧剂', '0.5-1%', '热稳定性']
        ]},
        { type: 'formula', title: '开放时间', formula: 't ∝ η × Tsp', description: '开放时间与粘度和树脂软化点相关' },
        { type: 'tip', tipType: 'info', content: '增粘树脂软化点越高，开放时间越短，内聚力越好。' }
      ]
    },
    'rubber-nr': {
      sections: [
        { type: 'text', content: '天然橡胶(NR)是最早的压敏胶基体，具有优异的粘着性能。' },
        { type: 'list', items: [
          '来源：橡胶树乳胶，聚异戊二烯结构',
          '塑炼：降低分子量，提高流动性和粘性',
          '配合：增粘树脂 + 软化剂 + 抗氧剂',
          '应用：美纹纸胶带、医用胶带、工业胶带'
        ]},
        { type: 'tip', tipType: 'warning', content: 'NR含蛋白质，可能引起过敏；双键结构易老化黄变。' }
      ]
    },
    'rubber-sr': {
      sections: [
        { type: 'text', content: '合成橡胶可针对性设计，克服天然橡胶的某些缺陷。' },
        { type: 'table', title: '合成橡胶类型', headers: ['类型', '全称', '特点', '应用'], rows: [
          ['SBR', '丁苯橡胶', '成本低、通用', '普通胶带'],
          ['CR', '氯丁橡胶', '耐油、阻燃', '电工胶带'],
          ['NBR', '丁腈橡胶', '耐油性优', '密封胶带'],
          ['BR', '顺丁橡胶', '低温性好', '冷库胶带']
        ]}
      ]
    },

    // --- New Details (Substrate & Interface) ---
    'sub-types': {
      sections: [
        { type: 'text', content: '基材不仅是载体，更是产品性能（光学、机械）的重要组成部分。' },
        { type: 'table', title: '常用基材特性对比', headers: ['基材', '全称', '耐温', '特点/应用'], rows: [
          ['PET', '聚对苯二甲酸乙二醇酯', '120°C', '透明、强韧、通用性强'],
          ['PI', '聚酰亚胺', '260°C', '黄金薄膜，耐高温绝缘'],
          ['BOPP', '双向拉伸聚丙烯', '100°C', '成本低，封箱胶带'],
          ['COP/CPI', '环烯烃聚合物', '140°C', '低双折射，折叠屏专用'],
          ['铜箔/铝箔', '金属箔', '300°C+', '锂电池集流体']
        ]},
        { type: 'tip', tipType: 'info', content: 'PET薄膜通常经过双向拉伸(BO-PET)，在纵向(MD)和横向(TD)的物理性能可能存在差异。' }
      ]
    },
    'sub-treatment': {
      sections: [
        { type: 'text', content: '基材表面处理是解决附着力不足、涂布缺陷的第一道工序。' },
        { type: 'table', title: '表面处理方式', headers: ['方式', '原理', '优缺点'], rows: [
          ['电晕 (Corona)', '高压放电产生极性基团', '成本低、在线处理 / 有时效性'],
          ['底涂 (Primer)', '涂布一层化学亲和层', '附着力极佳 / 增加工序'],
          ['火焰处理', '高温火焰轻扫表面', '适合异形件 / 安全风险'],
          ['化学刻蚀', '酸/碱腐蚀微孔', '物理锚定 / 环保压力']
        ]},
        { type: 'tip', tipType: 'warning', content: '电晕处理后的达因值会随时间衰减，建议在涂布前在线处理。' }
      ]
    },
    'sub-quality': {
      sections: [
        { type: 'text', content: '基材来料质量直接决定涂布这一环节的良率上限。' },
        { type: 'list', items: [
          '厚度公差：直接叠加到最终总厚度公差中。',
          '热收缩率：干燥时高温可能导致基材收缩、起皱（MD方向尤甚）。',
          '表面粗糙度(Ra)：影响涂层的平整度和光泽。',
          '接头质量：接头过厚会打坏模头，接头强度不足会断带。'
        ]}
      ]
    },
    'surf-wetting': {
      sections: [
        { type: 'text', content: '润湿是涂布的第一步。接触角的物理范围为 0° ≤ θ ≤ 180°；θ = 0° 表示理想完全润湿极限，但形成稳定、均匀涂层还取决于流变、涂布速度与动态界面行为。' },
        { type: 'formula', title: '杨氏方程 (Young Equation)', formula: '\\gamma_{sv} = \\gamma_{sl} + \\gamma_{lv} \\cdot \\cos\\theta', description: '描述理想平整、刚性、化学均一、非反应表面上平衡接触角的气-液-固三相界面关系', params: [
          { symbol: '\\theta', desc: '接触角 (Contact Angle)' },
          { symbol: '\\gamma_{sv}', desc: '固-气表面自由能' },
          { symbol: '\\gamma_{lv}', desc: '液-气表面张力 (液体表面张力)' },
          { symbol: '\\gamma_{sl}', desc: '固-液界面张力' }
        ]},
        { type: 'table', title: '润湿判据', headers: ['接触角 θ', '润湿状态', '涂布提示'], rows: [
          ['θ = 0°', '理想完全润湿极限', '仍需验证动态成膜稳定性'],
          ['0° < θ < 90°', '具有润湿倾向', '结合涂布速度与流变验证'],
          ['θ = 90°', '临界状态', '小扰动可能改变铺展行为'],
          ['90° < θ ≤ 180°', '润湿倾向较差', '需排查界面与表面状态']
        ]},
        { type: 'tip', tipType: 'warning', content: '真实基材存在粗糙度、化学非均一和污染，应同时记录前进角、后退角及接触角滞后。动态涂布中的接触线行为不能只凭单次静态角判断。' }
      ]
    },
    'surf-energy': {
      sections: [
        { type: 'text', content: '液体表面张力与固体表面自由能的大小比较只能作为润湿初筛，不能单独推出铺展、缩孔或附着结论。' },
        { type: 'list', items: [
          '界面关系：Young 方程还包含固-液界面张力 γsl，不能用两个总量的简单大小关系替代',
          '分量匹配：接触角法通常需要选定探针液与计算模型，分解极性分量和色散分量后再比较',
          '表面状态：粗糙度、污染、电晕时效和迁移析出都会改变实测接触角与润湿结果',
          '工艺状态：静态测试需结合涂布速度、黏度和动态接触线稳定性进行验证'
        ]},
        { type: 'tip', tipType: 'info', content: '达因笔适合快速比较润湿张力等级；严格的表面自由能评估应记录测试液、温湿度、液滴时间、拟合模型和重复性。' }
      ]
    },
    'surf-hsp': {
      sections: [
        { type: 'text', content: '汉森溶解度参数 (HSP) 用色散分量 δd、极性分量 δp 和氢键分量 δh 描述材料间相互作用，可用于筛选溶剂、树脂或添加剂的实验候选。' },
        { type: 'formula', title: 'HSP 距离与相对能量差', formula: 'R_a^2 = 4(\\Delta\\delta_d)^2 + (\\Delta\\delta_p)^2 + (\\Delta\\delta_h)^2, RED = \\frac{R_a}{R_0}', description: 'R_0 是由好/坏溶剂实验拟合得到的作用球半径；RED < 1 表示候选点落在作用球内', params: [
          { symbol: '\\Delta\\delta_d', desc: '色散分量差值，常用单位 MPa^0.5' },
          { symbol: '\\Delta\\delta_p', desc: '极性分量差值，常用单位 MPa^0.5' },
          { symbol: '\\Delta\\delta_h', desc: '氢键分量差值，常用单位 MPa^0.5' },
          { symbol: 'R_a, R_0', desc: 'HSP 距离与作用球半径，常用单位 MPa^0.5' },
          { symbol: 'RED', desc: '相对能量差，RED 无量纲' }
        ]},
        { type: 'tip', tipType: 'warning', content: 'HSP 只给出溶解或相容候选，不保证实际可溶，也不保证固化后相容。温度、浓度、聚合物分子量、结晶、固化反应和混合动力学都可能使结果偏离作用球预测，必须通过配液、稳定性和最终性能实验确认。' }
      ]
    },
    'cure-crosslinkers': reviewedArticle({
      revision: 1,
      aliases: ['交联剂', '固化剂类型', 'crosslinker', 'curing agent'],
      keywords: ['异氰酸酯', '氮丙啶', '碳二亚胺', '环氧胺', '酸酐', '金属螯合', 'Si-H', '光引发剂', 'NCO/OH 当量'],
      sources: [ADDITIVE_SOURCES.pocius, ADDITIVE_SOURCES.oertel, ADDITIVE_SOURCES.petrie, ADDITIVE_SOURCES.internalSafety],
      applicability: {
        adhesiveSystems: ['丙烯酸胶', 'PU 胶', '环氧胶', '硅胶', 'UV 固化胶'],
        processes: ['1K/2K 配胶', '热固化/后熟化', 'UV/可见光固化'],
        testMethods: ['官能团/当量核算', '凝胶分率', 'DMA', '残余反应基团'],
        limitations: [
          '固化剂选择必须绑定树脂官能团、活性含量、溶剂/水性介质和实际固化窗口，不能按商品类别直接替换',
          '氮丙啶、异氰酸酯、胺、酸酐、金属催化物和光引发体系的操作与合规要求必须以供应商 SDS、法规和现场 EHS 为准'
        ]
      },
      relatedArticles: [
        { moduleId: 'testing', itemId: 'phys-gel', title: '凝胶分率', reason: '比较不溶网络与可溶组分，但不能直接等同有效交联密度' },
        { moduleId: 'testing', itemId: 'phys-dma', title: 'DMA 动态热机械', reason: '用橡胶平台、Tg 和损耗趋势验证网络变化' }
      ],
      sections: [
        { type: 'text', content: '固化剂/交联剂的第一选择条件是“树脂上有什么反应基团”，第二条件才是固化温度、速度和最终性能。研发记录必须以有效官能团当量为基础，注明固化剂活性含量、加入固体基准、NCO/OH 或其他当量口径、混合时间、适用期和后熟化条件。' },
        {
          type: 'table',
          title: '主要固化与交联路线',
          headers: ['胶系/反应基团', '常用路线', '工艺与优势', '主要副作用/限制'],
          rows: [
            ['丙烯酸 -OH', 'HDI/IPDI 等脂肪族聚异氰酸酯', '常温至中温反应，耐热/内聚可调', '水分消耗 NCO 并可能产生 CO2；适用期、残余 NCO、黄变和熟化需验证'],
            ['丙烯酸 -COOH', '多官能氮丙啶', '低温快速交联水性/羧基体系', '安全与职业暴露风险高；水解、适用期和残余小分子必须按 SDS/EHS 管理'],
            ['丙烯酸 -COOH', '聚碳二亚胺', '水性体系可获得一定潜伏性和耐水解改善', 'pH、储存水解、反应速度和副产结构会影响稳定性'],
            ['丙烯酸 -COOH', '多官能环氧或金属螯合', '环氧可热促进反应；金属配位可提高内聚', '催化/温度依赖明显；酸值、配位剂、湿度、颜色和可逆性需验证'],
            ['PU -OH/-NCO', '多元醇 + 多异氰酸酯（1K 封闭或 2K）', '通过软硬段和当量比调节韧性/强度', '水分产生脲/CO2，计量误差、混合死角、适用期、残余单体和后熟化是核心风险'],
            ['环氧', '胺/聚酰胺/酸酐/潜伏固化剂', '室温到高温均可设计，粘接与耐化学性强', '活泼氢/环氧当量、放热、玻璃化、脆性、湿气和后固化必须控制'],
            ['加成型硅胶', '乙烯基硅氧烷 + Si-H，Pt 催化', '无小分子副产物、透明和宽温性能好', 'S/N/P/某些胺/锡等可能抑制或毒化 Pt；Si-H/乙烯基比、抑制剂和温度决定适用期'],
            ['自由基 UV', '自由基光引发剂 + (甲基)丙烯酸酯', '快速、可在线固化', '氧阻聚、厚层/阴影区、收缩、残余单体/引发剂和黄变需验证'],
            ['阳离子 UV', '光酸 + 环氧/乙烯基醚', '低氧阻聚并可暗固化', '水/碱性杂质抑制、酸残留、金属腐蚀和厚层应力需评估']
          ]
        },
        {
          type: 'table',
          title: '当量与过程记录',
          headers: ['项目', '正确口径', '常见错误'],
          rows: [
            ['NCO/OH', '以有效 NCO 当量 / 有效 OH 当量计算，注明是否包含水/胺等全部活泼氢', '只按原料质量比或湿料质量计算'],
            ['环氧/活泼氢', '按环氧当量和胺氢/酸酐当量核算，区分催化型与计量型固化', '把胺值直接当添加百分比'],
            ['Si-H/乙烯基', '按有效 Si-H 与乙烯基摩尔当量核算，注明抑制剂和 Pt 水平', '只比较 A/B 体积比而忽略活性差异'],
            ['固体基准', '固化剂按有效活性、树脂固体和官能度记录', '把溶液总质量百分比当成跨牌号通用量'],
            ['固化证据', '凝胶/萃取、DMA、残余基团、剥离/剪切和可靠性联合判断', '只凭烘箱时间或表面不粘宣称完全固化']
          ]
        },
        { type: 'tip', tipType: 'warning', content: '固化更快或凝胶分率更高不自动等于性能更好。过度交联会降低润湿、初粘、应力松弛和可返修性；欠固化则可能造成残胶、迁移、气泡、黄变和蠕变。' }
      ]
    }),
    'cure-catalysts': reviewedArticle({
      revision: 1,
      aliases: ['固化催化剂', '抑制剂', '适用期', 'pot life', '后熟化'],
      keywords: ['有机锡', '铋催化剂', '叔胺', '咪唑', '铂催化', '抑制剂', '光引发', '熟化'],
      sources: [ADDITIVE_SOURCES.oertel, ADDITIVE_SOURCES.petrie, ADDITIVE_SOURCES.internalSafety],
      applicability: {
        adhesiveSystems: ['PU 胶', '环氧胶', '硅胶', 'UV 固化胶', '反应型丙烯酸胶'],
        processes: ['配胶/混合', '涂布后热固化', '熟化库存', '光固化'],
        testMethods: ['黏度-时间', '放热/DSC', '残余基团', '剥离/剪切随熟化时间'],
        limitations: ['催化剂会改变反应选择性、储存稳定性和副反应，不能只以“缩短固化时间”为选型目标']
      },
      relatedArticles: [
        { moduleId: 'testing', itemId: 'phys-dsc', title: 'DSC 差示扫描量热', reason: '观察残余反应焓和后固化趋势' },
        { moduleId: 'testing', itemId: 'psa-shear', title: '剪切保持力', reason: '验证熟化与内聚/蠕变变化' }
      ],
      sections: [
        { type: 'text', content: '催化剂、促进剂和抑制剂共同决定储存期、混合后适用期、烘箱反应程度和后熟化速度。研发必须把“配胶后可涂多久”和“涂布后何时达到目标性能”分开测量，并记录温度、湿度、剪切、容器尺寸和批量放热。' },
        {
          type: 'table',
          title: '催化/抑制路线与关注点',
          headers: ['体系', '催化/抑制方向', '需要控制', '典型风险'],
          rows: [
            ['PU', '有机锡、铋/锌羧酸盐、叔胺等', 'NCO/OH、水分、温度、金属/胺催化选择性', '适用期缩短、发泡、黄变、残余金属/气味与法规限制'],
            ['环氧', '叔胺、咪唑、潜伏促进剂、酸酐催化', '诱导期、峰值放热、厚层温升和后固化', '局部过热、脆化、储存失稳或残余胺影响光学/电性能'],
            ['加成型硅胶', 'Pt 催化 + 炔醇等抑制剂/络合控制', 'Pt 水平、抑制剂、Si-H/乙烯基、毒化物和温度', '常温失控、烘箱不固化、表面局部抑制或残余低分子'],
            ['自由基 UV', 'I/II 型光引发剂、胺协同剂、阻聚剂', '光谱匹配、吸收深度、氧气、温升和停留时间', '表面发黏、深层转化不足、黄变、气味和迁移'],
            ['阳离子 UV', '光酸、增感剂、碱性抑制物', '湿度、碱/胺污染、暗固化和酸残留', '阴影区反应漂移、腐蚀、后反应应力和储存稳定性']
          ]
        },
        {
          type: 'standard-card',
          title: '适用期与熟化验证',
          items: [
            { label: '适用期', value: '按黏度、可涂性、凝胶粒子、外观或性能阈值定义，不只看杯中是否流动' },
            { label: '温度敏感', value: '至少比较实验室温度与现场最高温；大批量混合需评估放热和容器散热' },
            { label: '水分', value: '记录原料含水、环境 RH、溶剂/填料干燥和开放时间；PU/硅胶/阳离子 UV 尤其敏感' },
            { label: '后熟化', value: '用 0/1/3/7 天等项目时间点跟踪剥离、剪切、DMA、凝胶和残余基团，建立出货窗口' },
            { label: '停止规则', value: '出现黏度突升、凝胶点、气泡、颜色/光学漂移或固化不均时停止涂布并隔离批次' }
          ]
        },
        { type: 'tip', tipType: 'warning', content: '“催化剂加得越多固化越充分”是错误的。过量催化会牺牲储存期/适用期、放大副反应或导致表面与厚层固化不一致；必须以完整过程窗口和最终可靠性确定。' }
      ]
    }),
    'antistatic-routes': reviewedArticle({
      revision: 1,
      aliases: ['抗静电剂类型', '永久抗静电', '导电涂层', 'ESD'],
      keywords: ['季铵盐', '离子液体', '聚合物抗静电剂', 'PEDOT:PSS', '碳纳米管', '石墨烯', '银纳米线', 'ITO', 'ATO', '表面电阻'],
      sources: [ADDITIVE_SOURCES.coatingsAdditives, ADDITIVE_SOURCES.astmD257, ADDITIVE_SOURCES.internalSafety],
      applicability: {
        adhesiveSystems: ['抗静电保护膜', '电子胶带', 'OCA/透明导电涂层', '导电胶'],
        processes: ['内添加', '表涂', '底涂/导电层', '层压复合'],
        testMethods: ['表面/体积电阻', '静电衰减', '雾度/透光率', '迁移/残胶'],
        limitations: ['抗静电性能高度依赖湿度、层构、接地和测试方法；路线优劣必须按最终产品电学、光学、粘接和可靠性共同判断']
      },
      relatedArticles: [
        { moduleId: 'testing', itemId: 'elec-resistance', title: '表面/体积电阻', reason: '确认环境、电极和方向对电阻结果的影响' },
        { moduleId: 'testing', itemId: 'elec-static', title: '静电衰减', reason: '用衰减曲线验证实际泄放速度和湿度依赖' },
        { moduleId: 'testing', itemId: 'opt-trans', title: '透光率 & 雾度', reason: '检查透明导电路线的光学代价' }
      ],
      sections: [
        { type: 'text', content: '抗静电设计的目标不是只把表面电阻降到某个数字，而是在目标湿度、摩擦、接地和老化条件下控制电荷产生与泄放，同时满足透明度、雾度、颜色、残胶、粘接、耐久和洁净要求。内添加、表涂和独立导电层的机理与风险不同。' },
        {
          type: 'table',
          title: '抗静电路线对比',
          headers: ['路线', '主要机理', '优势', '核心风险/折衷'],
          rows: [
            ['迁移型表面活性剂/季铵盐', '迁移至表面并借助吸湿形成离子导电层', '成本低、起效快、易内添加', '强湿度依赖、析出/发黏、污染、粘接下降和耐久衰减'],
            ['无机盐/离子液体', '离子迁移形成导电通路', '可在较低添加量下调电阻', '吸湿、离子污染、腐蚀、迁移、相容性和光学风险'],
            ['聚合物永久型抗静电剂', '连续亲水/离子相形成较稳定通路', '迁移相对低、耐久较好', '需要相容与相连续设计，可能提高雾度、模量或吸水'],
            ['PEDOT:PSS', '共轭聚合物电子/离子导电', '透明性和柔性较好、可表涂', '蓝色调、酸性/离子残留、耐湿、附着和配方 pH 相容性'],
            ['碳黑/CNT/石墨烯', '超过渗流阈值形成导电网络', '耐久、宽电阻范围、耐湿度变化', '颜色深、雾度/粗糙度、分散和黏度升高；渗流附近批次波动大'],
            ['银纳米线/金属网', '金属连续网络', '低电阻且可保持较高透过', '雾度、表面粗糙、氧化/硫化、电迁移、成本和界面粘接'],
            ['ITO/ATO 等氧化物', '半导体/导电颗粒或薄膜网络', '透明、耐热、成熟薄膜路线', '脆性、颗粒分散、烧结/沉积条件、折射率和成本；ATO 可能带颜色'],
            ['多层复合', '独立导电底涂/表层与胶层功能分离', '可分别优化粘接与电学', '层间附着、弯折裂纹、边缘接地和工序复杂度增加']
          ]
        },
        {
          type: 'table',
          title: '选型必须同时验证的维度',
          headers: ['维度', '最低验证', '常见失效'],
          rows: [
            ['电学', '表面/体积电阻、正反面/MD-CD、静电衰减、摩擦起电', '只测单一 RH 的单点电阻，现场衰减仍过慢'],
            ['环境', '低/中/高 RH、温度、湿热和时间漂移', '低湿失效、吸湿发黏或高湿离子迁移'],
            ['光学', '透过率、雾度、YI/色差和局部颗粒', '蓝色/灰色、雾度升高、银线纹理或颗粒散射'],
            ['粘接', '初始/老化后剥离、剪切、残胶和 AF/CF', '表活迁移、亲水相或导电颗粒削弱界面/内聚'],
            ['洁净/可靠性', '析出、离子、腐蚀、迁移、耐磨和弯折', '污染电极、腐蚀、导电网络断裂或表面磨耗']
          ]
        },
        { type: 'tip', tipType: 'warning', content: '不存在对所有保护膜或电子产品通用的表面电阻合格线。应以终端 ESD 等级、接地方式、湿度窗口、光学和残胶要求共同确定目标。' }
      ]
    }),
    'additive-toolbox': reviewedArticle({
      revision: 1,
      aliases: ['涂料助剂', '润湿流平剂', '消泡剂', '分散剂', '偶联剂', '稳定剂'],
      keywords: ['有机硅流平', '氟表面活性剂', '消泡剂', '分散剂', '硅烷偶联剂', '增粘树脂', '增塑剂', '抗氧剂', 'UV 吸收剂', 'HALS', '消光粉'],
      sources: [ADDITIVE_SOURCES.coatingsAdditives, ADDITIVE_SOURCES.pocius, ADDITIVE_SOURCES.internalSafety],
      applicability: {
        adhesiveSystems: ['丙烯酸胶', 'PU 胶', '硅胶', '热熔胶', 'UV 固化胶'],
        processes: ['配液', '分散', '过滤', '涂布/干燥/固化'],
        testMethods: ['相容性/储存', '表面张力/流平', '泡沫', '粘接/光学/可靠性'],
        limitations: ['助剂的有效量和加入顺序依赖主树脂、溶剂、固含、颜填料和剪切历史，不能把典型添加量当作跨体系配方']
      },
      relatedArticles: [
        { moduleId: 'testing', itemId: 'fluid-surface', title: '液体表面张力', reason: '验证润湿/流平助剂对动态界面的影响边界' },
        { moduleId: 'testing', itemId: 'phys-gel', title: '凝胶分率', reason: '识别可溶助剂和网络不溶物对凝胶结果的干扰' },
        { moduleId: 'testing', itemId: 'rel-env', title: '环境老化', reason: '检查迁移、黄变、残胶和性能衰减' }
      ],
      sections: [
        { type: 'text', content: '配方助剂通常用量不高，却能改变界面、泡沫、分散、固化、光学和迁移。选择时要区分“解决眼前缺陷”和“改变长期材料结构”；任何助剂都应同时验证主功能、相容性、加入顺序、过滤/涂布窗口以及老化后的粘接和析出。' },
        {
          type: 'table',
          title: '常用助剂功能与冲突',
          headers: ['助剂', '主要作用/机理', '常见冲突', '优先验证'],
          rows: [
            ['润湿/流平剂', '降低动态表面张力、调节表面张力梯度；常见硅/氟/聚醚路线', '过量导致缩孔、重涂/层间附着下降、迁移和残胶', '动态表面张力、缩孔/流平、剥离、重涂、老化迁移'],
            ['消泡/脱泡剂', '破泡、抑泡或促进微泡逸出；常为不相容油/硅/聚合物', '不相容过强会产生鱼眼、雾度、缩孔或界面弱点', '配液/循环泡沫、湿膜针孔、雾度、过滤和粘接'],
            ['分散剂', '通过锚定基团和空间/静电稳定分散颜填料', '锚定不足返粗，过量游离分散剂迁移、吸水或削弱界面', '粒径/细度、黏度、储存、离心/热老化、涂布条纹'],
            ['偶联剂/底涂促进剂', '硅烷、钛酸酯等连接无机表面与有机树脂', '水解缩合窗口窄、过量自聚、脆层、气味/水分敏感', '表面处理、开放时间、湿热剥离、AF/CF 和光学'],
            ['增粘树脂', '提高润湿和耗散，调节相容/玻璃化行为', '过量降低内聚/耐热，析出、黄变、气味或相分离', 'DMA/Tg、剥离/初粘/剪切、雾度、热老化'],
            ['增塑剂/软化油', '降低模量和加工黏度，提高低温服帖', '迁移、渗油、污染、残胶、耐热/持粘下降', '萃取/挥发、DMA、低温贴合、高温剪切和迁移接触'],
            ['抗氧剂', '主抗氧剂捕获自由基，辅抗氧剂分解过氧化物', '颜色、气味、迁移、UV 固化干扰或金属离子相互作用', '烘箱停留、OIT/TGA、黄度、凝胶/转化和长期粘接'],
            ['UV 吸收剂/HALS', '吸收 UV 或捕获光氧化自由基', '与光引发剂竞争光谱、降低深层固化、颜色和迁移', '光谱、固化深度、转化率、耐候、黄度和析出'],
            ['填料/消光粉', '补强、导热/导电、触变、消光或成本调节', '黏度/过滤压升、沉降、磨损模头、雾度和界面应力', '粒径/分散、流变、过滤、涂布缺陷、光学和力学']
          ]
        },
        {
          type: 'standard-card',
          title: '建议加入顺序（需按体系验证）',
          items: [
            { label: '分散阶段', value: '先加入溶剂/树脂载体和分散剂，再逐步加入颜填料；以粒径、黏度和温升决定分散终点' },
            { label: '主体混合', value: '加入剩余树脂、增粘/增塑和大宗组分，确认溶解与相容后再稀释到目标固含/黏度' },
            { label: '界面助剂', value: '润湿、流平和消泡剂通常在中后段小试加入，避免高剪切破坏或提前耗尽；记录剪切历史' },
            { label: '反应组分', value: '催化剂、固化剂、光引发剂或水分敏感组分按适用期要求后加，过滤兼容性和混合死角必须验证' },
            { label: '放行', value: '完成静置脱泡、过滤、黏度/固含、粒径/细度、外观和适用期检查，再进入涂布' }
          ]
        },
        { type: 'tip', tipType: 'warning', content: '先明确缺陷根因再选助剂。用流平剂掩盖污染、用消泡剂掩盖泵吸气或用分散剂掩盖错误粒径，只会把问题转移到附着、光学、迁移或可靠性。' }
      ]
    }),
    'additive-selection': reviewedArticle({
      revision: 1,
      aliases: ['助剂选型矩阵', '配方验证', '添加剂筛选'],
      keywords: ['DOE', '相容性', '加入顺序', '迁移', '析出', '光学折衷', '粘接折衷', '量产验证'],
      sources: [ADDITIVE_SOURCES.coatingsAdditives, ADDITIVE_SOURCES.pocius, ADDITIVE_SOURCES.internalSafety],
      applicability: {
        adhesiveSystems: ['全部涂布胶黏剂/功能涂层体系'],
        processes: ['配方筛选', '小试/中试', '量产变更'],
        testMethods: ['相容性', '工艺窗口', '性能/可靠性矩阵'],
        limitations: ['矩阵用于建立验证顺序，不替代具体牌号 TDS/SDS、法规和实际设备中试']
      },
      relatedArticles: [
        { moduleId: 'testing', itemId: 'psa-peel', title: '剥离强度', reason: '验证助剂对界面与破坏模式的影响' },
        { moduleId: 'testing', itemId: 'opt-trans', title: '透光率 & 雾度', reason: '验证透明体系的雾度、颜色和颗粒风险' },
        { moduleId: 'testing', itemId: 'rel-accelerated', title: '加速老化与性能衰减', reason: '验证迁移、黄变和长期性能趋势' }
      ],
      sections: [
        { type: 'text', content: '助剂选型应从目标和副作用同时出发：先定义必须改善的指标，再列出不可牺牲的光学、粘接、洁净、耐久和工艺边界。小试只证明候选可行，中试负责验证剪切、过滤、泵送、停机和烘箱/固化窗口，量产还需变更控制。' },
        {
          type: 'table',
          title: '目标-风险-验证矩阵',
          headers: ['目标', '优先候选', '不可忽略的反向风险', '验证组合'],
          rows: [
            ['改善润湿/缩孔', '硅/氟/聚醚润湿流平剂、底涂', '层间附着、残胶、迁移、动态接触线失稳', '表面张力 + 实涂缺陷 + 剥离/重涂 + 老化'],
            ['降低泡沫/针孔', '消泡剂、脱泡剂、工艺真空/背压优化', '鱼眼、雾度、界面弱点和过滤污染', '循环泡沫 + 湿膜/干膜外观 + 光学 + 粘接'],
            ['提高初粘/剥离', '增粘树脂、增塑、软单体/结构调整', '剪切/耐热下降、迁移、黄变、相分离', 'DMA + 初粘/剥离/剪切 + TTS/老化'],
            ['提高持粘/耐热', '交联剂、补强填料、硬段/高软化点树脂', '润湿/初粘下降、脆化、应力和可返修性下降', '适用期 + DMA/凝胶 + 剥离/剪切 + 热循环'],
            ['实现抗静电', '迁移型/永久型/导电网络/多层导电层', '湿度依赖、雾度/颜色、腐蚀、粘接和耐磨', '电阻 + 衰减 + 光学 + 迁移/残胶 + 可靠性'],
            ['提高耐候/抗黄变', '抗氧剂、UV 吸收剂、HALS、稳定树脂', '光固化竞争、析出、颜色和粘接变化', '光谱/转化 + YI/雾度 + 耐候 + 剥离/剪切']
          ]
        },
        {
          type: 'list',
          title: '筛选与放大顺序',
          items: [
            '建立空白配方、商业基准和至少两个不同机理候选，不用单一添加量下结论。',
            '先做相容/储存、黏度/粒径、泡沫和小面积实涂，淘汰析出、分层、凝胶粒子和明显光学缺陷。',
            '用主效应筛选或 DOE 同时观察目标指标和反向指标；记录加入顺序、剪切、温度、时间和批量。',
            '中试验证过滤压差、泵送循环、模头停留、烘箱/UV、卷绕熟化和停机再启动。',
            '最终冻结原料规格、活性含量、允许批差、过程窗口和老化复验；任何供应商/牌号变更都需重新检查关键风险。'
          ]
        },
        { type: 'tip', tipType: 'warning', content: '“解决一个问题且初始数据变好”不是配方定型。至少同时检查目标功能、加工稳定、光学/外观、粘接破坏模式、迁移/洁净和可靠性后保留率。' }
      ]
    })
  }
}

module.exports = {
  categories: baseMaterialsData.categories.concat(rdFundamentalsData.categories),
  details: Object.assign({}, baseMaterialsData.details, rdFundamentalsData.details)
}
