const DEFAULT_REVIEWED_AT = '2026-08-05'

const SOURCE_LIBRARY = Object.freeze({
  iupacGoldBook: Object.freeze({
    title: 'Compendium of Chemical Terminology (the Gold Book)',
    organization: 'IUPAC',
    type: 'reference'
  }),
  sperlingPolymerScience: Object.freeze({
    title: 'Introduction to Physical Polymer Science',
    organization: 'Wiley',
    edition: '4th edition',
    year: 2006,
    type: 'book'
  }),
  rubinsteinColby: Object.freeze({
    title: 'Polymer Physics',
    organization: 'Oxford University Press',
    year: 2003,
    type: 'book'
  }),
  ferryViscoelasticity: Object.freeze({
    title: 'Viscoelastic Properties of Polymers',
    organization: 'Wiley',
    edition: '3rd edition',
    year: 1980,
    type: 'book'
  }),
  macoskoRheology: Object.freeze({
    title: 'Rheology: Principles, Measurements, and Applications',
    organization: 'Wiley-VCH',
    year: 1994,
    type: 'book'
  }),
  kinlochAdhesion: Object.freeze({
    title: 'Adhesion and Adhesives: Science and Technology',
    organization: 'Chapman and Hall',
    year: 1987,
    type: 'book'
  }),
  pociusAdhesion: Object.freeze({
    title: 'Adhesion and Adhesives Technology: An Introduction',
    organization: 'Hanser',
    edition: '3rd edition',
    year: 2012,
    type: 'book'
  }),
  petrieHandbook: Object.freeze({
    title: 'Handbook of Adhesives and Sealants',
    organization: 'McGraw-Hill',
    edition: '2nd edition',
    year: 2007,
    type: 'book'
  }),
  odianPolymerization: Object.freeze({
    title: 'Principles of Polymerization',
    organization: 'Wiley-Interscience',
    edition: '4th edition',
    year: 2004,
    type: 'book'
  }),
  oertelPolyurethane: Object.freeze({
    title: 'Polyurethane Handbook',
    organization: 'Hanser',
    edition: '2nd edition',
    year: 1993,
    type: 'book'
  }),
  randallLeePolyurethanes: Object.freeze({
    title: 'The Polyurethanes Book',
    organization: 'Wiley',
    year: 2002,
    type: 'book'
  }),
  nollSilicones: Object.freeze({
    title: 'Chemistry and Technology of Silicones',
    organization: 'Academic Press',
    year: 1968,
    type: 'book'
  }),
  skeistHandbook: Object.freeze({
    title: 'Handbook of Adhesives',
    organization: 'Van Nostrand Reinhold',
    edition: '3rd edition',
    year: 1990,
    type: 'book'
  }),
  schwalmUvCoatings: Object.freeze({
    title: 'UV Coatings: Basics, Recent Developments and New Applications',
    organization: 'Elsevier',
    year: 2007,
    type: 'book'
  }),
  fouassierPhotocuring: Object.freeze({
    title: 'Photoinitiation, Photopolymerization, and Photocuring',
    organization: 'Hanser',
    year: 1995,
    type: 'book'
  }),
  astmD1003: Object.freeze({
    title: 'Haze and Luminous Transmittance of Transparent Plastics',
    organization: 'ASTM International',
    documentId: 'ASTM D1003',
    type: 'standard'
  }),
  iso10365: Object.freeze({
    title: 'Adhesives - Designation of main failure patterns',
    organization: 'ISO',
    documentId: 'ISO 10365',
    type: 'standard'
  }),
  astmD7334: Object.freeze({
    title: 'Surface Wettability of Coatings, Substrates and Pigments by Advancing Contact Angle Measurement',
    organization: 'ASTM International',
    documentId: 'ASTM D7334',
    type: 'standard'
  }),
  astmD2093: Object.freeze({
    title: 'Preparation of Surfaces of Plastics Prior to Adhesive Bonding',
    organization: 'ASTM International',
    documentId: 'ASTM D2093',
    type: 'standard'
  }),
  astmD3330: Object.freeze({
    title: 'Peel Adhesion of Pressure-Sensitive Tape',
    organization: 'ASTM International',
    documentId: 'ASTM D3330/D3330M',
    type: 'standard'
  }),
  barnesRheology: Object.freeze({
    title: 'A Handbook of Elementary Rheology',
    organization: 'University of Wales Institute of Non-Newtonian Fluid Mechanics',
    year: 2000,
    type: 'book'
  }),
  larsonComplexFluids: Object.freeze({
    title: 'The Structure and Rheology of Complex Fluids',
    organization: 'Oxford University Press',
    year: 1999,
    type: 'book'
  }),
  mewisWagner: Object.freeze({
    title: 'Colloidal Suspension Rheology',
    organization: 'Cambridge University Press',
    year: 2012,
    type: 'book'
  }),
  iso3219: Object.freeze({
    title: 'Rheology - General principles and guidelines for rotational and oscillatory rheometry',
    organization: 'ISO',
    documentId: 'ISO 3219 series',
    type: 'standard'
  }),
  liquidFilmCoating: Object.freeze({
    title: 'Liquid Film Coating: Scientific Principles and Their Technological Implications',
    organization: 'Springer',
    year: 1997,
    type: 'book'
  }),
  satasPsa: Object.freeze({
    title: 'Handbook of Pressure Sensitive Adhesive Technology',
    organization: 'Satas & Associates',
    edition: '3rd edition',
    year: 1999,
    type: 'book'
  }),
  iso6721: Object.freeze({
    title: 'Plastics - Determination of dynamic mechanical properties',
    organization: 'ISO',
    documentId: 'ISO 6721 series',
    type: 'standard'
  }),
  iso16014: Object.freeze({
    title: 'Plastics - Determination of average molecular mass and molecular mass distribution of polymers using size-exclusion chromatography',
    organization: 'ISO',
    documentId: 'ISO 16014 series',
    type: 'standard'
  }),
  astmD3418: Object.freeze({
    title: 'Transition Temperatures and Enthalpies of Fusion and Crystallization of Polymers by Differential Scanning Calorimetry',
    organization: 'ASTM International',
    documentId: 'ASTM D3418',
    type: 'standard'
  }),
  floryPolymerChemistry: Object.freeze({
    title: 'Principles of Polymer Chemistry',
    organization: 'Cornell University Press',
    year: 1953,
    type: 'book'
  }),
  hansenSolubility: Object.freeze({
    title: 'Hansen Solubility Parameters: A User\'s Handbook',
    organization: 'CRC Press',
    edition: '2nd edition',
    year: 2007,
    type: 'book'
  })
})

/**
 * Add shared review metadata without inventing article-specific conclusions.
 * Sources, applicability, limitations, and sections remain explicit inputs.
 * @param {object} input - Article fields owned by the content author.
 * @returns {object} Reviewed inline handbook article.
 */
function reviewedArticle(input = {}) {
  return {
    ...input,
    revision: input.revision === undefined ? 1 : input.revision,
    reviewStatus: 'reviewed',
    reviewedAt: input.reviewedAt || DEFAULT_REVIEWED_AT
  }
}

const categories = [
  {
    id: 'polymer-structure',
    title: '高分子结构与热力学',
    icon: '🧬',
    items: [
      reviewedArticle({
        id: 'polymer-molecular-weight',
        title: '分子量与分布',
        brief: 'Mn/Mw/Mz/Đ 与 SEC/GPC 数据解读',
        aliases: ['分子量分布', 'GPC', 'SEC', '多分散性'],
        keywords: ['Mn', 'Mw', 'Mz', 'Đ', '分散系数', '相对标定', '支化'],
        sources: [
          SOURCE_LIBRARY.iupacGoldBook,
          SOURCE_LIBRARY.iso16014,
          SOURCE_LIBRARY.rubinsteinColby
        ],
        applicability: {
          adhesiveSystems: ['丙烯酸酯胶', 'PU 胶', '热熔压敏胶'],
          testMethods: ['SEC/GPC', '光散射与黏度检测'],
          limitations: [
            'SEC/GPC 分子量取决于溶解和分离条件；相对标定结果不等于绝对分子量',
            '交联或强聚集样品的不溶部分不能由常规 SEC 完整表征'
          ]
        },
        relatedArticles: [{
          moduleId: 'testing',
          itemId: 'phys-dma',
          title: 'DMA 动态热机械',
          reason: '查看分子量与黏弹响应的测试入口'
        }],
        sections: [
          {
            type: 'text',
            content: '合成高分子通常是不同链长的分布，不能用一个“分子量”完整描述。Mn 对低分子量链数量更敏感，Mw 对高分子量组分加权更强，Mz 对高分子量尾部最敏感；Đ = Mw/Mn 反映分布宽度。'
          },
          {
            type: 'table',
            title: '常用分子量统计量',
            headers: ['统计量', '定义', '敏感性与工程含义'],
            rows: [
              ['Mn', 'ΣNiMi / ΣNi', '低分子链数量影响明显；与链端基团浓度相关'],
              ['Mw', 'ΣNiMi² / ΣNiMi', '更强调高分子组分；常与强度、缠结和黏度相关'],
              ['Mz', 'ΣNiMi³ / ΣNiMi²', '对高分子量尾部和少量超高分子链尤为敏感'],
              ['Đ', 'Mw / Mn', '表示分布宽度；不提供双峰、肩峰等分布形状信息']
            ]
          },
          {
            type: 'text',
            title: 'SEC/GPC 结果的真实含义',
            content: 'SEC/GPC 按流体力学体积分离分子链。常规单标准曲线结果多为相对标定：只有当标准物与样品的构象、支化和溶剂化行为近似时，分子量换算才更可比。联用多角光散射、示差折光或黏度检测器可增加绝对质量或构象信息，但仍需正确的 dn/dc 和样品回收率。'
          },
          {
            type: 'list',
            title: '数据审查顺序',
            items: [
              '先确认样品溶解是否完全，是否存在凝胶、微凝胶、聚集或过滤损失。',
              '记录色谱柱型号与排阻范围、溶剂、温度、流速、进样浓度和检测器。',
              '审查分布曲线、肩峰和异常尾部，不要只看 Mn、Mw 或单一均值。',
              '支化会改变同分子量下的流体力学体积，可造成表观分子量偏差。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '配方或工艺判断应结合完整分布、回收率、支化/凝胶信息和实际黏弹性，不能用一个分子量均值代替体系表征。'
          }
        ]
      }),
      reviewedArticle({
        id: 'polymer-tg-transitions',
        title: 'Tg、结晶与热转变',
        brief: '玻璃化转变、Fox 初估与测试判据',
        aliases: ['玻璃化转变', 'Fox 方程', '热转变'],
        keywords: ['Tg', '自由体积', 'DSC midpoint', 'DSC onset', '熔融', '结晶'],
        sources: [
          SOURCE_LIBRARY.sperlingPolymerScience,
          SOURCE_LIBRARY.astmD3418,
          SOURCE_LIBRARY.iso6721
        ],
        applicability: {
          adhesiveSystems: ['丙烯酸酯胶', 'PU 胶', 'UV 胶', '热熔胶'],
          testMethods: ['DSC', 'DMA'],
          limitations: [
            'Tg 是方法、频率/速率和热历史相关的转变区间，不是唯一无条件常数',
            'Fox 方程仅适合相容随机共聚或混合体系的配方初估'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'acrylic-tg',
            title: 'Tg调控理论',
            reason: '查看丙烯酸酯配方中的 Fox 方程入口'
          },
          {
            moduleId: 'testing',
            itemId: 'phys-dma',
            title: 'DMA 动态热机械',
            reason: '查看 DMA 测试模式与 Tg 判据'
          }
        ],
        sections: [
          {
            type: 'text',
            content: 'Tg 是无定形区域从玻璃态向高弹态过渡的协同链段松弛区间；熔融是晶区有序结构的破坏，结晶则是链段排列形成有序区。半结晶高分子可同时出现 Tg、结晶/冷结晶和熔融信号，三者不能混为一个“软化点”。'
          },
          {
            type: 'table',
            title: '常见 Tg 判据不可直接等同',
            headers: ['方法/判据', '观察量', '比较要求'],
            rows: [
              ['DSC onset', '基线开始偏离的交点判据', '需报告升温速率、热历史和取值规则'],
              ['DSC midpoint', '热容阶跃中点', '与 onset 本就可能有系统差异'],
              ['DMA E″/G″ 峰', '能量耗散峰', '取决于拉伸/弯曲/剪切模式和频率'],
              ['DMA tanδ 峰', '损耗与储能模量之比的峰值', '常与 E″/G″ 峰及 DSC 结果不同']
            ]
          },
          {
            type: 'formula',
            title: 'Fox 方程（初估）',
            formula: '\\frac{1}{T_g} = \\sum_i \\frac{w_i}{T_{g,i}}',
            description: 'w_i 是各组分质量分数，Tg 和 Tg,i 必须使用绝对温度 K；质量分数之和为 1'
          },
          {
            type: 'text',
            title: 'Fox 初估的成立边界',
            content: 'Fox 方程常用于相容随机共聚物或相容混合物的一阶初估。显著特定相互作用、组成漂移、分子量过低、塑化、结晶、支化/交联或相分离都会使实测 Tg 偏离初估。'
          },
          {
            type: 'tip',
            tipType: 'info',
            content: '自由体积可作为理解链段运动和 Tg 的解释框架，但它不是一个由常规 DSC 或 DMA 直接读出的单一测量值。'
          }
        ]
      }),
      reviewedArticle({
        id: 'polymer-architecture-network',
        title: '分子架构、网络与交联表征',
        brief: '线型/支化/交联、凝胶、溶胀与有效交联密度',
        aliases: ['高分子架构', '交联网络', '网链密度'],
        keywords: ['线型', '支化', '交联', '凝胶分率', '溶胀', '有效交联密度', 'nu_e'],
        sources: [
          SOURCE_LIBRARY.rubinsteinColby,
          SOURCE_LIBRARY.sperlingPolymerScience,
          SOURCE_LIBRARY.ferryViscoelasticity
        ],
        applicability: {
          adhesiveSystems: ['丙烯酸酯胶', 'PU 胶', '硅胶', 'UV 胶'],
          testMethods: ['凝胶分率', '平衡溶胀', 'DMA/流变'],
          limitations: [
            '理想橡胶弹性关系只能给出有效网链密度近似，填料、缠结、悬挂链和网络缺陷会带来偏差',
            '凝胶分率与溶胀结果强依赖溶剂、温度、时间、干燥和填料校正'
          ]
        },
        relatedArticles: [{
          moduleId: 'testing',
          itemId: 'phys-gel',
          title: '凝胶分率',
          reason: '查看指定萃取条件下的测试入口'
        }],
        sections: [
          {
            type: 'table',
            title: '架构对链运动的影响',
            headers: ['架构', '结构特征', '常见影响'],
            rows: [
              ['线型', '主链无永久网络连接', '可溶/可熔性较好，高分子量时缠结提供短时内聚'],
              ['支化', '主链带有长短支链', '改变流体力学体积、缠结、结晶和伸长流动响应'],
              ['交联', '链之间存在共价或持久物理连接', '共价网络在适当溶剂中通常不溶；物理交联可随温度、溶剂和时间发生可逆解离']
            ]
          },
          {
            type: 'text',
            title: '三种“交联表征”不是同一个量',
            content: '凝胶分率是指定萃取条件下的不溶物质量分率；平衡溶胀反映网络抵抗溶剂混合的程度，需结合聚合物-溶剂相互作用模型；有效交联密度则是对承担弹性的有效网链数密度的近似。凝胶分率不等于有效交联密度，高凝胶分率也不保证网络均匀或有效。'
          },
          {
            type: 'formula',
            title: '剪切平台模量近似',
            formula: '\\nu_e \\approx \\frac{G}{RT}',
            description: '适用于近似不可压缩、各向同性、低损耗的橡胶网络；G 是平衡/橡胶平台剪切模量（Pa），R = 8.314 J/(mol·K)，T 为测量模量时的绝对温度（K），νe 单位为 mol/m³'
          },
          {
            type: 'formula',
            title: '拉伸模量换算近似',
            formula: 'E \\approx 3G, \\nu_e \\approx \\frac{E}{3RT}',
            description: '只有近似不可压缩、各向同性的小变形橡胶网络，才可将拉伸平衡模量 E（Pa）用于 E ≈ 3G 和 νe ≈ E/(3RT)；不得将剪切 G 或 G′再除以 3'
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '以 DMA 橡胶平台 G′近似 G 时，必须先确认 LVR、橡胶平台、低损耗且响应接近平衡，并评估填料、缠结、悬挂链及非理想网络的贡献。'
          }
        ]
      }),
      reviewedArticle({
        id: 'polymer-compatibility-phase',
        title: '相容性、HSP 与相分离',
        brief: 'HSP Ra/RED、Flory-Huggins χ 与条件性初筛',
        aliases: ['聚合物相容性', '汉森溶解度参数', 'Flory-Huggins'],
        keywords: ['HSP', 'Ra', 'RED', 'χ', '相分离', '特定作用', '固化反应'],
        sources: [
          SOURCE_LIBRARY.hansenSolubility,
          SOURCE_LIBRARY.floryPolymerChemistry,
          SOURCE_LIBRARY.iupacGoldBook
        ],
        applicability: {
          adhesiveSystems: ['丙烯酸酯胶', 'PU 胶', '热熔胶', 'UV 胶'],
          processes: ['溶剂选型', '树脂/增粘剂相容性初筛', '固化前后相态风险评估'],
          limitations: [
            'HSP Ra/RED 依赖参数来源、温度和实验拟合的作用球半径，只能作为初筛',
            'Flory-Huggins χ 为条件相关参数，不能忽略分子量、浓度、温度、特定作用和固化反应'
          ]
        },
        relatedArticles: [{
          moduleId: 'materials',
          itemId: 'surf-hsp',
          title: '溶解度参数',
          reason: '查看现有 HSP 距离公式与快速入口'
        }],
        sections: [
          {
            type: 'text',
            content: '“相容”必须指明温度、组成、分子量、时间和固化状态。外观透明只说明当前尺度下未见强散射结构，不能单独证明热力学单相、长期稳定或固化后仍相容。'
          },
          {
            type: 'formula',
            title: 'HSP 距离与 RED',
            formula: 'R_a^2 = 4(\\Delta\\delta_d)^2 + (\\Delta\\delta_p)^2 + (\\Delta\\delta_h)^2, RED = \\frac{R_a}{R_0}',
            description: 'δd、δp、δh 是色散、极性和氢键 HSP 分量，常用单位为 MPa^0.5；Ra 与实验良/不良溶剂拟合的作用球半径 R0 使用相同单位，RED = Ra/R0 无量纲。RED 较低通常表示更有希望，但不是相容保证'
          },
          {
            type: 'formula',
            title: 'Flory-Huggins 混合自由能',
            formula: '\\frac{\\Delta g_{mix}}{RT} = \\frac{\\phi_1}{N_1}\\ln\\phi_1 + \\frac{\\phi_2}{N_2}\\ln\\phi_2 + χ\\phi_1\\phi_2',
            description: 'Δgmix 表示每摩尔参考格点/参考链段的混合 Gibbs 自由能，因此左右均为无量纲密度；φi 是体积分数（φ1 + φ2 = 1），Ni 是每分子占据的参考格点数，χ 是与参考体积、温度和组成相关的无量纲有效相互作用参数。高分子量使组合熵项减小，小的相互作用差异也可导致相分离'
          },
          {
            type: 'table',
            title: '从初筛到证据',
            headers: ['层级', '工具', '能回答的问题'],
            rows: [
              ['参数初筛', 'HSP Ra/RED、文献 χ', '候选溶剂、树脂或增粘剂是否值得进一步实验'],
              ['当前相态', '浊度/显微、DSC/DMA 多转变、散射', '样品在当前温度和组成下是否存在多相证据'],
              ['工艺与寿命', '温度/浓度扫描、固化和老化试验', '特定作用、溶剂挥发、固化反应或迁移是否改变相态']
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '温度、分子量、浓度、氢键/离子等特定作用、溶剂挥发和固化反应都可改变相态。HSP 和 χ 是条件性初筛工具，不是成品相容性合格线。'
          }
        ]
      })
    ]
  },
  {
    id: 'polymer-viscoelasticity',
    title: '黏弹性与力学',
    icon: '📈',
    items: [
      reviewedArticle({
        id: 'viscoelastic-modulus',
        title: '模量、测试模式与尺度',
        brief: '静态/动态、拉伸/弯曲/剪切模量的正确比较',
        aliases: ['Young 模量', '剪切模量', '储能模量', '损耗模量'],
        keywords: ['E', 'G', 'E′', 'E″', 'G′', 'G″', 'Pa', '模量模式'],
        sources: [
          SOURCE_LIBRARY.iso6721,
          SOURCE_LIBRARY.ferryViscoelasticity,
          SOURCE_LIBRARY.sperlingPolymerScience
        ],
        applicability: {
          adhesiveSystems: ['压敏胶', 'PU 胶', 'UV 胶', '硅胶'],
          testMethods: ['拉伸试验', 'DMA', '旋转流变'],
          limitations: [
            '模量数值必须与温度、频率/加载速率、应变、方向、夹具和模式一起报告',
            'E ≈ 3G 只适用于近似不可压缩、各向同性的小变形材料'
          ]
        },
        relatedArticles: [{
          moduleId: 'testing',
          itemId: 'phys-dma',
          title: 'DMA 动态热机械',
          reason: '查看动态模量的测试入口'
        }],
        sections: [
          {
            type: 'text',
            content: '“模量”不是脱离时间和测试模式的单一材料常数。拉伸/弯曲相关的静态与动态结果使用 E/E′/E″，剪切结果使用 G/G′/G″；模量的 SI 单位为 Pa。静态斜率、割线模量和动态小振幅模量反映的时间尺度不同，不可直接混比。'
          },
          {
            type: 'table',
            title: '模量家族',
            headers: ['类型', '常用符号', '工程含义'],
            rows: [
              ['拉伸/弯曲静态', 'E', '拉伸 E 是指定应变区间的应力-应变斜率；弯曲 E 由夹具/试样几何换算，不应默认等同拉伸 E'],
              ['剪切静态', 'G', '剪切应力/剪切应变，需明确小变形区间'],
              ['拉伸/弯曲动态', 'E′, E″', '拉伸模式基于 σ0/ε0；弯曲模式需几何换算，两者都需报告频率、温度和应变'],
              ['剪切动态', 'G′, G″', '剪切振荡下的储能与损耗分量，应力幅值用 τ0、应变幅值用 γ0']
            ]
          },
          {
            type: 'formula',
            title: '各向同性小变形关系',
            formula: 'E = 2G(1+\\nu)',
            description: 'ν 是泊松比；只有近似不可压缩时 ν ≈ 0.5，才可得 E ≈ 3G'
          },
          {
            type: 'list',
            title: '模量数据最小报告集',
            items: [
              '测试模式：拉伸、弯曲、剪切或压缩，以及夹具和试样方向。',
              '温度、频率或加载速率、应变/应力幅值及是否位于 LVR。',
              '试样厚度、宽度、预载、调湿和热历史。',
              '结果是 E/G、E′/E″ 还是 G′/G″，单位统一为 Pa、kPa 或 MPa 并注明换算。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '先对齐模式、温度、频率/速率和应变，再讨论配方差异。不同模式或时间尺度的模量排序不一定保持一致。'
          }
        ]
      }),
      reviewedArticle({
        id: 'viscoelastic-creep-relaxation',
        title: '蠕变、应力松弛与 PSA 时间尺度',
        brief: '加载历史、柔量/松弛模量与初粘-持粘权衡',
        aliases: ['蠕变柔量', '松弛模量', '时间依赖性'],
        keywords: ['creep', 'stress relaxation', 'J(t)', 'E(t)', '加载历史', '初粘', '持粘'],
        sources: [
          SOURCE_LIBRARY.ferryViscoelasticity,
          SOURCE_LIBRARY.rubinsteinColby,
          SOURCE_LIBRARY.satasPsa
        ],
        applicability: {
          adhesiveSystems: ['压敏胶', '可移除胶', '结构胶黏弹性研究'],
          testMethods: ['蠕变', '应力松弛', '静态剪切持粘'],
          limitations: [
            '柔量和松弛模量只能在相同温度、模式、加载历史和线性黏弹范围内比较',
            '实际 PSA 失效可包含界面破坏、大变形、损伤与环境老化，不能只用一个线性模型预测'
          ]
        },
        relatedArticles: [{
          moduleId: 'testing',
          itemId: 'phys-tts',
          title: '时温等效 (TTS)',
          reason: '查看时间尺度扩展与主曲线入口'
        }],
        sections: [
          {
            type: 'text',
            content: '蠕变是在给定应力历史下观察应变随时间增长；应力松弛是在给定应变历史下观察应力随时间衰减。两者都必须记录载荷建立速度、保持时间、卸载与恢复，因为完整加载历史会改变黏弹响应。'
          },
          {
            type: 'formula',
            title: '蠕变柔量',
            formula: 'J(t) = \\frac{\\epsilon(t)}{\\sigma_0}',
            description: '拉伸蠕变中，σ0 为阶跃应力，J(t) 单位为 Pa⁻¹；剪切模式应换用 τ 和 γ'
          },
          {
            type: 'formula',
            title: '应力松弛模量',
            formula: 'E(t) = \\frac{\\sigma(t)}{\\epsilon_0}',
            description: '拉伸松弛中，ε0 为阶跃应变，E(t) 单位为 Pa；剪切模式应报告 G(t)'
          },
          {
            type: 'list',
            title: '线性黏弹边界',
            items: [
              '先通过应变/应力扫描或多载荷水平验证响应位于线性黏弹范围。',
              '大变形、损伤、界面滑移、物理老化或化学反应会破坏简单线性叠加。',
              '试样厚度、几何、温度、湿度、预载与贴合时间必须与结果一起保存。'
            ]
          },
          {
            type: 'table',
            title: 'PSA 的时间尺度权衡',
            headers: ['场景', '主要时间尺度', '需要的响应'],
            rows: [
              ['贴合/初粘', '短时、较高变形速率', '胶层需在接触压力下快速变形和润湿表面'],
              ['剥离', '中等时间、大变形与破坏', '黏性耗散、拉伸和界面粘接共同决定结果'],
              ['长期持粘', '长时间、低频/近恒载', '需限制蠕变和不可逆流动，保持内聚网络']
            ]
          },
          {
            type: 'tip',
            tipType: 'info',
            content: '初粘和长期持粘不是一个单模量的单调关系。配方调整应同时查看短时润湿/耗散与长时蠕变，并用目标基材上的初粘、剥离和持粘试验闭环。'
          }
        ]
      }),
      reviewedArticle({
        id: 'viscoelastic-dma',
        title: 'DMA 原理与研发解读',
        brief: 'LVR、扫描路径、Tg 判据与样品边界',
        aliases: ['动态热机械分析', '振荡黏弹性', '损耗因子'],
        keywords: ['DMA', 'LVR', '应变扫描', '频率扫描', '温度扫描', 'tanδ', '热历史'],
        sources: [
          SOURCE_LIBRARY.iso6721,
          SOURCE_LIBRARY.ferryViscoelasticity,
          SOURCE_LIBRARY.sperlingPolymerScience
        ],
        applicability: {
          adhesiveSystems: ['压敏胶', 'PU 胶', 'UV 胶', '硅胶'],
          testMethods: ['DMA', '振荡流变'],
          limitations: [
            'DMA 结果强依赖夹具/模式、试样厚度、预载、频率、应变和热历史，不得脱离条件比较',
            '本文只负责原理和研发解读；制样、校准和程序设定需按仪器与方法确认'
          ]
        },
        relatedArticles: [{
          moduleId: 'testing',
          itemId: 'phys-dma',
          title: 'DMA 动态热机械',
          reason: '查看 DMA 测试入口与示例参数'
        }],
        sections: [
          {
            type: 'text',
            content: 'DMA 在小振幅周期载荷下测量应力与应变的幅值比和相位差，将响应分为储能模量 E′/G′、损耗模量 E″/G″ 与 tanδ。拉伸/弯曲模式使用 E 系列，剪切模式使用 G 系列；模量单位为 Pa。'
          },
          {
            type: 'table',
            title: '三类扫描回答不同问题',
            headers: ['扫描', '主要目的', '研发解读'],
            rows: [
              ['应变扫描', '确定线性黏弹区 LVR', '选择不破坏结构且信噪比足够的应变；不能预设固定百分比对所有样品有效'],
              ['频率扫描', '观察不同时间尺度的黏弹响应', '高频对应短时响应，低频对应长时响应；需检查惯性、夹具滑移和时间稳定性'],
              ['温度扫描', '观察转变与模量平台', '升温速率、频率、模式和热历史会移动峰温并改变曲线']
            ]
          },
          {
            type: 'list',
            title: '结果质量控制',
            items: [
              '夹具/模式必须匹配样品形态；胶层剪切、薄膜拉伸和弯曲试样的应力场不同。',
              '试样厚度和有效几何直接进入模量计算，微小测量偏差可放大为结果偏差。',
              '预载应只用于消除夹持松弛和保持接触，过大预载可预先改变软样结构。',
              '调湿、溶剂残留、固化/熟化程度和热历史必须与厚度、温度、频率、应变一起报告。'
            ]
          },
          {
            type: 'text',
            title: 'Tg 和平台的解读',
            content: 'Tg 可按 E′/G′ 下降的指定判据、E″/G″ 峰或 tanδ 峰报告，不同判据本就可得到不同温度。对交联网络，橡胶平台可辅助判断网络变化，但只有在 LVR、低损耗和近似平衡条件下才可进一步作有效交联密度近似。'
          },
          {
            type: 'tip',
            tipType: 'info',
            content: '本条用于原理和研发解读；当前可进入“测试与质量 / DMA 动态热机械”查看测试入口与示例起点。完整制样、仪器校准、夹具选择和温度/频率程序仍需按适用标准及仪器方法确认，不在本条内作统一 SOP。'
          }
        ]
      }),
      reviewedArticle({
        id: 'viscoelastic-tts-psa-window',
        title: '时温等效与 PSA 黏弹窗口',
        brief: 'TTS、WLF/Arrhenius 与 Dahlquist/Chang 初筛边界',
        aliases: ['时温等效', '黏弹主曲线', 'PSA 窗口'],
        keywords: ['TTS', 'a_T', 'WLF', 'Arrhenius', '热流变简单', 'Dahlquist', 'Chang', '模量模式'],
        sources: [
          SOURCE_LIBRARY.ferryViscoelasticity,
          SOURCE_LIBRARY.satasPsa,
          SOURCE_LIBRARY.iso6721
        ],
        applicability: {
          adhesiveSystems: ['压敏胶', '丙烯酸酯胶', '热熔压敏胶', '硅胶'],
          testMethods: ['DMA 频率/温度扫描', '振荡流变', '主曲线构建'],
          limitations: [
            'TTS 只适用于热流变简单、各温度下主导机制不变且曲线可重叠的数据',
            'Dahlquist/Chang 窗口只是绑定测试条件的 PSA 初筛启发式，不是剥离/持粘合格线'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'testing',
            itemId: 'phys-tts',
            title: '时温等效 (TTS)',
            reason: '查看 WLF 参数、移位约定与测试入口'
          },
          {
            moduleId: 'materials',
            itemId: 'acrylic-tg',
            title: 'Tg调控理论',
            reason: '查看压敏胶 Tg 配方起点'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '时温等效（TTS）利用温度改变分子松弛速率，将不同温度的黏弹曲线水平移位到参考温度 T_r。本手册约定 a_T = τ(T)/τ(T_r)，频率折算使用 f_r = a_T f；软件若使用倒数约定，必须在报告中注明。'
          },
          {
            type: 'table',
            title: '常用移位模型',
            headers: ['模型', '常见使用区域', '必要边界'],
            rows: [
              ['WLF', 'Tg 附近的协同链段松弛', 'C1、C2 与材料及 T_r 绑定；17.44/51.6 K 只是 T_r 取 Tg 时的常见近似'],
              ['Arrhenius', '单一热激活主导的松弛或远离 Tg 的局部区间', '活化能必须由对应机制的数据拟合，机制切换时不得继续外推']
            ]
          },
          {
            type: 'formula',
            title: 'WLF 移位因子',
            formula: '\\log_{10} a_T = \\frac{-C_1(T-T_r)}{C_2+(T-T_r)}',
            description: '与本页 a_T = τ(T)/τ(T_r) 约定一致；C1 无量纲，C2 与温差使用相同温标，并且 C1、C2 必须与材料和 T_r 成组报告'
          },
          {
            type: 'formula',
            title: 'Arrhenius 移位因子',
            formula: '\\log_{10} a_T = \\frac{E_a}{2.303R}(\\frac{1}{T}-\\frac{1}{T_r})',
            description: '与本页 a_T 约定一致；T 和 T_r 必须用 K，E_a 与 R 必须单位一致。只可对同一热激活机制拟合和外推'
          },
          {
            type: 'list',
            title: '热流变简单性检查',
            items: [
              '各温度曲线经水平移位后形状能重叠，G′ 和 G″ 可用一致移位因子。',
              '测试过程中无挥发、后固化、结晶/熔融、相分离或降解等机制变化。',
              '主曲线外推范围需有实测重叠区域支撑，不得将数学拟合自动视为寿命证据。'
            ]
          },
          {
            type: 'table',
            title: 'Dahlquist/Chang 的正确用法',
            headers: ['工具', '初筛含义', '不能代替的验证'],
            rows: [
              ['Dahlquist 启发式', '用指定温度、频率和应变下的低频储能模量判断胶层是否可能快速润湿', '目标基材上的初粘、剥离、残胶与环境适应性'],
              ['Chang 黏弹窗口', '用两个明确时间尺度的储能模量初筛润湿/内聚与剥离响应', '实际贴合速率、胶厚、界面能、破坏模式和长期持粘']
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: 'Dahlquist/Chang 只是 PSA 配方初筛启发式。任何窗口判断都必须绑定温度、频率、应变、拉伸/剪切模量模式及试样状态，不是剥离/持粘合格线，也不存在适用所有胶系和应用的“万能窗口”。'
          }
        ]
      })
    ]
  },
  {
    id: 'adhesion-science',
    title: '表界面与粘接',
    icon: '🔗',
    items: [
      reviewedArticle({
        id: 'adhesion-wetting-energy',
        title: '润湿、表面能与粘附功',
        brief: '接触角、Young-Dupré 与动态润湿边界',
        aliases: ['界面润湿', '粘附功', 'Young-Dupré'],
        keywords: ['接触角', '表面自由能', '前进角', '后退角', '动态润湿', '条件化初筛'],
        sources: [
          SOURCE_LIBRARY.kinlochAdhesion,
          SOURCE_LIBRARY.pociusAdhesion,
          SOURCE_LIBRARY.astmD7334
        ],
        applicability: {
          substrates: ['PET', 'BOPP', 'PE', 'PI', '涂层表面'],
          processes: ['涂布润湿评估', '复合与贴合界面初筛', '表面处理前后比较'],
          testMethods: ['接触角', '液体表面张力', '表面自由能分量拟合'],
          limitations: [
            'Young-Dupré 关系基于平衡、理想平整、刚性、化学均一且非反应表面，真实粗糙或多孔表面只能得到表观结果',
            '静态接触角和粘附功只能作条件化初筛，不能替代动态涂布、剥离或长期附着验证'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'surf-wetting',
            title: '接触角与润湿',
            reason: '查看 Young 方程与真实表面边界'
          },
          {
            moduleId: 'testing',
            itemId: 'sub-dyne',
            title: '润湿张力与达因笔',
            reason: '区分润湿张力等级与表面自由能'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '润湿描述液体在固体上的铺展和接触线运动；粘接还包括界面相互作用、胶层内聚和破坏耗散。较小接触角通常表示当前测试液更易润湿当前表面，但不能直接等同于高剥离力或长期可靠粘接。'
          },
          {
            type: 'formula',
            title: 'Young-Dupré 粘附功（理想平衡界面）',
            formula: 'W_A = \\gamma_{lv}(1+\\cos\\theta)',
            description: 'W_A 为单位面积可逆分离功，SI 单位可写为 J/m² 或 N/m；γlv 为测试液表面张力，θ 为平衡接触角。该式给出理想热力学量，不包含黏弹耗散和塑性变形'
          },
          {
            type: 'table',
            title: '测量入口与可回答的问题',
            headers: ['入口', '主要输出', '必须同时记录'],
            rows: [
              ['静滴/座滴接触角', '指定时间的表观接触角', '探针液、液滴体积、读数时间、温湿度、测试面与清洁方式'],
              ['前进角/后退角', '接触线扩展与回缩边界、接触角滞后', '加液/减液速率、针头位置、粗糙度和样品方向'],
              ['多探针液拟合', '依模型得到的表面自由能分量', '探针液组合、极性/色散模型、拟合质量和重复性'],
              ['动态涂布观察', '动态接触线、卷气、缩液与成膜稳定性', '速度、湿膜厚度、黏度/流变、表面张力和基材批次']
            ]
          },
          {
            type: 'list',
            title: '从数据到配方和工艺',
            items: [
              '先用液体表面张力、接触角及极性/色散匹配缩小候选，再以实际涂布速度和胶液熟化状态验证动态润湿。',
              '表面活性剂可改善短时铺展，但迁移、泡沫、重涂和层间附着风险需同步评估。',
              '表面处理改变的不只是总表面能，还可能改变官能团、弱边界层、粗糙度和老化速度。',
              '对吸液、多孔或会溶胀/反应的表面，时间依赖接触角混合了润湿、吸收、溶解和反应，需另设对照。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '“液体表面张力低于固体表面自由能”只能作条件化初筛。固-液界面张力、表面粗糙度/污染、动态润湿、胶层流变和固化都会改变实际结果。'
          }
        ]
      }),
      reviewedArticle({
        id: 'adhesion-mechanisms',
        title: '粘接机理与证据边界',
        brief: '吸附、扩散、机械锚固及多机制验证',
        aliases: ['粘接理论', '界面作用机理', '粘接机理证据'],
        keywords: ['吸附', '酸碱作用', '扩散', '机械锚固', '弱边界层', '对照实验'],
        sources: [
          SOURCE_LIBRARY.kinlochAdhesion,
          SOURCE_LIBRARY.pociusAdhesion,
          SOURCE_LIBRARY.satasPsa
        ],
        applicability: {
          substrates: ['聚合物薄膜', '金属箔', '玻璃', '涂层与离型表面'],
          adhesiveSystems: ['压敏胶', 'PU 胶', '结构胶', 'UV 胶'],
          processes: ['底涂设计', '表面处理选择', '粘接失效分析'],
          limitations: [
            '实际粘接通常由多种机理共同贡献，不能由单一表征信号宣称某一机理是唯一根因',
            '剥离力包含界面分离、胶层黏弹耗散、几何和基材变形，不能直接当作界面键能'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'polymer-compatibility-phase',
            title: '相容性、HSP 与相分离',
            reason: '查看扩散和互溶判断的条件边界'
          },
          {
            moduleId: 'testing',
            itemId: 'psa-peel',
            title: '剥离强度',
            reason: '查看粘接性能测试入口'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '粘接机理是解释框架，不是看见高剥离力后反推的标签。吸附/酸碱与氢键作用、链段扩散、机械锚固、静电作用和弱边界层去除可能同时存在；证据需要由结构表征、过程对照和破坏模式相互支持。'
          },
          {
            type: 'table',
            title: '机理假设、证据与反证',
            headers: ['机理假设', '支持证据入口', '证据边界/必要对照'],
            rows: [
              ['吸附与酸碱作用', 'XPS/FTIR 官能团变化、探针液表面能分量、可逆吸附或化学标记', '谱峰共存不证明已形成承载界面的键；需未处理、清洗和老化对照'],
              ['链段扩散/互穿', '界面厚度、深度剖析、分子量和接触时间/温度依赖', '只有链段具备迁移能力且相容时才可能显著；交联、结晶和快速固化会限制扩散'],
              ['机械锚固', '粗糙度、截面填充、孔隙浸润与不同粗糙度对照', '粗化也会改变清洁度、表面化学和真实接触面积，不能只凭粗糙度与强度相关性定论'],
              ['弱边界层控制', '清洗/轻度去层后强度与破坏位置改变、表面污染分析', '强度提高可能同时来自润湿改善；需区分去污、化学活化和形貌变化']
            ]
          },
          {
            type: 'list',
            title: '配方与工艺验证路径',
            items: [
              '建立单变量对照：只改变清洗、处理剂、底涂或熟化条件，并保存未处理基线。',
              '同时报告剥离/剪切数值与 AF、CF、混合破坏或基材破坏位置，避免只比较平均力。',
              '用温度、贴合时间和分子量/交联变化验证扩散或黏弹耗散假设，而不是依赖一次终点结果。',
              '将界面谱学、润湿、截面形貌和力学证据串联；彼此矛盾时优先检查样品历史和测试尺度。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '任何粘接机理都不能由单一接触角、谱峰、粗糙度或剥离力证明。至少需要过程对照、独立表征和破坏位置三类证据形成闭环。'
          }
        ]
      }),
      reviewedArticle({
        id: 'adhesion-surface-treatment',
        title: '表面处理、时效与过处理',
        brief: '电晕/等离子/底涂/清洁的窗口与衰减',
        aliases: ['表面活化', '电晕时效', '表面处理过度'],
        keywords: ['电晕', '等离子', '底涂', '清洁度', '时效', '过处理', '弱边界层'],
        sources: [
          SOURCE_LIBRARY.kinlochAdhesion,
          SOURCE_LIBRARY.pociusAdhesion,
          SOURCE_LIBRARY.astmD2093
        ],
        applicability: {
          substrates: ['PET', 'BOPP', 'PE', 'PI', '金属箔'],
          processes: ['电晕处理', '等离子处理', '火焰处理', '底涂', '溶剂/水系清洗'],
          testMethods: ['接触角/润湿张力', 'XPS/FTIR', '剥离与附着力', '表面形貌'],
          limitations: [
            '处理功率、线速度、电极/气氛和基材配方强耦合，不能跨设备套用统一能量或达因目标',
            '处理后表面会因链段重排、低分子迁移和污染发生时效，必须绑定处理到涂布的等待时间'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'equipment',
            itemId: 'eq-corona',
            title: '电晕处理机',
            reason: '查看处理设备与运行要点'
          },
          {
            moduleId: 'materials',
            itemId: 'sub-treatment',
            title: '表面处理',
            reason: '查看基材处理方法快速入口'
          },
          {
            moduleId: 'testing',
            itemId: 'sub-dyne',
            title: '润湿张力与达因笔',
            reason: '查看过程筛查方法及适用限制'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '表面处理的目标是去除污染/弱边界层，增加可润湿官能团或建立稳定底涂界面。电晕、等离子和火焰主要改变表层化学并可能伴随刻蚀；底涂则引入与基材和胶层都能作用的中间层。'
          },
          {
            type: 'table',
            title: '方法、主要变量与风险',
            headers: ['方法', '需要记录的过程变量', '不足或过处理风险'],
            rows: [
              ['清洁', '清洗剂、浓度、温度、擦拭材料、漂洗/干燥与清洁度基线', '清洗残留、再污染、溶胀或萃取基材添加剂'],
              ['电晕/等离子', '实际功率、线速度、处理宽度、电极间隙、气氛、单双面和累计处理次数', '过处理可产生脆化氧化层、低分子氧化碎片、针孔或新的弱边界层'],
              ['底涂', '配方批次、固含、涂布量、干燥/固化、开放时间和复涂间隔', '未干、欠固化、过厚脆裂或与上层胶不相容'],
              ['存放与转运', '处理后等待时间、温湿度、卷绕接触面、包装与手触/粉尘暴露', '表面时效、背面迁移、爽滑剂析出和污染造成活化衰减']
            ]
          },
          {
            type: 'list',
            title: '建立工艺窗口',
            items: [
              '在处理后多个时间点测润湿张力/前进接触角，并用目标胶液动态涂布和剥离结果闭环。',
              '至少设置未处理、目标处理和更高处理量三档，识别改善平台与过处理拐点。',
              '将清洁度和处理量分开设计对照，避免把去污贡献误判成单纯表面能提升。',
              '每批记录基材牌号、添加剂/爽滑剂信息、处理面和处理到涂布时间，建立时效控制图。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '达因等级升高或水接触角降低都不代表处理越强越好。过处理形成的弱边界层可能短期易润湿、老化后却更易界面失效；最终窗口必须以目标胶液、熟化后粘接和可靠性共同确认。'
          }
        ]
      }),
      reviewedArticle({
        id: 'adhesion-failure-diagnosis',
        title: 'AF/CF 与基材破坏诊断',
        brief: '破坏位置、测试条件与根因闭环',
        aliases: ['粘接破坏模式', '界面破坏', '内聚破坏', 'AF/CF'],
        keywords: ['AF', 'CF', '基材破坏', '混合破坏', '剥离速率', '胶层厚度'],
        sources: [
          SOURCE_LIBRARY.kinlochAdhesion,
          SOURCE_LIBRARY.iso10365,
          SOURCE_LIBRARY.astmD3330
        ],
        applicability: {
          adhesiveSystems: ['压敏胶', 'PU 胶', '硅胶', 'UV 胶', '结构胶'],
          testMethods: ['90°/180°/T 剥离', '拉伸剪切', '静态剪切', '可靠性后复测'],
          conditions: ['不同温度、速率、胶层厚度和贴合/熟化时间的对比'],
          limitations: [
            '肉眼破坏分类可能遗漏薄残胶、转移层或基材表层剥离，需要染色、显微或表面分析复核',
            '破坏模式随剥离速率、温度、胶层厚度、角度和基材刚度变化，单一条件不能代表全部使用场景'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'testing',
            itemId: 'psa-peel',
            title: '剥离强度',
            reason: '查看剥离方法和条件入口'
          },
          {
            moduleId: 'testing',
            itemId: 'psa-shear',
            title: '剪切保持力',
            reason: '查看长期内聚与界面失效入口'
          },
          {
            moduleId: 'troubleshoot',
            itemId: 'perf-residue',
            title: '残胶',
            reason: '查看残胶现象的现场排查入口'
          }
        ],
        sections: [
          {
            type: 'table',
            title: '主破坏模式记录',
            headers: ['模式', '观察定义', '优先复核方向'],
            rows: [
              ['AF（界面破坏）', '胶层从指定基材或背材界面分离，表面看似洁净', '污染/处理时效、润湿、底涂、固化收缩和界面化学；显微确认是否有薄残留'],
              ['CF（内聚破坏）', '胶层内部断裂并在两侧留胶', '分子量、交联/凝胶、塑化、溶剂残留、温度和加载时间尺度'],
              ['基材破坏', '薄膜撕裂、涂层脱层或基材表层被带走', '基材强度、层间结合、切口与夹持；并不自动表示界面已达到设计上限'],
              ['混合破坏', '同一试样沿长度或宽度同时出现 AF、CF 或基材破坏', '涂布/处理横向均匀性、局部污染、厚度和熟化分布']
            ]
          },
          {
            type: 'text',
            title: '测试条件会移动破坏位置',
            content: '提高剥离速率或降低温度常会使胶层响应更偏弹性，升温或降低速率则可能增加流动和 CF 风险，但趋势取决于材料松弛谱。胶层厚度增加通常提高可耗散体积，也可能放大蠕变和残胶；这些只是条件化趋势，必须用目标体系验证。'
          },
          {
            type: 'list',
            title: '失效诊断最小闭环',
            items: [
              '记录基材批次/处理面、胶厚、贴合压力与次数、停放/熟化时间、温湿度、角度和剥离速率。',
              '沿整条曲线标注破坏模式比例和位置，保留代表性照片，不只保存平均剥离力。',
              '用空白基材、未处理、不同熟化和老化条件建立对照，再检查表面化学、凝胶/溶剂残留与模量。',
              '针对混合破坏做横向/纵向取样，关联涂布量、表面处理和烘箱分区数据。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: 'AF、CF 或基材破坏是现象分类，不能单独证明根因，也不能简单排序为“好”或“坏”。产品判定需结合目标破坏模式、力值曲线、残胶容忍度和使用环境。'
          }
        ]
      })
    ]
  },
  {
    id: 'coating-rheology',
    title: '流变与涂布关联',
    icon: '🌊',
    items: [
      reviewedArticle({
        id: 'rheology-flow-curve',
        title: '流动曲线与剪切变稀',
        brief: '表观黏度、剪切速率和模型拟合边界',
        aliases: ['稳态剪切流变', '黏度曲线', '流动曲线'],
        keywords: ['表观黏度', '剪切变稀', '幂律模型', '壁面滑移', '拟合区间'],
        sources: [
          SOURCE_LIBRARY.macoskoRheology,
          SOURCE_LIBRARY.barnesRheology,
          SOURCE_LIBRARY.iso3219
        ],
        applicability: {
          adhesiveSystems: ['溶剂型胶液', '水性分散体', '无溶剂 UV 胶', '含填料浆料'],
          processes: ['配液', '泵送与过滤', '狭缝/凹版供料', '流平'],
          testMethods: ['旋转流变稳态剪切', '受控应力/速率扫描', '重复上/下行扫描'],
          limitations: [
            '稳态流动曲线要求每个点达到可接受稳定状态；触变、挥发、沉降或反应会使结果依赖等待时间和扫描路径',
            '幂律等经验模型只在实测拟合区间内有效，不得外推到未经验证的低剪或高剪工艺区间'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'testing',
            itemId: 'fluid-viscosity',
            title: '粘度特性',
            reason: '查看单点粘度与流变测试入口'
          },
          {
            moduleId: 'equipment',
            itemId: 'eq-pump',
            title: '精密计量泵',
            reason: '关联流量、压力和泵型选择'
          },
          {
            moduleId: 'coating-theory',
            itemId: 'slot-die-pressure',
            title: '模头压降计算',
            reason: '查看黏度模型进入模头压降的入口'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '流动曲线描述剪切应力、剪切速率与表观黏度的关系。对非牛顿胶液，黏度不是脱离剪切条件的常数；同一配方在储存、泵送、模头和流平阶段可能处于完全不同的剪切区间。'
          },
          {
            type: 'formula',
            title: '表观剪切黏度',
            formula: '\\eta_{app} = \\frac{\\tau}{\\dot{\\gamma}}',
            description: 'ηapp 单位为 Pa·s，τ 为剪切应力（Pa），剪切速率单位为 s⁻¹；只代表指定温度、时间和剪切历史下的比值'
          },
          {
            type: 'formula',
            title: '幂律模型（局部拟合）',
            formula: '\\tau = K\\dot{\\gamma}^{n}',
            description: 'K 为稠度系数，单位为 Pa·s^n；n 无量纲，n < 1 表示拟合区间内剪切变稀。模型不含低剪平台、高剪平台或屈服项，只能在报告的拟合区间使用'
          },
          {
            type: 'table',
            title: '曲线形状与工程解释',
            headers: ['观察', '可能解释', '优先排查'],
            rows: [
              ['低剪平台', '接近零剪黏度或结构在测试时间内未被破坏', '稳态判据、沉降、仪器最低扭矩和样品边缘干燥'],
              ['剪切变稀', '缔合网络、链缠结或颗粒结构随剪切取向/解构', '温度、固含、分子量、分散与剪切历史'],
              ['表观突降', '真实结构破坏，也可能是壁面滑移或边缘破裂', '粗糙夹具、不同间隙、法向力和样品边缘观察'],
              ['高剪上翘', '剪切增稠、惯性、黏性发热或仪器边界', '扭矩/惯性上限、温升和重复扫描']
            ]
          },
          {
            type: 'list',
            title: '从曲线到配方与设备',
            items: [
              '用实际流量和管路/模头几何估算剪切范围，再设计覆盖该范围的测量，而不是使用固定通用范围。',
              '提高分子量、缔合增稠或填料网络可能抬高低剪黏度并改善抗沉降，也可能增加过滤和启动压力。',
              '高剪黏度影响泵送、模头压降和分配；低剪恢复影响流平、边缘保持和静置稳定性。',
              '比较批次时固定温度、预剪切、等待时间、扫描方向和取点策略，并保存原始应力/速率数据。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '模型参数不是材料永久常数。必须报告样品状态、温度、剪切历史、稳态判据和拟合区间；拟合区间以外不得外推为泵压、模头压降或流平结论。'
          }
        ]
      }),
      reviewedArticle({
        id: 'rheology-thixotropy-yield',
        title: '触变、结构恢复与屈服应力',
        brief: '时间依赖结构、Herschel-Bulkley 与测试路径',
        aliases: ['触变恢复', '屈服行为', 'Herschel-Bulkley'],
        keywords: ['三段触变', '滞后环', '结构恢复', '屈服应力', '剪切历史', '操作性定义'],
        sources: [
          SOURCE_LIBRARY.macoskoRheology,
          SOURCE_LIBRARY.mewisWagner,
          SOURCE_LIBRARY.iso3219
        ],
        applicability: {
          adhesiveSystems: ['水性分散体', '含填料/颜料浆料', '缔合增稠体系', '触变型胶黏剂'],
          processes: ['储存防沉降', '搅拌与输送', '停机再启动', '涂后流平与边缘保持'],
          testMethods: ['三段触变', '上/下行流动曲线', '应力斜坡/蠕变', '振荡应力扫描'],
          limitations: [
            '触变指标依赖预剪切、静置、剪切段强度和持续时间，不同程序的恢复率不能直接比较',
            '屈服应力是与模型和时间尺度相关的操作性定义，不应当作所有工况下唯一不变的材料常数'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'testing',
            itemId: 'fluid-viscosity',
            title: '粘度特性',
            reason: '查看流动曲线与触变测试入口'
          },
          {
            moduleId: 'process',
            itemId: 'proc-weight',
            title: '涂布量/面密度',
            reason: '关联停机恢复和供料稳定性'
          },
          {
            moduleId: 'troubleshoot',
            itemId: 'defect-streak',
            title: '纵向条纹',
            reason: '查看结构恢复、颗粒和流道异常的缺陷入口'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '触变不等于剪切变稀：剪切变稀描述稳态黏度随剪切速率变化，触变描述在固定温度和组成下，结构因剪切历史随时间破坏并在静置或低剪下恢复。两者可同时存在，也可分别出现。'
          },
          {
            type: 'formula',
            title: 'Herschel-Bulkley 模型（屈服后拟合）',
            formula: '\\tau = \\tau_y + K\\dot{\\gamma}^{n}',
            description: 'τy 为模型屈服应力（Pa），K 的单位为 Pa·s^n，n 无量纲。该式只拟合屈服后的流动区间，不描述屈服前蠕变或黏弹响应；τy 对测试程序、拟合范围和模型敏感，不等同于绝对静止/流动边界'
          },
          {
            type: 'table',
            title: '常用入口与结果边界',
            headers: ['方法', '主要输出', '不能忽略'],
            rows: [
              ['三段触变', '基线-高剪破坏-低剪恢复曲线及指定时间恢复率', '三段剪切速率、时长、取值时点和结构是否达到基线'],
              ['上/下行滞后环', '给定扫描路径下的环面积或黏度差', '斜坡速率、停留时间和未达稳态本身会改变环面积'],
              ['应力斜坡/蠕变', '指定观察时间内从有限变形到持续流动的转变', '等待时间、壁面滑移、仪器顺应性和判据定义'],
              ['振荡应力扫描', 'LVR 终点、G′/G″ 交叉等结构破坏指标', '交叉点不是普适屈服应力，需与稳态/蠕变和实际工艺互证']
            ]
          },
          {
            type: 'list',
            title: '配方与工艺权衡',
            items: [
              '颗粒网络、氢键/离子作用和缔合增稠可提高低剪结构与抗沉降，但也可能增加脱泡、过滤和启动难度。',
              '停机后恢复过快可能造成再启动压力峰或涂布接头；恢复过慢则可能导致流挂、边缘扩散和涂层不均。',
              '溶剂、水分、pH、盐、温度和添加顺序都可能改变结构建立速度，配液 SOP 必须与流变程序同步。',
              '用目标停机时间、泵送剪切和涂后流平时间设计三段程序，比套用统一恢复率更接近工程场景。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '屈服值、滞后环面积和恢复率都属于方法条件化指标。报告必须包含剪切历史、温度、几何、间隙和时间程序，不能作为脱离工艺的通用合格线。'
          }
        ]
      }),
      reviewedArticle({
        id: 'rheology-viscoelasticity',
        title: '流体黏弹性与 De/Wi',
        brief: '松弛时间、Deborah/Weissenberg 数和涂布风险',
        aliases: ['流体弹性', 'Deborah 数', 'Weissenberg 数'],
        keywords: ['松弛时间', 'De', 'Wi', '法向应力', '拉伸流变', '弹性回缩'],
        sources: [
          SOURCE_LIBRARY.macoskoRheology,
          SOURCE_LIBRARY.larsonComplexFluids,
          SOURCE_LIBRARY.ferryViscoelasticity
        ],
        applicability: {
          adhesiveSystems: ['高分子溶液', '水性分散体', '热熔胶', '高分子量/缔合型胶液'],
          processes: ['管路与模头流动', '涂布珠稳定', '拉伸牵引', '雾化/拉丝与断液'],
          testMethods: ['小振幅振荡', '应力松弛', '法向应力', '拉伸/毛细破裂流变'],
          limitations: [
            '松弛时间随模型、温度、浓度和测量窗口而变，宽松弛谱体系不能由单一 λ 完整描述',
            'De/Wi 只在特征时间、特征剪切速率和几何定义一致时可比较，不是直接的稳定性或产品合格线'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'viscoelastic-dma',
            title: 'DMA 原理与研发解读',
            reason: '对照体相动态模量和测试模式'
          },
          {
            moduleId: 'testing',
            itemId: 'phys-dma',
            title: 'DMA 动态热机械',
            reason: '查看振荡测试入口与参数边界'
          },
          {
            moduleId: 'coating-theory',
            itemId: 'slot-die-window',
            title: '涂布窗口图',
            reason: '关联涂布珠稳定和弹性效应'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '黏弹性流体既耗散能量又储存弹性能。松弛时间 λ 表示结构或链构象释放应力的特征尺度；当工艺变形发生得比松弛更快，法向应力、弹性回缩、入口涡、拉丝或断液等效应可能增强。'
          },
          {
            type: 'formula',
            title: 'Deborah 数',
            formula: 'De = \\frac{\\lambda}{t_{process}}',
            description: 'λ 和工艺特征时间 tprocess 使用相同时间单位；De 无量纲。特征时间可取停留、自由表面重排或其他主导观察时间，但定义必须随结果报告'
          },
          {
            type: 'formula',
            title: 'Weissenberg 数',
            formula: 'Wi = \\lambda\\dot{\\gamma}',
            description: '剪切主导流动中常用特征剪切速率；Wi 无量纲。复杂入口、伸长或自由表面流动需使用与主导变形匹配的速率定义'
          },
          {
            type: 'table',
            title: '测量入口与工艺风险',
            headers: ['测量入口', '可提取信息', '关联风险'],
            rows: [
              ['小振幅频率扫描', 'G′/G″、特征交叉和松弛谱线索', '低频结构、泵送脉动与涂布珠响应；先验证 LVR 和时间稳定性'],
              ['应力松弛/蠕变', '指定变形或载荷后的时间响应', '停机、启动和长停留段的结构变化'],
              ['法向应力/剪切', '剪切诱导弹性和二次流线索', '模头入口涡、压力异常和弹性回缩'],
              ['拉伸或毛细破裂', '伸长黏度、细丝寿命和弹毛细时间', '拉丝、雾化、断液、边缘牵伸；不能由稳态剪切曲线替代']
            ]
          },
          {
            type: 'list',
            title: '工程使用顺序',
            items: [
              '先定义设备几何、流量、停留时间和主导变形，再选择 λ、tprocess 与剪切/伸长速率。',
              '用温度和浓度扫描判断弹性风险是否随挥发、冷却或熟化放大。',
              '对高分子量尾部、缔合剂和少量凝胶敏感的体系，同时检查过滤压差、拉伸流变和缺陷。',
              'De 或 Wi 的变化只用于同定义下比较和风险排序，必须由实际涂布窗口与缺陷结果验证。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '不存在跨设备、跨几何通用的 De/Wi 合格线。单一松弛时间也不能代表宽谱或触变体系；无量纲数必须绑定特征时间、速率定义和观察到的工艺现象。'
          }
        ]
      }),
      reviewedArticle({
        id: 'rheology-process-map',
        title: '配液到干燥的流变测量地图',
        brief: '储存、输送、模头、润湿、流平与浓缩映射',
        aliases: ['工艺流变地图', '全流程测量', '配液到干燥'],
        keywords: ['配液', '储存', '泵送', '过滤', '模头', '润湿', '流平', '干燥', '实际工艺窗口'],
        sources: [
          SOURCE_LIBRARY.liquidFilmCoating,
          SOURCE_LIBRARY.macoskoRheology,
          SOURCE_LIBRARY.barnesRheology
        ],
        applicability: {
          adhesiveSystems: ['溶剂型胶液', '水性胶液', 'UV 固化/光学胶液', '含颗粒功能涂层'],
          processes: ['配液与熟化', '储存与循环', '泵送/过滤/模头', '动态润湿与流平', '干燥/固化'],
          testMethods: ['稳态流动曲线', '触变/恢复', '振荡与松弛', '表面张力/接触角', '浓度与温度扫描'],
          limitations: [
            '实验室流变程序必须由实际流量、几何、温度、停留和剪切历史反推，固定扫描范围不能代表所有设备',
            '干燥阶段组成、温度和表面张力持续变化，室温初始胶液曲线不能直接代表湿膜浓缩后的行为'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'testing',
            itemId: 'fluid-viscosity',
            title: '粘度特性',
            reason: '查看流变测试条件与设备入口'
          },
          {
            moduleId: 'process',
            itemId: 'proc-curve',
            title: '干燥曲线设计',
            reason: '关联温度和浓度随烘箱分区变化'
          },
          {
            moduleId: 'coating-theory',
            itemId: 'slot-die-window',
            title: '涂布窗口图',
            reason: '关联流量、速度、间隙和涂布珠稳定性'
          },
          {
            moduleId: 'materials',
            itemId: 'adhesion-wetting-energy',
            title: '润湿、表面能与粘附功',
            reason: '连接动态润湿与界面测量'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '“测一个黏度”不能覆盖配液到干燥的完整过程。工程映射应从设备流量、管路/模头几何、停留时间、温度和湿膜浓缩路径出发，为每一阶段选择能复现主要变形和时间尺度的测量。'
          },
          {
            type: 'table',
            title: '工艺阶段到测量入口',
            headers: ['阶段', '主要问题', '建议测量/现场数据'],
            rows: [
              ['配液与熟化', '加料顺序、分散、溶解和反应使结构随时间变化', '扭矩/功率、温度、取样时点、黏度-时间、流动曲线和细度/粒径'],
              ['储存与循环', '沉降、分层、结皮、微凝胶和长期结构恢复', '低剪黏度、屈服/蠕变、时间扫描、上下层取样和循环前后对比'],
              ['泵送与过滤', '压差、脉动、剪切发热、过滤堵塞和结构破坏/恢复', '实际流量/压力/温度、管路几何、过滤压差、覆盖工况的流动曲线与恢复测试'],
              ['模头分配', '高剪黏度、入口弹性、横向压降与停留分布', '流量 Q、流道宽度/间隙/歧管几何、温度、压力分布和剪切/伸长流变'],
              ['动态润湿', '接触线稳定、卷气、缩液和基材速度匹配', '涂布速度、湿膜厚度、表面张力、前进/后退角、低剪黏度和高速观察'],
              ['流平与边缘保持', '毛细驱动与黏性/屈服阻力竞争', '低剪恢复、流平时间、湿膜轮廓、表面张力梯度和实际缺陷演化'],
              ['干燥与固化', '挥发/反应使固含、Tg、黏度和表面张力快速变化', '固含/温度分段模拟、黏度-浓度-温度矩阵、失重/溶剂残留、皮化与缺陷位置']
            ]
          },
          {
            type: 'list',
            title: '建立实际工艺窗口的最小闭环',
            items: [
              '采集产线的流量、压力、温度、转速、停留时间和关键几何，先估算各阶段剪切与时间尺度。',
              '以预剪切和静置程序复现配液、循环、停机和再启动历史，并覆盖实际工艺窗口而非仪器默认区间。',
              '按干燥过程的浓度和温度节点重配或原位浓缩样品，检查相变、凝胶、屈服和表面张力变化。',
              '把实验曲线与泵压、过滤压差、模头压力、涂布窗口和缺陷位置关联，形成批次可复用的过程指纹。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '测量映射是设计实验的起点，不是固定剪切速率表。设备放大、配方浓度、温度和干燥路径改变后，应重新计算工艺范围并用现场压力、膜形和缺陷结果校准。'
          }
        ]
      })
    ]
  },
  {
    id: 'adhesive-system-map',
    title: '胶黏剂体系地图',
    icon: '🧭',
    items: [
      reviewedArticle({
        id: 'adhesive-system-acrylic',
        title: '丙烯酸胶体系地图',
        brief: '单体/分子量/交联与溶剂、水性、UV 路线',
        aliases: ['丙烯酸压敏胶体系', '丙烯酸酯胶', 'Acrylic PSA'],
        keywords: ['软硬单体', '分子量', '交联', '溶剂型', '水性', 'UV', '凝胶分率'],
        sources: [
          SOURCE_LIBRARY.satasPsa,
          SOURCE_LIBRARY.odianPolymerization,
          SOURCE_LIBRARY.petrieHandbook
        ],
        applicability: {
          substrates: ['PET', 'BOPP', 'PE（通常需表面处理）', '金属箔', '玻璃'],
          adhesiveSystems: ['溶剂型丙烯酸胶', '水性丙烯酸分散体', 'UV 固化丙烯酸胶', '电子束固化丙烯酸胶'],
          processes: ['溶液涂布干燥', '分散体成膜', '辐射聚合/交联', '后交联与熟化'],
          limitations: [
            '“丙烯酸”覆盖不同单体组成、分子量、粒子形态和交联机制，性能不能仅按化学大类推定',
            '配方经验窗口必须绑定胶厚、基材、贴合条件、温度/时间尺度和具体成膜或固化路线'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'acrylic-monomer',
            title: '单体体系',
            reason: '查看软硬单体和官能单体入口'
          },
          {
            moduleId: 'materials',
            itemId: 'polymer-molecular-weight',
            title: '分子量与分布',
            reason: '查看 GPC/SEC 与高分子量尾部解释'
          },
          {
            moduleId: 'testing',
            itemId: 'phys-gel',
            title: '凝胶分率',
            reason: '查看交联后不溶物测试入口'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '丙烯酸胶通常由低 Tg 软单体、高 Tg 硬单体、极性/官能单体共聚，再通过分子量、分布、支化和化学/物理交联平衡润湿、剥离与持粘。单体名称只定义原料，不直接决定最终网络；转化率、组成漂移、微凝胶和残余单体也会影响气味、迁移和可靠性。'
          },
          {
            type: 'table',
            title: '四类制造/成膜路线',
            headers: ['路线', '结构形成方式', '优势与主要工艺风险'],
            rows: [
              ['溶剂型', '聚合物先在溶剂中形成，涂布后靠溶剂挥发成膜，再发生后交联/熟化', '流平和高分子量加工窗口较宽；需控制溶剂残留、表干内湿、烘箱安全和熟化条件'],
              ['水性', '乳液/分散粒子在水分挥发后接触、变形和融合成连续膜，可叠加后交联', '低 VOC 潜力；表面活性剂、pH、电解质、最低成膜条件、残余水和冻融稳定性会影响耐水与附着'],
              ['UV', '低聚物/聚合物、反应型单体在光引发剂和匹配光谱下继续聚合或交联', '可低溶剂和快速固化；需评估氧阻聚、光谱/剂量、光程/阴影、收缩、残余单体和光引发剂黄变/迁移'],
              ['电子束（EB）', '高能电子直接产生自由基并驱动聚合/交联，通常不依赖光引发剂', '需按束能、密度/厚度验证穿透深度和剂量均匀性，并控制表面氧阻聚、热负荷及设备屏蔽安全']
            ]
          },
          {
            type: 'list',
            title: '配方变量到性能的条件化关系',
            items: [
              '提高软单体比例常有利于低温润湿和初粘，但可能增加蠕变、残胶和耐热风险；实际结果受分子量与交联共同约束。',
              '硬/极性/官能单体可提高内聚、界面作用或反应位点，也可能抬高 Tg、吸水、黏度或基材应力。',
              '提高分子量和高分子量尾部通常增强缠结与持粘，但会提高溶液黏度、过滤难度并降低快速润湿。',
              '提高交联通常降低蠕变和溶胀，但过度交联可能牺牲初粘、剥离耗散和曲面服帖；凝胶分率不等于有效交联密度。'
            ]
          },
          {
            type: 'table',
            title: '性能、常见失效与测试入口',
            headers: ['维度', '典型长短板/失效', '研发测试入口'],
            rows: [
              ['粘接与黏弹', '可调范围广；低表面能基材可能 AF，交联不足可能 CF/残胶，交联过高可能剥离偏低', '目标基材剥离/初粘/持粘、DMA/流变、AF/CF 记录'],
              ['组成与网络', '残余单体/溶剂/表面活性剂迁移，微凝胶或交联不均', 'SEC/GPC（可溶部分）、固含/残留、凝胶分率/溶胀、萃取物与气味'],
              ['热与环境', '配方可具良好耐候；高温蠕变、湿热吸水、UV 黄变仍取决于单体/交联/添加剂', 'DSC/DMA、SAFT/持粘、双 85/UV、黄度与老化后剥离'],
              ['涂布成膜', '缩孔、泡沫、橘皮、残水/残溶剂、UV 表层欠固化', '流变/表面张力、干燥残留、转化率、膜面与截面观察']
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '丙烯酸体系没有脱离配方和工艺的统一优劣。单体组成、分子量、交联、胶层厚度及溶剂型、水性、UV 或电子束固化路径必须作为同一设计问题验证。'
          }
        ]
      }),
      reviewedArticle({
        id: 'adhesive-system-pu',
        title: 'PU 聚氨酯胶体系地图',
        brief: '1K/2K、水性/溶剂/无溶剂与 NCO/OH 反应',
        aliases: ['聚氨酯胶', 'PU 胶', '反应型聚氨酯'],
        keywords: ['NCO/OH', '1K', '2K', '水性 PU', '无溶剂复合', '湿气固化', '适用期'],
        sources: [
          SOURCE_LIBRARY.oertelPolyurethane,
          SOURCE_LIBRARY.randallLeePolyurethanes,
          SOURCE_LIBRARY.petrieHandbook
        ],
        applicability: {
          substrates: ['PET/PA/PP 复合膜', '金属箔', '织物', '玻璃与工程塑料'],
          adhesiveSystems: ['1K 湿气固化 PU', '2K PU', '溶剂型 PU', '水性 PUD', '无溶剂 PU'],
          processes: ['干式复合', '无溶剂复合', '涂布与熟化', '湿气固化'],
          limitations: [
            'PU 性能取决于多元醇种类、异氰酸酯、官能度、NCO/OH 当量比、催化和熟化，不能用“PU”一词直接推定',
            '异氰酸酯对水分和活泼氢敏感；安全、计量和残余单体控制必须遵循供应商 SDS、法规和现场 EHS 要求'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'polymer-architecture-network',
            title: '分子架构、网络与交联表征',
            reason: '查看网络、凝胶和有效交联密度边界'
          },
          {
            moduleId: 'testing',
            itemId: 'psa-peel',
            title: '剥离强度',
            reason: '查看不同熟化和环境条件的粘接测试入口'
          },
          {
            moduleId: 'testing',
            itemId: 'rel-env',
            title: '环境老化',
            reason: '查看湿热与温度可靠性入口'
          }
        ],
        sections: [
          {
            type: 'text',
            content: 'PU 由多元醇软段与异氰酸酯形成的氨基甲酸酯/脲硬段构成，软硬段比例、相分离、官能度和网络决定柔韧、强度、耐热与耐介质。聚酯多元醇常有较高极性与强度但需关注水解；聚醚通常耐水解和低温柔性较好，但耐氧化/耐溶剂仍取决于具体结构；聚碳酸酯型常用于更高可靠性要求但成本和加工需单独评估。'
          },
          {
            type: 'table',
            title: '包装形态与成膜/固化路线',
            headers: ['路线', '反应或成膜特征', '关键工艺控制'],
            rows: [
              ['1K 湿气固化', '端 NCO 预聚物由环境/基材湿气触发，经历胺和脲形成', '包装防潮、胶厚与湿气扩散、表干/深层固化、储存稳定和残余 NCO'],
              ['2K', '多元醇与异氰酸酯组分混合后反应固化', '计量混合、NCO/OH 当量比、适用期、涂布温度、熟化时间和混合死角'],
              ['溶剂型', '反应型或热塑型 PU 随溶剂挥发成膜，可在之后继续交联', '固含/黏度、残溶、表干内湿、防潮和熟化'],
              ['水性 PUD', '预形成的 PU 分散粒子随水分挥发融合，可带内交联/后交联', 'pH、离子/增稠剂相容、最低成膜、残水、耐水和后交联'],
              ['无溶剂', '低黏反应组分直接计量涂布并熟化成网', 'NCO/OH 计量、温度黏度、混合均匀、初粘建立、卷内迁移与充分熟化']
            ]
          },
          {
            type: 'list',
            title: 'NCO/OH 与湿气副反应',
            items: [
              'NCO/OH 当量比只以多元醇 OH 为分母；异氰酸酯指数则应以配方声明纳入的全部活泼氢当量为分母。供应商若采用不同口径，必须在计算和记录中明确。',
              'NCO 与 H₂O 反应先生成不稳定中间体并释放 CO₂，随后形成胺；胺继续与 NCO 形成脲键。CO₂ 可能造成气泡、空洞和复合银丝。',
              '多元醇、溶剂、颜填料、空气和基材携带的微量水都会消耗 NCO，改变放热、黏度、适用期和最终交联。',
              '催化剂可调整固化速率，但也会缩短适用期或放大温湿度敏感性；实际窗口需由混合后黏度/转化和熟化性能建立。'
            ]
          },
          {
            type: 'formula',
            title: 'NCO/OH 当量比与异氰酸酯指数',
            formula: 'R_{NCO/OH} = \\frac{eq_{NCO}}{eq_{OH}}, I_{NCO} = \\frac{eq_{NCO}}{eq_{activeH}} \\times 100',
            description: 'R_NCO/OH 和 I_NCO 均无量纲；eq_activeH 是计算口径明确纳入的 OH、NH 等全部活泼氢当量。指数 100 表示在声明的当量、纯度和水分基准下化学计量相当，不保证实际完全固化；未受控水分仍会额外消耗 NCO'
          },
          {
            type: 'table',
            title: '性能、常见失效与测试入口',
            headers: ['维度', '典型长短板/失效', '研发测试入口'],
            rows: [
              ['粘接与柔韧', '对多种极性基材适应性和韧性较好；低表面能塑料仍可能需处理/底涂', '接触角/表面处理对照、剥离、拉伸剪切、弯折和 AF/CF'],
              ['反应与加工', '混合比错误、适用期超时、湿气副反应、深层欠固化或卷内气泡', 'NCO/OH 当量核算、NCO 滴定/FTIR、黏度-时间、放热、残余 NCO 和截面'],
              ['热与耐介质', '可通过硬段/网络提高耐热；过度交联会脆化，聚酯软段存在水解风险', 'DMA/DSC、凝胶/溶胀、热老化、湿热、水解与介质浸泡后粘接'],
              ['外观与迁移', '残溶、低分子迁移、黄变、雾度和熟化不足导致复合强度漂移', '残溶/萃取、色差/黄度/雾度、分时点剥离和可靠性后复测']
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '1K/2K 与水性/溶剂型/无溶剂是不同维度，不能混成一个分类轴。选型和放大必须同时注明包装反应机制、载体/固含、NCO/OH、湿气来源、适用期和熟化终点。'
          }
        ]
      }),
      reviewedArticle({
        id: 'adhesive-system-silicone',
        title: '硅胶体系地图',
        brief: '聚硅氧烷、加成/缩合固化与铂催化抑制',
        aliases: ['有机硅胶', 'Silicone PSA', '硅胶压敏胶'],
        keywords: ['聚硅氧烷', '加成型', '缩合型', 'Si-H', '铂催化抑制', '硅迁移'],
        sources: [
          SOURCE_LIBRARY.nollSilicones,
          SOURCE_LIBRARY.pociusAdhesion,
          SOURCE_LIBRARY.satasPsa
        ],
        applicability: {
          substrates: ['PET', 'PI', '玻璃', '金属', '硅橡胶/低表面能表面'],
          adhesiveSystems: ['加成型硅胶', '缩合型硅胶', '硅胶压敏胶', '有机硅灌封/密封'],
          processes: ['溶剂涂布与热固化', '1K 湿气缩合', '2K 加成固化', '底涂与表面处理'],
          limitations: [
            '硅胶的大类耐温/耐候优势不能替代具体树脂、填料、交联密度、残挥和界面设计验证',
            '加成型铂催化剂会受特定含硫、含磷、含氮、锡化合物等污染抑制，必须用真实接触材料做相容性对照'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'silicone-cure',
            title: '固化体系',
            reason: '查看现有加成/缩合固化入口'
          },
          {
            moduleId: 'materials',
            itemId: 'silicone-hightemp',
            title: '高温特性',
            reason: '查看热稳定性与失效风险入口'
          },
          {
            moduleId: 'testing',
            itemId: 'psa-peel',
            title: '剥离强度',
            reason: '查看目标基材上的粘接评价入口'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '硅胶以 Si-O-Si 主链和有机侧基为基础，链段柔顺、Tg 低、表面能低，常用于宽温、耐候和低表面能界面。硅树脂/线型聚硅氧烷比例、分子量、填料、增粘/底涂和交联共同决定初粘、剥离、内聚与迁移，不能仅凭“硅胶”判断性能。'
          },
          {
            type: 'table',
            title: '主要固化化学',
            headers: ['体系', '反应特征', '关键边界'],
            rows: [
              ['加成型', '乙烯基聚硅氧烷与 Si-H 交联剂在铂催化下氢硅化，理想反应不释放小分子副产物', '乙烯基/Si-H 当量、铂催化抑制、混合均匀和温度/时间；Si-H 与水或羟基杂质副反应可能放氢起泡'],
              ['缩合型', '硅醇与可水解交联剂在湿气/催化下缩合，可释放醇、酸或其他副产物', '湿气扩散、表干与深层固化、副产物排出、收缩、腐蚀/气味和储存密封'],
              ['过氧化物型/其他', '热分解自由基引发交联，可能产生挥发副产物并需后烘', '温度均匀、分解产物、厚膜残留、黄变和安全；不能套用加成型判据']
            ]
          },
          {
            type: 'list',
            title: '配方与工艺影响',
            items: [
              '提高硅树脂或交联常可增强内聚和耐热，但可能降低润湿、初粘和低温服帖；需结合胶厚与时间尺度验证。',
              '填料改善强度、触变或导热，也可能提高黏度/雾度、引入水分和铂抑制杂质，必须控制表面处理和批次纯度。',
              '底涂可连接高表面能基材与低表面能硅胶，但底涂涂量、干燥/水解、开放时间和迁移会决定界面耐久。',
              '低分子硅氧烷、未反应组分或硅油迁移可能污染相邻表面，造成后续印刷、贴合、OCA 光学或电接触风险。'
            ]
          },
          {
            type: 'table',
            title: '常见失效与测试入口',
            headers: ['现象', '优先排查', '测试入口'],
            rows: [
              ['表面发黏/欠固化', '铂催化抑制、Si-H/乙烯基比例、温度、混合死角或缩合湿气不足', '转化/萃取、凝胶分率、表面/截面硬度、分时点黏弹性'],
              ['气泡/空洞/气味', '缩合副产物、基材水分、混合卷气、厚膜排出路径和升温过快', '失重/挥发、截面观察、不同胶厚与温湿度固化对照'],
              ['AF 或底涂脱层', '清洁度、处理时效、底涂选择/干燥和硅迁移污染', '接触角、表面分析、剥离/剪切及 AF/CF 记录'],
              ['高温滑移或残胶', '网络不足、树脂/聚合物比例、胶厚、低分子迁移和实际载荷时间', 'DMA/流变、SAFT/持粘、热老化后剥离与残胶']
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '加成型与缩合型的催化、湿气需求、副产物和失效机理不同。更换离型膜、手套、清洗剂、颜料或底涂时，应把铂催化抑制和界面污染作为变更验证项目。'
          }
        ]
      }),
      reviewedArticle({
        id: 'adhesive-system-rubber-hotmelt',
        title: '橡胶与热熔压敏胶体系地图',
        brief: 'NR/SBC、增粘树脂、油与热加工老化',
        aliases: ['橡胶压敏胶', '热熔压敏胶', 'SBC HMPSA'],
        keywords: ['SBC 增粘树脂', 'SIS', 'SBS', 'SEBS', '增塑油', '物理交联', '热氧化'],
        sources: [
          SOURCE_LIBRARY.satasPsa,
          SOURCE_LIBRARY.skeistHandbook,
          SOURCE_LIBRARY.petrieHandbook
        ],
        applicability: {
          substrates: ['纸/纸板', 'PET/BOPP', 'PE/PP（需实际界面验证）', '无纺布', '金属与玻璃'],
          adhesiveSystems: ['天然橡胶/合成橡胶溶剂型 PSA', 'SIS/SBS/SEBS 热熔 PSA', '反应型或辐射后交联热熔 PSA'],
          processes: ['溶剂涂布', '热熔挤出/槽模涂布', '熔胶循环与过滤', '后交联'],
          limitations: [
            '橡胶/热熔覆盖天然橡胶、SBC 和多种后交联路线，温度性能与耐候性不能按产品名称一概而论',
            '增粘树脂和油的效果取决于其与橡胶相/苯乙烯相的相容和分配；软化点或添加量不能单独预测粘接性能'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'hmpsa-polymer',
            title: '基础聚合物',
            reason: '查看 SIS/SBS/SEBS 等热熔聚合物入口'
          },
          {
            moduleId: 'materials',
            itemId: 'hmpsa-tackifier',
            title: '增粘树脂',
            reason: '查看树脂类型与相容性入口'
          },
          {
            moduleId: 'testing',
            itemId: 'psa-tack',
            title: '初粘力',
            reason: '查看压敏胶快速润湿评价入口'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '橡胶压敏胶以天然橡胶、合成橡胶或苯乙烯嵌段共聚物（SBC）为弹性骨架，配合增粘树脂、增塑油、抗氧剂和必要的交联体系建立初粘、剥离与持粘。热熔描述无溶剂熔融加工方式，不等于单一化学结构；多数 SBC 热熔 PSA 依靠苯乙烯硬域形成可逆物理交联。'
          },
          {
            type: 'table',
            title: '基础聚合物及结构差异',
            headers: ['骨架', '结构/成膜', '典型优势与边界'],
            rows: [
              ['天然橡胶（NR）', '高分子量不饱和主链，常以素炼/溶液加工并配合化学交联', '初粘和内聚可调；不饱和键带来臭氧、UV 和热氧化敏感性'],
              ['SIS', '苯乙烯硬域 + 聚异戊二烯软段，热熔后冷却恢复物理交联', '常用于高初粘；软段不饱和，需关注热氧化、UV 和高温蠕变'],
              ['SBS', '苯乙烯硬域 + 聚丁二烯软段', '强度与成本平衡常见；不饱和软段的氧化/黄变风险需稳定化'],
              ['SEBS', 'SBS 软段氢化后形成较耐候的乙烯-丁烯段', '耐热氧和耐候通常改善，但增粘树脂相容、熔融黏度和成本需重新设计']
            ]
          },
          {
            type: 'list',
            title: '增粘树脂、增塑油与网络权衡',
            items: [
              '增粘树脂需与目标橡胶软段具有合适相容性并控制对硬域的影响；相分离、结晶或错误分配会造成雾度、脆化、渗油或粘性漂移。',
              '提高增粘树脂常能改善短时润湿和剥离耗散，但过量可能削弱物理交联、提高冷流或使低温变脆，趋势取决于树脂结构和 Tg。',
              '增塑油降低黏度和模量、改善加工与低温服帖，也会降低耐热/持粘并带来迁移、渗油、污染和气味风险。',
              '化学、UV/电子束或反应型后交联可提升高温内聚，但必须评估初粘损失、厚膜固化梯度和残余反应物。'
            ]
          },
          {
            type: 'table',
            title: '热熔加工与常见失效',
            headers: ['环节/现象', '优先机理', '测试与现场入口'],
            rows: [
              ['熔胶/输送', '温度过低导致黏度和压力高；温度或停留时间过高导致热氧化、断链、交联凝胶和颜色变深', '熔体黏度-温度、泵压、槽内停留时间、氧暴露、GPC/凝胶/色差'],
              ['过滤/模头条纹', '焦化物、凝胶、填料/树脂析出或局部过热', '过滤压差、滤渣分析、模头温度分布和停机再启动记录'],
              ['高温滑移/残胶', '物理交联软化、油/树脂迁移、分子量或后交联不足', 'DMA/流变、SAFT、静态剪切、热老化后剥离和残胶'],
              ['黄变/脆化/气味', '不饱和链和树脂氧化、抗氧体系耗尽或挥发组分累积', '热氧/UV 老化、黄度、挥发/气味、剥离与伸长保留率']
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '热熔“无溶剂”不代表无过程风险。温度、剪切、空气暴露和设备停留时间共同决定氧化与凝胶；开停机、夜间保温和回流死区必须纳入配方验证。'
          }
        ]
      }),
      reviewedArticle({
        id: 'adhesive-system-uv-oca',
        title: 'UV 固化胶与 OCA 产品形态',
        brief: '自由基/阳离子光固化及 OCA 化学边界',
        aliases: ['UV 胶', '光学透明胶', 'OCA 产品形态'],
        keywords: ['自由基光固化', '阳离子光固化', '氧阻聚', '暗固化', '后固化', 'OCA', '光学可靠性'],
        sources: [
          SOURCE_LIBRARY.schwalmUvCoatings,
          SOURCE_LIBRARY.fouassierPhotocuring,
          SOURCE_LIBRARY.astmD1003
        ],
        applicability: {
          substrates: ['玻璃', 'PET', 'PC/PMMA', '触控/显示模组', '光学膜'],
          adhesiveSystems: ['自由基丙烯酸 UV 胶', '阳离子环氧/乙烯基醚 UV 胶', '双固化体系', '丙烯酸/硅胶/PU 等 OCA'],
          processes: ['液态光学贴合', 'OCA 膜材制备与贴合', 'UV 聚合/交联', '后固化与可靠性老化'],
          limitations: [
            'UV 是能量触发的固化路线，OCA 是光学透明胶产品/应用形态；二者不是同一个化学分类',
            '光剂量、光谱、厚度、吸收/遮蔽、温度和氧/湿气条件共同决定转化，表面“已干”不能证明厚度方向完全固化'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'process',
            itemId: 'proc-uv',
            title: 'UV能量管理',
            reason: '查看辐照强度、剂量与设备过程入口'
          },
          {
            moduleId: 'testing',
            itemId: 'opt-trans',
            title: '透光率 & 雾度',
            reason: '查看 OCA 光学性能测试入口'
          },
          {
            moduleId: 'testing',
            itemId: 'rel-weather',
            title: '耐候性 (UV)',
            reason: '查看光老化可靠性入口'
          }
        ],
        sections: [
          {
            type: 'text',
            content: 'OCA 是光学透明胶产品/应用形态，要求透明、低雾度、贴合和可靠性；其化学基础可以是丙烯酸、硅胶、PU 或其他体系。UV 则是固化或聚合方式：OCA 可以在制造阶段经 UV 聚合后作为预成型胶膜，也可以在模组贴合后继续 UV/双重固化，因此不能把“UV/OCA”视为单一化学类别。'
          },
          {
            type: 'table',
            title: 'UV 固化机理边界',
            headers: ['机理', '反应特点', '主要风险与验证'],
            rows: [
              ['自由基', '常见于（甲基）丙烯酸酯，光引发后链增长/交联，速度快', '氧阻聚导致表面发黏和低转化；需评估光谱/剂量、惰化或胺协同、收缩、厚度方向转化和残余单体'],
              ['阳离子', '常见于环氧/乙烯基醚，光生酸引发开环或聚合', '通常不受同样的氧阻聚，但水分、碱性/亲核污染会抑制；可发生暗固化/后固化，速度和终点强依赖温度及配方'],
              ['双固化/混杂', '以 UV 建立初始强度，再由热、湿气或第二反应完成阴影区/深层固化', '需分别证明两套反应的转化、相容性和时间窗口，不能以表层 UV 结果替代阴影区终点']
            ]
          },
          {
            type: 'table',
            title: 'OCA 产品设计维度',
            headers: ['维度', '配方/工艺影响', '测试入口'],
            rows: [
              ['光学', '树脂/添加剂折射率匹配、相分离、微泡、颗粒、厚度和固化黄变决定透过率、雾度与黄度', '光谱透过率、雾度、黄度、折射率、显微/暗场和老化后复测'],
              ['贴合与应力', '胶层模量、厚度、松弛和流动决定台阶填充、脱泡、翘曲与 Mura 风险', 'DMA/蠕变、贴合窗口、气泡/台阶覆盖、尺寸和应力老化'],
              ['界面与可返修', '玻璃/ITO/塑料表面处理、底涂、离子污染和粘接增长决定 AF、腐蚀与返修残胶', '剥离/残胶、表面分析、离子/萃取物、湿热偏压（适用时）'],
              ['化学纯净度', '光引发剂/低聚物、残余单体、硅氧烷或增塑组分可能迁移、析气或污染显示/电极', '转化率、凝胶/萃取、GC/挥发、离子杂质和可靠性后外观']
            ]
          },
          {
            type: 'list',
            title: '常见失效的定位顺序',
            items: [
              '表面发黏先区分自由基氧阻聚、剂量/光谱不足、光引发剂失配和表面污染。',
              '阴影区或厚层软化需区分光穿透不足、阳离子抑制、双固化第二反应未完成和散热/温度不足。',
              '气泡与脱层需关联贴合真空/压力、被粘物析气、胶层模量/厚度、固化收缩和湿热界面变化。',
              '黄变、雾度或 Mura 需把光引发剂副产物、热史、相容性、离子/低分子迁移与机械应力分别设对照。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: 'OCA 的“透明”只是起点，不是化学体系。选型必须同时注明丙烯酸/硅胶/PU 等基础化学、UV 自由基/阳离子/双固化路径、产品形态、胶厚和光学/湿热/迁移可靠性。'
          }
        ]
      }),
      reviewedArticle({
        id: 'adhesive-system-selection',
        title: '胶黏剂条件化选型矩阵',
        brief: '按基材、工况、光学和制造约束分层初筛',
        aliases: ['胶水选型', '条件化选型矩阵', '胶黏剂体系比较'],
        keywords: ['基材', '温度', '光学', '耐候', '可移除', '固化/干燥', '迁移', '可靠性'],
        sources: [
          SOURCE_LIBRARY.pociusAdhesion,
          SOURCE_LIBRARY.petrieHandbook,
          SOURCE_LIBRARY.satasPsa
        ],
        applicability: {
          substrates: ['聚合物薄膜', '玻璃', '金属箔', '纸/无纺布', '多层涂层与功能表面'],
          adhesiveSystems: ['丙烯酸胶', 'PU 胶', '硅胶', '橡胶/热熔 PSA', 'UV 固化胶与 OCA 产品方案'],
          processes: ['新产品体系初筛', '替代料评估', '失效后的体系重选', '量产工艺匹配'],
          limitations: [
            '矩阵仅用于条件化初筛，不存在脱离基材、胶厚、工艺和寿命要求的万能排名',
            '同一化学家族内部差异可能大于家族之间差异，最终必须用候选牌号和实际构型完成验证'
          ]
        },
        relatedArticles: [
          {
            moduleId: 'materials',
            itemId: 'adhesive-system-acrylic',
            title: '丙烯酸胶体系地图',
            reason: '查看丙烯酸路线和调控变量'
          },
          {
            moduleId: 'materials',
            itemId: 'adhesive-system-pu',
            title: 'PU 聚氨酯胶体系地图',
            reason: '查看 PU 反应与加工边界'
          },
          {
            moduleId: 'materials',
            itemId: 'adhesive-system-silicone',
            title: '硅胶体系地图',
            reason: '查看硅胶固化与污染边界'
          },
          {
            moduleId: 'materials',
            itemId: 'adhesive-system-rubber-hotmelt',
            title: '橡胶与热熔压敏胶体系地图',
            reason: '查看 SBC 和热加工边界'
          },
          {
            moduleId: 'materials',
            itemId: 'adhesive-system-uv-oca',
            title: 'UV 固化胶与 OCA 产品形态',
            reason: '查看 UV 机理和 OCA 产品边界'
          }
        ],
        sections: [
          {
            type: 'text',
            content: '胶黏剂选型应先定义被粘物、使用环境、失效容忍和制造约束，再比较候选体系。不存在万能排名：丙烯酸、PU、硅胶、橡胶/热熔、UV 固化胶及不同化学基础的 OCA 产品方案都包含大量可调配方，表中只提供条件化初筛方向。'
          },
          {
            type: 'table',
            title: '八维需求定义',
            headers: ['维度', '必须问清的问题', '验证证据'],
            rows: [
              ['基材/表面', '材料牌号、处理面、粗糙/多孔、低表面能、涂层/离型剂和污染历史是什么', '表面分析/润湿、实际基材批次剥离、AF/CF 与老化后界面'],
              ['温度/时间尺度', '最低/最高/循环温度、载荷持续多久、贴合和拆除速率如何', 'DMA/TTS 初筛、低温贴合、高温持粘/SAFT、热循环后粘接'],
              ['光学', '透过率、雾度、黄度、折射率、Mura、气泡和厚度均匀要求是什么', '初始与老化后光谱/雾度/黄度、贴合外观和应力评价'],
              ['耐候/介质', 'UV、湿热、水解、氧化、化学品和户外寿命要求是什么', '组合老化、介质浸泡及力学/光学/外观保留率'],
              ['可移除/返修', '何时拆除、允许残胶或基材损伤吗、粘接是否随时间增长', '不同停放/老化/拆除速率下剥离、残胶和基材破坏'],
              ['固化/干燥', '产线能否处理溶剂/水、UV 阴影、湿气、2K 计量、热熔温度和熟化库存', '能量/温度/残留/转化、适用期、线速与厚度方向固化'],
              ['迁移/洁净', '低分子、硅、油、表面活性剂、残余单体、离子和析气容忍度如何', '萃取/挥发/离子、接触污染、光学或电性能可靠性'],
              ['可靠性/法规', '目标寿命、失效模式、食品/医疗/电子/EHS 与客户规范是什么', '风险对应的可靠性矩阵、材料声明、SDS/法规和量产变更控制']
            ]
          },
          {
            type: 'table',
            title: '体系方向的条件化初筛',
            headers: ['体系方向', '常见入选理由', '优先排除/验证风险'],
            rows: [
              ['丙烯酸', '透明、耐候和黏弹窗口可调，溶剂/水性/UV 路线丰富', '低表面能界面、高温蠕变、残余单体/表活/溶剂和交联-初粘权衡'],
              ['PU', '韧性、极性基材粘接、反应网络和复合应用', '水分副反应、计量/适用期、熟化、水解/黄变和残余 NCO'],
              ['硅胶', '宽温、耐候、低表面能表面及特殊洁净/生物相容牌号潜力', '铂抑制、底涂、低分子硅迁移、成本和后续重涂污染'],
              ['橡胶/热熔', '高初粘、快速无溶剂加工、纸品/标签和低表面能应用经验丰富', '高温蠕变、热氧化/UV、油/树脂迁移、熔胶停留和气味颜色'],
              ['UV 固化胶 / OCA 产品方案', '快速固化、液态光学贴合或预成型透明胶方案；OCA 仍需另注明基础化学', '阴影/厚层转化、氧阻聚或阳离子抑制、收缩、黄变、离子/析气和应力']
            ]
          },
          {
            type: 'list',
            title: '从初筛到定型',
            items: [
              '把不可妥协的基材、温度、光学、可靠性和法规条件先设为淘汰门槛，再比较工艺与成本。',
              '每个化学家族至少选两个结构不同的候选，避免把单一牌号失败误判为整个体系不适用。',
              '使用实际胶厚、基材批次、表面处理、贴合/固化和老化条件做小试；同时记录数值与 AF/CF/残胶。',
              '中试验证泵送/过滤/模头、干燥或固化、卷绕熟化和停机再启动，再冻结原料规格与过程窗口。',
              '量产变更需重查迁移、光学、可靠性和失效模式，不能只用初始剥离力放行。'
            ]
          },
          {
            type: 'tip',
            tipType: 'warning',
            content: '该矩阵只作条件化初筛，不存在万能排名或对所有产品适用的单一阈值。最终决策必须落到具体牌号、实际层构、制造窗口和目标寿命证据。'
          }
        ]
      })
    ]
  }
]

module.exports = {
  categories,
  details: {},
  reviewedArticle,
  SOURCE_LIBRARY
}
