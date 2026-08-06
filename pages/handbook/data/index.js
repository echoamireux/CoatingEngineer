const glossaryData = require('./glossary')
const materialsData = require('./materials')
const equipmentData = require('./equipment')
const processData = require('./process')
const coatingTheoryData = require('./coating-theory')
const testingData = require('./testing')
const troubleshootData = require('./troubleshoot')
const {
  normalizeArticle,
  validateArticle,
  getSearchText
} = require('../utils/content-schema')
const { getEntries: getCustomEntries } = require('../utils/custom-knowledge')

const handbookModules = Object.freeze([
  {
    id: 'glossary',
    title: '涂布名词库',
    description: '专业术语 / 快速查阅',
    icon: '📖',
    color: '#6366f1',
    unit: '词条',
    isWide: true,
    data: glossaryData
  },
  {
    id: 'materials',
    title: '材料科学',
    description: '胶黏剂 / 基材 / 界面化学',
    icon: '🧪',
    color: '#3b82f6',
    unit: '章',
    data: materialsData
  },
  {
    id: 'equipment',
    title: '设备硬件',
    description: '模头 / 供料 / 烘箱 / 辅助',
    icon: '⚙️',
    color: '#10b981',
    unit: '章',
    data: equipmentData
  },
  {
    id: 'process',
    title: '工艺控制',
    description: '干燥 / 涂布 / 固化 / 卷材',
    icon: '🎛️',
    color: '#f59e0b',
    unit: '章',
    data: processData
  },
  {
    id: 'coating-theory',
    title: '涂布技术',
    description: '狭缝 / 凹版 / 微凹 / 逗号',
    icon: '🔬',
    color: '#8b5cf6',
    unit: '技术',
    data: coatingTheoryData
  },
  {
    id: 'testing',
    title: '测试与质量',
    description: '流变 / 压敏胶 / 光学 / 可靠性',
    icon: '📊',
    color: '#ec4899',
    unit: '类别',
    categoryAliases: {
      adhesion: 'psa',
      rheology: 'fluid',
      dma: 'polymer-phys'
    },
    data: testingData
  },
  {
    id: 'troubleshoot',
    title: '缺陷诊断',
    description: '外观 / 干燥 / 性能缺陷',
    icon: '🛠️',
    color: '#ef4444',
    unit: '大类',
    data: troubleshootData
  }
])

function hashCategory(value) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

function getCustomHandbookModule() {
  const entries = getCustomEntries()
  const groups = entries.reduce((map, entry) => {
    if (!map[entry.category]) map[entry.category] = []
    map[entry.category].push(entry)
    return map
  }, Object.create(null))
  const categories = Object.keys(groups).sort((left, right) => left.localeCompare(right, 'zh-CN'))
    .map(category => ({
      id: `user-category-${hashCategory(category)}`,
      title: category,
      icon: '📝',
      items: groups[category]
    }))

  return {
    id: 'custom',
    title: '我的知识',
    description: entries.length > 0 ? '本地自定义 / 未审核' : '创建自己的研发知识',
    icon: '✍️',
    color: '#0f766e',
    unit: '篇',
    isWide: true,
    isUserCustom: true,
    data: { categories }
  }
}

function getHandbookModules() {
  return handbookModules.concat(getCustomHandbookModule())
}

function getHandbookModule(moduleId) {
  const builtInModule = handbookModules.find(module => module.id === moduleId)
  if (builtInModule) return builtInModule
  return moduleId === 'custom' ? getCustomHandbookModule() : null
}

function getModuleItems(module) {
  if (!module || !module.data || !Array.isArray(module.data.categories)) return []
  return module.data.categories.reduce((items, category) => {
    const categoryItems = Array.isArray(category.items) ? category.items : []
    return items.concat(categoryItems.map(item => ({ item, category })))
  }, [])
}

function getModuleCategory(moduleId, categoryId) {
  const module = getHandbookModule(moduleId)
  if (!module || !categoryId || !Array.isArray(module.data.categories)) return null

  const resolvedId = module.categoryAliases && module.categoryAliases[categoryId]
    ? module.categoryAliases[categoryId]
    : categoryId
  return (module.data.categories || []).find(category => category.id === resolvedId) || null
}

function getGlossaryTerms() {
  const module = getHandbookModule('glossary')
  return getModuleItems(module).map(entry => entry.item)
}

function getHandbookCards() {
  return getHandbookModules().map(module => {
    const count = module.id === 'glossary'
      ? getGlossaryTerms().length
      : (module.id === 'custom'
          ? getModuleItems(module).length
          : (module.data.categories || []).length)
    const description = module.id === 'glossary'
      ? `${count}+ ${module.description}`
      : module.description

    return {
      id: module.id,
      title: module.title,
      desc: description,
      icon: module.icon,
      color: module.color,
      unit: module.unit,
      isWide: module.isWide === true,
      isUserCustom: module.isUserCustom === true,
      count
    }
  })
}

function findGlossaryTerm(keyword) {
  if (!keyword) return null
  return getGlossaryTerms().find(term =>
    term.term === keyword ||
    term.title === keyword ||
    (term.term && term.term.includes(keyword))
  ) || null
}

/**
 * Resolve an article from a module's legacy details map or from one inline
 * category item that owns its sections and metadata.
 * @param {object} module - Registry module.
 * @param {string} itemId - Stable article ID.
 * @returns {object|null} Normalized article.
 */
function getArticleFromModule(module, itemId) {
  if (!module || module.id === 'glossary') return null

  const entry = getModuleItems(module).find(candidate => candidate.item.id === itemId)
  const detail = module.data.details && module.data.details[itemId]
  const hasInlineDetail = entry && Object.prototype.hasOwnProperty.call(entry.item, 'sections')
  if (!entry || (!detail && !hasInlineDetail)) return null

  return normalizeArticle({
    moduleId: module.id,
    itemId,
    summary: entry.item,
    detail
  })
}

function getArticle(moduleId, itemId) {
  return getArticleFromModule(getHandbookModule(moduleId), itemId)
}

function searchHandbook(keyword, options = {}) {
  const query = typeof keyword === 'string' ? keyword.trim().toLowerCase() : ''
  if (!query) return []

  const moduleId = options.moduleId || ''
  const limit = Number.isFinite(options.limit)
    ? Math.max(0, Math.floor(options.limit))
    : null
  const results = []

  getHandbookModules().forEach(module => {
    if (moduleId && module.id !== moduleId) return

    if (module.id === 'glossary') {
      getGlossaryTerms().forEach(term => {
        if (getSearchText(term).includes(query)) {
          results.push({
            type: 'term',
            id: term.id || term.term || term.title,
            title: term.term || term.title,
            desc: term.definition || term.brief || '',
            category: module.id,
            categoryTitle: module.title,
            data: term
          })
        }
      })
      return
    }

    getModuleItems(module).forEach(({ item, category }) => {
      const article = getArticleFromModule(module, item.id)
      const searchable = getSearchText({
        title: article ? article.title : item.title,
        brief: article ? article.brief : item.brief,
        aliases: article ? article.aliases : item.aliases,
        keywords: article ? article.keywords : item.keywords,
        categoryTitle: category.title,
        relatedArticles: article
          ? article.relatedArticles.map(relatedArticle => ({
            title: relatedArticle.title,
            reason: relatedArticle.reason
          }))
          : [],
        sections: article ? article.sections : []
      })

      if (searchable.includes(query)) {
        results.push({
          type: 'article',
          id: item.id,
          title: article ? article.title : item.title,
          desc: (article && article.brief) || item.brief || category.title,
          category: module.id,
          categoryTitle: module.title,
          isUserCustom: module.isUserCustom === true
        })
      }
    })
  })

  return limit === null ? results : results.slice(0, limit)
}

function getHandbookDataMap() {
  return handbookModules.reduce((map, module) => {
    map[module.id] = module.data
    return map
  }, {})
}

function validateHandbook(modules = handbookModules) {
  const errors = []
  const moduleIds = new Set()
  const globalItemIds = new Set()
  const articleTargets = new Set()
  const articles = []

  modules.forEach(module => {
    if (!module.id || moduleIds.has(module.id)) {
      errors.push(`Duplicate or missing module id: ${module.id || '<empty>'}`)
    }
    moduleIds.add(module.id)

    ;['title', 'description', 'icon', 'color', 'unit'].forEach(field => {
      if (!module[field]) errors.push(`Module ${module.id || '<unknown>'} requires ${field}`)
    })

    const categoryIds = new Set()
    const itemIds = new Set()
    const categories = module.data && module.data.categories
    if (!Array.isArray(categories)) {
      errors.push(`Module ${module.id} requires categories`)
      return
    }

    categories.forEach(category => {
      if (!category.id || categoryIds.has(category.id)) {
        errors.push(`Module ${module.id} has duplicate or missing category id: ${category.id || '<empty>'}`)
      }
      categoryIds.add(category.id)

      if (!Array.isArray(category.items)) {
        errors.push(`Module ${module.id} category ${category.id || '<unknown>'} requires items`)
        return
      }

      category.items.forEach(item => {
        if (!item.id || itemIds.has(item.id)) {
          errors.push(`Module ${module.id} has duplicate or missing item id: ${item.id || '<empty>'}`)
          return
        }
        itemIds.add(item.id)
        if (globalItemIds.has(item.id)) {
          errors.push(`Handbook item id is not globally unique: ${item.id}`)
        }
        globalItemIds.add(item.id)

        if (module.id !== 'glossary') {
          const article = getArticleFromModule(module, item.id)
          if (!article) {
            errors.push(`Module ${module.id} item ${item.id} has no detail`)
          } else {
            const validationOptions = module.isUserCustom
              ? { strict: false }
              : (Array.isArray(item.sections) ? { strict: true } : {})
            errors.push(...validateArticle(article, validationOptions).errors)
            articleTargets.add(`${module.id}/${item.id}`)
            articles.push(article)
          }
        }
      })
    })

    Object.keys(module.categoryAliases || {}).forEach(alias => {
      const targetId = module.categoryAliases[alias]
      if (!categoryIds.has(targetId)) {
        errors.push(`Module ${module.id} category alias ${alias} targets missing category: ${targetId}`)
      }
    })

    if (module.id !== 'glossary') {
      Object.keys(module.data.details || {}).forEach(detailId => {
        if (!itemIds.has(detailId)) {
          errors.push(`Module ${module.id} has orphan detail: ${detailId}`)
        }
      })
    }
  })

  articles.forEach(article => {
    article.relatedArticles.forEach(relatedArticle => {
      if (!relatedArticle.moduleId || !relatedArticle.itemId) return
      const target = `${relatedArticle.moduleId}/${relatedArticle.itemId}`
      if (!articleTargets.has(target)) {
        errors.push(`Article ${article.moduleId}/${article.id} related article target does not exist: ${target}`)
      }
    })
  })

  return { valid: errors.length === 0, errors }
}

module.exports = {
  handbookModules,
  getHandbookModules,
  getCustomHandbookModule,
  getHandbookModule,
  getModuleCategory,
  getHandbookCards,
  getHandbookDataMap,
  getGlossaryTerms,
  findGlossaryTerm,
  getArticleFromModule,
  getArticle,
  searchHandbook,
  validateHandbook
}
