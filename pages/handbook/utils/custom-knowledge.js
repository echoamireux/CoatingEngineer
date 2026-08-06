const STORAGE_KEY = 'handbook_custom_knowledge_v1'
const SNAPSHOT_KEY = 'handbook_custom_knowledge_snapshot_v1'
const SCHEMA_VERSION = 1
const MAX_IMPORT_BYTES = 512 * 1024
const MAX_ENTRIES = 200

const LIMITS = Object.freeze({
  id: 96,
  title: 80,
  category: 30,
  brief: 300,
  keywordCount: 20,
  keyword: 30,
  sectionCount: 12,
  sectionTitle: 80,
  text: 10000,
  listItemCount: 50,
  listItem: 300,
  formula: 1000,
  formulaDescription: 1000,
  tip: 2000
})

const ENTRY_FIELDS = Object.freeze([
  'id',
  'title',
  'category',
  'brief',
  'keywords',
  'sections',
  'reviewStatus',
  'revision',
  'createdAt',
  'updatedAt'
])

const PACKAGE_FIELDS = Object.freeze(['schemaVersion', 'exportedAt', 'entries'])
const STORE_FIELDS = Object.freeze(['schemaVersion', 'updatedAt', 'entries'])
const SECTION_FIELDS = Object.freeze({
  text: ['type', 'title', 'content'],
  list: ['type', 'title', 'items'],
  formula: ['type', 'title', 'formula', 'description'],
  tip: ['type', 'tipType', 'content']
})

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value))
}

function nowIso(now) {
  const value = typeof now === 'function' ? now() : (now === undefined ? Date.now() : now)
  return new Date(value).toISOString()
}

function getPlatform(platform) {
  if (platform) return platform
  return typeof wx !== 'undefined' ? wx : null
}

function emptyStore(now) {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: nowIso(now),
    entries: []
  }
}

function utf8ByteLength(value) {
  let bytes = 0
  const text = String(value || '')
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index)
    if (code < 0x80) {
      bytes += 1
    } else if (code < 0x800) {
      bytes += 2
    } else if (code >= 0xD800 && code <= 0xDBFF && index + 1 < text.length) {
      const next = text.charCodeAt(index + 1)
      if (next >= 0xDC00 && next <= 0xDFFF) {
        bytes += 4
        index++
      } else {
        bytes += 3
      }
    } else {
      bytes += 3
    }
  }
  return bytes
}

function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) {
    return false
  }
  const timestamp = Date.parse(value)
  if (!Number.isFinite(timestamp)) return false
  const canonical = value.includes('.') ? value : value.replace(/Z$/, '.000Z')
  return new Date(timestamp).toISOString() === canonical
}

function hasUnsafeControl(value) {
  return /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value)
}

function addUnknownFieldErrors(value, allowed, path, errors) {
  Object.keys(value).forEach(field => {
    if (!allowed.includes(field)) errors.push(`${path}包含不支持的字段：${field}`)
  })
}

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function validateOptionalTitle(section, path, errors) {
  if (section.title === undefined) return ''
  if (typeof section.title !== 'string') {
    errors.push(`${path}.title 必须是文本`)
    return ''
  }
  const title = section.title.trim()
  if (title.length > LIMITS.sectionTitle) {
    errors.push(`${path}.title 不能超过 ${LIMITS.sectionTitle} 个字符`)
  }
  if (hasUnsafeControl(title)) errors.push(`${path}.title 包含不支持的控制字符`)
  return title
}

function validateSection(section, index) {
  const path = `sections[${index}]`
  const errors = []
  if (!isPlainObject(section)) {
    return { valid: false, errors: [`${path} 必须是对象`], section: null }
  }

  const type = normalizeString(section.type)
  if (!Object.prototype.hasOwnProperty.call(SECTION_FIELDS, type)) {
    return { valid: false, errors: [`${path}.type 不受支持：${type || '<empty>'}`], section: null }
  }
  const allowedFields = SECTION_FIELDS[type]
  addUnknownFieldErrors(section, allowedFields, path, errors)

  const title = validateOptionalTitle(section, path, errors)
  let normalized
  if (type === 'text') {
    const content = normalizeString(section.content)
    if (!content) errors.push(`${path}.content 不能为空`)
    if (typeof section.content !== 'string') errors.push(`${path}.content 必须是文本`)
    if (content.length > LIMITS.text) errors.push(`${path}.content 不能超过 ${LIMITS.text} 个字符`)
    if (hasUnsafeControl(content)) errors.push(`${path}.content 包含不支持的控制字符`)
    normalized = { type, content }
    if (title) normalized.title = title
  } else if (type === 'list') {
    if (!Array.isArray(section.items)) {
      errors.push(`${path}.items 必须是数组`)
    }
    const rawItems = Array.isArray(section.items) ? section.items : []
    if (rawItems.length === 0) errors.push(`${path}.items 至少需要一项`)
    if (rawItems.length > LIMITS.listItemCount) {
      errors.push(`${path}.items 不能超过 ${LIMITS.listItemCount} 项`)
    }
    const items = rawItems.map((item, itemIndex) => {
      if (typeof item !== 'string' || !item.trim()) {
        errors.push(`${path}.items[${itemIndex}] 必须是非空文本`)
        return ''
      }
      const text = item.trim()
      if (text.length > LIMITS.listItem) {
        errors.push(`${path}.items[${itemIndex}] 不能超过 ${LIMITS.listItem} 个字符`)
      }
      if (hasUnsafeControl(text)) errors.push(`${path}.items[${itemIndex}] 包含不支持的控制字符`)
      return text
    })
    normalized = { type, items }
    if (title) normalized.title = title
  } else if (type === 'formula') {
    const formula = normalizeString(section.formula)
    const description = section.description === undefined ? '' : normalizeString(section.description)
    if (typeof section.formula !== 'string' || !formula) errors.push(`${path}.formula 不能为空`)
    if (formula.length > LIMITS.formula) errors.push(`${path}.formula 不能超过 ${LIMITS.formula} 个字符`)
    if (hasUnsafeControl(formula)) errors.push(`${path}.formula 包含不支持的控制字符`)
    if (section.description !== undefined && typeof section.description !== 'string') {
      errors.push(`${path}.description 必须是文本`)
    }
    if (description.length > LIMITS.formulaDescription) {
      errors.push(`${path}.description 不能超过 ${LIMITS.formulaDescription} 个字符`)
    }
    if (hasUnsafeControl(description)) errors.push(`${path}.description 包含不支持的控制字符`)
    if (!hasBalancedBraces(formula)) errors.push(`${path}.formula 的花括号不匹配`)
    normalized = { type, formula }
    if (title) normalized.title = title
    if (description) normalized.description = description
  } else {
    const content = normalizeString(section.content)
    const tipType = normalizeString(section.tipType) || 'info'
    if (typeof section.content !== 'string' || !content) errors.push(`${path}.content 不能为空`)
    if (!['info', 'warning'].includes(tipType)) {
      errors.push(`${path}.tipType 只能是 info 或 warning`)
    }
    if (content.length > LIMITS.tip) errors.push(`${path}.content 不能超过 ${LIMITS.tip} 个字符`)
    if (hasUnsafeControl(content)) errors.push(`${path}.content 包含不支持的控制字符`)
    normalized = { type, tipType, content }
  }

  return { valid: errors.length === 0, errors, section: normalized }
}

function validateCustomEntry(entry) {
  const errors = []
  if (!isPlainObject(entry)) {
    return { valid: false, errors: ['条目必须是对象'], entry: null }
  }
  addUnknownFieldErrors(entry, ENTRY_FIELDS, '条目', errors)

  const id = normalizeString(entry.id)
  const title = normalizeString(entry.title)
  const category = normalizeString(entry.category)
  const brief = normalizeString(entry.brief)
  if (typeof entry.id !== 'string' || !/^user:[A-Za-z0-9][A-Za-z0-9:_-]*$/.test(id)) {
    errors.push('id 必须以 user: 开头且只包含字母、数字、冒号、下划线或连字符')
  }
  if (id.length > LIMITS.id) errors.push(`id 不能超过 ${LIMITS.id} 个字符`)
  if (typeof entry.title !== 'string' || !title) errors.push('title 不能为空')
  if (title.length > LIMITS.title) errors.push(`title 不能超过 ${LIMITS.title} 个字符`)
  if (hasUnsafeControl(title)) errors.push('title 包含不支持的控制字符')
  if (typeof entry.category !== 'string' || !category) errors.push('category 不能为空')
  if (category.length > LIMITS.category) errors.push(`category 不能超过 ${LIMITS.category} 个字符`)
  if (hasUnsafeControl(category)) errors.push('category 包含不支持的控制字符')
  if (entry.brief !== undefined && typeof entry.brief !== 'string') errors.push('brief 必须是文本')
  if (brief.length > LIMITS.brief) errors.push(`brief 不能超过 ${LIMITS.brief} 个字符`)
  if (hasUnsafeControl(brief)) errors.push('brief 包含不支持的控制字符')

  if (!Array.isArray(entry.keywords)) errors.push('keywords 必须是数组')
  const rawKeywords = Array.isArray(entry.keywords) ? entry.keywords : []
  if (rawKeywords.length > LIMITS.keywordCount) {
    errors.push(`keywords 不能超过 ${LIMITS.keywordCount} 项`)
  }
  const keywords = rawKeywords.map((keyword, index) => {
    if (typeof keyword !== 'string' || !keyword.trim()) {
      errors.push(`keywords[${index}] 必须是非空文本`)
      return ''
    }
    const text = keyword.trim()
    if (text.length > LIMITS.keyword) errors.push(`keywords[${index}] 不能超过 ${LIMITS.keyword} 个字符`)
    if (hasUnsafeControl(text)) errors.push(`keywords[${index}] 包含不支持的控制字符`)
    return text
  })
  if (new Set(keywords).size !== keywords.length) errors.push('keywords 不能包含重复项')

  if (!Array.isArray(entry.sections)) errors.push('sections 必须是数组')
  const rawSections = Array.isArray(entry.sections) ? entry.sections : []
  if (rawSections.length === 0) errors.push('sections 至少需要一个章节')
  if (rawSections.length > LIMITS.sectionCount) {
    errors.push(`sections 不能超过 ${LIMITS.sectionCount} 个章节`)
  }
  const sections = rawSections.map((section, index) => {
    const report = validateSection(section, index)
    errors.push(...report.errors)
    return report.section
  }).filter(Boolean)
  const sectionTypes = sections.map(section => section.type)
  if (new Set(sectionTypes).size !== sectionTypes.length) {
    errors.push('sections 中每种章节类型最多出现一次')
  }

  if (entry.reviewStatus !== 'user-custom') errors.push('reviewStatus 必须是 user-custom')
  if (!Number.isInteger(entry.revision) || entry.revision < 1) errors.push('revision 必须是正整数')
  if (!isIsoDate(entry.createdAt)) errors.push('createdAt 必须是 ISO-8601 时间')
  if (!isIsoDate(entry.updatedAt)) errors.push('updatedAt 必须是 ISO-8601 时间')

  return {
    valid: errors.length === 0,
    errors,
    entry: {
      id,
      title,
      category,
      brief,
      keywords,
      sections,
      reviewStatus: 'user-custom',
      revision: entry.revision,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt
    }
  }
}

function hasBalancedBraces(formula) {
  let depth = 0
  for (let index = 0; index < formula.length; index++) {
    if (formula[index] === '{') depth++
    if (formula[index] === '}') depth--
    if (depth < 0) return false
  }
  return depth === 0
}

function parseKeywords(value) {
  const source = Array.isArray(value) ? value : String(value || '').split(/[，,、\n]/)
  const output = []
  source.forEach(item => {
    const keyword = normalizeString(item)
    if (keyword && !output.includes(keyword)) output.push(keyword)
  })
  return output
}

function parseListItems(value) {
  const source = Array.isArray(value) ? value : String(value || '').split(/\r?\n/)
  return source.map(normalizeString).filter(Boolean)
}

function buildSectionsFromForm(form) {
  const input = isPlainObject(form) ? form : {}
  const titles = isPlainObject(input.sectionTitles) ? input.sectionTitles : {}
  const sections = []
  const body = normalizeString(input.body)
  const listItems = parseListItems(input.listText !== undefined ? input.listText : input.listItems)
  const formula = normalizeString(input.formula)
  const formulaDescription = normalizeString(input.formulaDescription)
  const tip = normalizeString(input.tip)

  if (body) sections.push({ type: 'text', title: normalizeString(titles.text) || '正文', content: body })
  if (listItems.length > 0) sections.push({ type: 'list', title: normalizeString(titles.list) || '要点', items: listItems })
  if (formula) {
    const section = { type: 'formula', title: normalizeString(titles.formula) || '公式', formula }
    if (formulaDescription) section.description = formulaDescription
    sections.push(section)
  }
  if (tip) {
    sections.push({
      type: 'tip',
      tipType: input.tipType === 'warning' ? 'warning' : 'info',
      content: tip
    })
  }
  return sections
}

function validateCustomForm(form) {
  const input = isPlainObject(form) ? form : {}
  const fieldErrors = {}
  const title = normalizeString(input.title)
  const category = normalizeString(input.category)
  const brief = normalizeString(input.brief)
  const keywords = parseKeywords(input.keywordsText !== undefined ? input.keywordsText : input.keywords)
  const sections = buildSectionsFromForm(input)
  const rawListItems = parseListItems(input.listText !== undefined ? input.listText : input.listItems)

  if (!title) fieldErrors.title = '请输入知识标题'
  else if (title.length > LIMITS.title) fieldErrors.title = `标题不能超过 ${LIMITS.title} 个字符`
  if (!category) fieldErrors.category = '请输入分类'
  else if (category.length > LIMITS.category) fieldErrors.category = `分类不能超过 ${LIMITS.category} 个字符`
  if (brief.length > LIMITS.brief) fieldErrors.brief = `简介不能超过 ${LIMITS.brief} 个字符`
  if (keywords.length > LIMITS.keywordCount) fieldErrors.keywordsText = `关键词不能超过 ${LIMITS.keywordCount} 个`
  else if (keywords.some(keyword => keyword.length > LIMITS.keyword)) {
    fieldErrors.keywordsText = `单个关键词不能超过 ${LIMITS.keyword} 个字符`
  }
  if (normalizeString(input.body).length > LIMITS.text) fieldErrors.body = `正文不能超过 ${LIMITS.text} 个字符`
  if (rawListItems.length > LIMITS.listItemCount) fieldErrors.listText = `要点不能超过 ${LIMITS.listItemCount} 项`
  else if (rawListItems.some(item => item.length > LIMITS.listItem)) {
    fieldErrors.listText = `单条要点不能超过 ${LIMITS.listItem} 个字符`
  }
  const formula = normalizeString(input.formula)
  const formulaDescription = normalizeString(input.formulaDescription)
  if (formula.length > LIMITS.formula) fieldErrors.formula = `公式不能超过 ${LIMITS.formula} 个字符`
  else if (formula && !hasBalancedBraces(formula)) fieldErrors.formula = '公式中的花括号不匹配'
  if (formulaDescription && !formula) fieldErrors.formulaDescription = '填写公式说明前需先填写公式'
  else if (formulaDescription.length > LIMITS.formulaDescription) {
    fieldErrors.formulaDescription = `公式说明不能超过 ${LIMITS.formulaDescription} 个字符`
  }
  if (normalizeString(input.tip).length > LIMITS.tip) fieldErrors.tip = `注意事项不能超过 ${LIMITS.tip} 个字符`
  if (sections.length === 0) fieldErrors.sections = '正文、要点、公式或注意事项至少填写一项'

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    normalized: { title, category, brief, keywords, sections }
  }
}

function generateUserId(existingIds, options = {}) {
  const occupied = existingIds instanceof Set ? existingIds : new Set(existingIds || [])
  const timestamp = typeof options.now === 'function' ? options.now() : Date.now()
  const random = typeof options.random === 'function' ? options.random() : Math.random()
  const base = `user:${timestamp.toString(36)}-${Math.floor(random * 0xFFFFFF).toString(36)}`
  let id = base
  let suffix = 1
  while (occupied.has(id)) {
    id = `${base}-${suffix}`
    suffix++
  }
  return id
}

function entryToForm(entry) {
  const form = {
    title: entry ? entry.title : '',
    category: entry ? entry.category : '',
    brief: entry ? entry.brief : '',
    keywordsText: entry && Array.isArray(entry.keywords) ? entry.keywords.join('，') : '',
    body: '',
    listText: '',
    formula: '',
    formulaDescription: '',
    tip: '',
    tipType: 'info',
    sectionTitles: {}
  }
  ;(entry && Array.isArray(entry.sections) ? entry.sections : []).forEach(section => {
    if (section.type === 'text' && !form.body) {
      form.body = section.content
      form.sectionTitles.text = section.title || ''
    } else if (section.type === 'list' && !form.listText) {
      form.listText = section.items.join('\n')
      form.sectionTitles.list = section.title || ''
    } else if (section.type === 'formula' && !form.formula) {
      form.formula = section.formula
      form.formulaDescription = section.description || ''
      form.sectionTitles.formula = section.title || ''
    } else if (section.type === 'tip' && !form.tip) {
      form.tip = section.content
      form.tipType = section.tipType || 'info'
    }
  })
  return form
}

function readStoreResult(platform) {
  const adapter = getPlatform(platform)
  if (!adapter || typeof adapter.getStorageSync !== 'function') {
    return { ok: true, store: emptyStore() }
  }
  try {
    const value = adapter.getStorageSync(STORAGE_KEY)
    if (value === undefined || value === null || value === '') {
      return { ok: true, store: emptyStore() }
    }
    if (!isPlainObject(value) || value.schemaVersion !== SCHEMA_VERSION || !isIsoDate(value.updatedAt) || !Array.isArray(value.entries)) {
      return { ok: false, store: emptyStore(), error: '本地知识数据格式无效' }
    }
    const envelopeErrors = []
    addUnknownFieldErrors(value, STORE_FIELDS, '本地知识数据', envelopeErrors)
    if (envelopeErrors.length > 0) {
      return { ok: false, store: emptyStore(), error: envelopeErrors.join('；') }
    }
    const ids = new Set()
    const entries = []
    for (const input of value.entries) {
      const report = validateCustomEntry(input)
      if (!report.valid || ids.has(report.entry && report.entry.id)) {
        return { ok: false, store: emptyStore(), error: '本地知识条目无效或 ID 重复' }
      }
      ids.add(report.entry.id)
      entries.push(report.entry)
    }
    if (entries.length > MAX_ENTRIES) {
      return { ok: false, store: emptyStore(), error: `本地知识超过 ${MAX_ENTRIES} 条上限` }
    }
    const store = {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: value.updatedAt,
      entries
    }
    const exportShape = {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: store.updatedAt,
      entries
    }
    if (utf8ByteLength(JSON.stringify(exportShape)) > MAX_IMPORT_BYTES) {
      return { ok: false, store: emptyStore(), error: '本地知识数据超过容量上限' }
    }
    return { ok: true, store }
  } catch (error) {
    return { ok: false, store: emptyStore(), error: error.message || '本地知识读取失败' }
  }
}

function readStore(platform) {
  return readStoreResult(platform).store
}

function writeStore(entries, options = {}) {
  const adapter = getPlatform(options.platform)
  if (!adapter || typeof adapter.setStorageSync !== 'function') {
    throw new Error('当前环境不支持本地存储')
  }
  if (!Array.isArray(entries) || entries.length > MAX_ENTRIES) {
    throw new Error(`自定义知识不能超过 ${MAX_ENTRIES} 条`)
  }
  const ids = new Set()
  const normalizedEntries = entries.map((entry, index) => {
    const report = validateCustomEntry(entry)
    if (!report.valid) throw new Error(`第 ${index + 1} 条无效：${report.errors.join('；')}`)
    if (ids.has(report.entry.id)) throw new Error(`存在重复 ID：${report.entry.id}`)
    ids.add(report.entry.id)
    return report.entry
  })
  const store = {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: nowIso(options.now),
    entries: normalizedEntries
  }
  const exportShape = {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: store.updatedAt,
    entries: normalizedEntries
  }
  if (utf8ByteLength(JSON.stringify(exportShape)) > MAX_IMPORT_BYTES) {
    throw new Error(`本地知识总容量不能超过 ${MAX_IMPORT_BYTES / 1024} KB，请先导出并删除不常用条目`)
  }
  adapter.setStorageSync(STORAGE_KEY, store)
  return cloneJson(store)
}

function getEntries(options = {}) {
  return readStore(options.platform).entries
    .slice()
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
}

function getEntry(id, options = {}) {
  return getEntries(options).find(entry => entry.id === id) || null
}

function saveEntryFromForm(form, options = {}) {
  const formReport = validateCustomForm(form)
  if (!formReport.valid) return { ok: false, fieldErrors: formReport.fieldErrors }

  const storeResult = readStoreResult(options.platform)
  if (!storeResult.ok) return { ok: false, error: `无法安全读取原数据：${storeResult.error}` }
  const store = storeResult.store
  const current = options.id ? store.entries.find(entry => entry.id === options.id) : null
  if (options.id && !current) return { ok: false, error: '要编辑的知识条目不存在' }
  if (!current && store.entries.length >= MAX_ENTRIES) {
    return { ok: false, error: `自定义知识不能超过 ${MAX_ENTRIES} 条` }
  }

  const timestamp = nowIso(options.now)
  const id = current
    ? current.id
    : generateUserId(new Set(store.entries.map(entry => entry.id)), options)
  const entry = {
    id,
    title: formReport.normalized.title,
    category: formReport.normalized.category,
    brief: formReport.normalized.brief,
    keywords: formReport.normalized.keywords,
    sections: formReport.normalized.sections,
    reviewStatus: 'user-custom',
    revision: current ? current.revision + 1 : 1,
    createdAt: current ? current.createdAt : timestamp,
    updatedAt: timestamp
  }
  const entryReport = validateCustomEntry(entry)
  if (!entryReport.valid) return { ok: false, error: entryReport.errors.join('；') }

  const nextEntries = current
    ? store.entries.map(item => item.id === id ? entryReport.entry : item)
    : store.entries.concat(entryReport.entry)
  try {
    writeStore(nextEntries, options)
    return { ok: true, entry: entryReport.entry }
  } catch (error) {
    return { ok: false, error: error.message || '保存失败' }
  }
}

function deleteEntry(id, options = {}) {
  const storeResult = readStoreResult(options.platform)
  if (!storeResult.ok) return { ok: false, error: `无法安全读取原数据：${storeResult.error}` }
  const store = storeResult.store
  if (!store.entries.some(entry => entry.id === id)) return { ok: false, error: '知识条目不存在' }
  try {
    writeStore(store.entries.filter(entry => entry.id !== id), options)
    return { ok: true }
  } catch (error) {
    return { ok: false, error: error.message || '删除失败' }
  }
}

function createExportPackage(options = {}) {
  let entries = options.entries
  if (entries === undefined) {
    const storeResult = readStoreResult(options.platform)
    if (!storeResult.ok) {
      throw new Error(`无法安全读取原数据：${storeResult.error}`)
    }
    entries = storeResult.store.entries
      .slice()
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: nowIso(options.now),
    entries: cloneJson(entries)
  }
}

function serializeExportPackage(options = {}) {
  return JSON.stringify(createExportPackage(options), null, 2)
}

function validateImportPackage(value) {
  const errors = []
  if (!isPlainObject(value)) return { valid: false, errors: ['导入内容必须是 JSON 对象'], entries: [] }
  addUnknownFieldErrors(value, PACKAGE_FIELDS, '导入包', errors)
  if (value.schemaVersion !== SCHEMA_VERSION) errors.push(`不支持的 schemaVersion：${value.schemaVersion}`)
  if (!isIsoDate(value.exportedAt)) errors.push('exportedAt 必须是 ISO-8601 时间')
  if (!Array.isArray(value.entries)) errors.push('entries 必须是数组')
  const rawEntries = Array.isArray(value.entries) ? value.entries : []
  if (rawEntries.length > MAX_ENTRIES) errors.push(`单次导入不能超过 ${MAX_ENTRIES} 条`)

  const ids = new Set()
  const entries = rawEntries.map((entry, index) => {
    const report = validateCustomEntry(entry)
    report.errors.forEach(error => errors.push(`第 ${index + 1} 条：${error}`))
    if (report.entry && ids.has(report.entry.id)) errors.push(`第 ${index + 1} 条：文件内 ID 重复：${report.entry.id}`)
    if (report.entry) ids.add(report.entry.id)
    return report.entry
  }).filter(Boolean)
  return { valid: errors.length === 0, errors, entries }
}

function previewImport(source, options = {}) {
  const text = typeof source === 'string' ? source : JSON.stringify(source)
  if (utf8ByteLength(text) > MAX_IMPORT_BYTES) {
    return { ok: false, errors: [`导入文件不能超过 ${MAX_IMPORT_BYTES / 1024} KB`], counts: emptyImportCounts() }
  }

  let parsed
  try {
    parsed = typeof source === 'string' ? JSON.parse(source) : source
  } catch (error) {
    return { ok: false, errors: [`JSON 解析失败：${error.message}`], counts: emptyImportCounts() }
  }
  const report = validateImportPackage(parsed)
  if (!report.valid) return { ok: false, errors: report.errors, counts: emptyImportCounts() }

  const currentEntries = options.currentEntries || getEntries(options)
  const currentIds = new Set(currentEntries.map(entry => entry.id))
  const newEntries = report.entries.filter(entry => !currentIds.has(entry.id))
  const conflicts = report.entries.filter(entry => currentIds.has(entry.id))
  return {
    ok: true,
    errors: [],
    entries: report.entries,
    newEntries,
    conflicts,
    counts: {
      total: report.entries.length,
      added: newEntries.length,
      conflicts: conflicts.length,
      errors: 0,
      resultDuplicate: currentEntries.length + report.entries.length,
      resultOverwrite: currentEntries.length + newEntries.length
    }
  }
}

function emptyImportCounts() {
  return { total: 0, added: 0, conflicts: 0, errors: 1, resultDuplicate: 0, resultOverwrite: 0 }
}

function applyImport(source, strategy = 'duplicate', options = {}) {
  if (!['duplicate', 'overwrite'].includes(strategy)) {
    return { ok: false, phase: 'validate', errors: ['冲突策略无效'] }
  }
  const storeResult = readStoreResult(options.platform)
  if (!storeResult.ok) {
    return { ok: false, phase: 'read', error: `无法安全读取原数据：${storeResult.error}` }
  }
  const currentStore = storeResult.store
  const preview = previewImport(source, { ...options, currentEntries: currentStore.entries })
  if (!preview.ok) return { ok: false, phase: 'validate', errors: preview.errors }

  const resultCount = strategy === 'duplicate'
    ? preview.counts.resultDuplicate
    : preview.counts.resultOverwrite
  if (resultCount > MAX_ENTRIES) {
    return { ok: false, phase: 'validate', errors: [`导入后将超过 ${MAX_ENTRIES} 条上限`] }
  }

  const occupied = new Set(currentStore.entries.map(entry => entry.id))
  let nextEntries = currentStore.entries.slice()
  preview.newEntries.forEach(entry => {
    nextEntries.push(entry)
    occupied.add(entry.id)
  })
  if (strategy === 'overwrite') {
    const conflictsById = preview.conflicts.reduce((map, entry) => {
      map[entry.id] = entry
      return map
    }, Object.create(null))
    nextEntries = nextEntries.map(entry => conflictsById[entry.id] || entry)
  } else {
    preview.conflicts.forEach((entry, index) => {
      const timestamp = nowIso(options.now)
      const duplicate = {
        ...cloneJson(entry),
        id: generateUserId(occupied, {
          now: typeof options.now === 'function' ? options.now : () => Date.now() + index,
          random: options.random
        }),
        revision: 1,
        createdAt: timestamp,
        updatedAt: timestamp
      }
      occupied.add(duplicate.id)
      nextEntries.push(duplicate)
    })
  }

  const adapter = getPlatform(options.platform)
  if (!adapter || typeof adapter.setStorageSync !== 'function') {
    return { ok: false, phase: 'snapshot', error: '当前环境不支持本地存储' }
  }
  try {
    adapter.setStorageSync(SNAPSHOT_KEY, cloneJson(currentStore))
  } catch (error) {
    return { ok: false, phase: 'snapshot', error: error.message || '导入快照保存失败' }
  }

  try {
    const store = writeStore(nextEntries, options)
    return {
      ok: true,
      store,
      added: preview.newEntries.length,
      duplicated: strategy === 'duplicate' ? preview.conflicts.length : 0,
      overwritten: strategy === 'overwrite' ? preview.conflicts.length : 0
    }
  } catch (error) {
    try {
      adapter.setStorageSync(STORAGE_KEY, cloneJson(currentStore))
      return { ok: false, phase: 'write', error: error.message || '导入写入失败', restored: true }
    } catch (restoreError) {
      return {
        ok: false,
        phase: 'restore',
        error: error.message || '导入写入失败',
        restoreError: restoreError.message || '快照恢复失败',
        restored: false
      }
    }
  }
}

module.exports = {
  STORAGE_KEY,
  SNAPSHOT_KEY,
  SCHEMA_VERSION,
  MAX_IMPORT_BYTES,
  MAX_ENTRIES,
  LIMITS,
  utf8ByteLength,
  validateCustomEntry,
  validateCustomForm,
  buildSectionsFromForm,
  entryToForm,
  generateUserId,
  readStore,
  writeStore,
  getEntries,
  getEntry,
  saveEntryFromForm,
  deleteEntry,
  createExportPackage,
  serializeExportPackage,
  validateImportPackage,
  previewImport,
  applyImport
}
