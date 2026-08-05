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
            title: 'Tg 调控理论',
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
            content: '凝胶分率是指定萃取条件下的不溶物质量分率；平衡溶胀反映网络抵抗溶剂混合的程度，需结合聚合物-溶剂相互作模型；有效交联密度则是对承担弹性的有效网链数密度的近似。凝胶分率不等于有效交联密度，高凝胶分率也不保证网络均匀或有效。'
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
            description: 'Δgmix 表示每摩尔参考格点/参考链段的混合 Gibbs 自由能，因此左右均为无量纲密度；φi 是体积分数（φ1 + φ2 = 1），Ni 是每分子占据的参考格点数，χ 是与参考体积、温度和组成相关的无量纲有效相互作参数。高分子量使组合熵项减小，小的相互作差异也可导致相分离'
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
            title: 'Tg 调控理论',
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
  }
]

module.exports = {
  categories,
  details: {},
  reviewedArticle,
  SOURCE_LIBRARY
}
