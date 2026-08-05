const SUPPORTED_SECTION_TYPES = Object.freeze([
  'text',
  'table',
  'formula',
  'list',
  'tip',
  'diagram',
  'standard-card',
  'analysis-block',
  'custom-coating-window'
])

const APPLICABILITY_FIELDS = Object.freeze([
  'substrates',
  'adhesiveSystems',
  'processes',
  'testMethods',
  'conditions',
  'limitations'
])

const RELATED_ARTICLE_FIELDS = Object.freeze([
  'moduleId',
  'itemId',
  'title',
  'reason'
])

const SEARCH_EXCLUDED_KEYS = new Set([
  'formula',
  'icon',
  'mode',
  'symbol',
  'tagType',
  'tipType',
  'type',
  'url',
  'moduleId',
  'itemId'
])

function toStringArray(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter(item => typeof item === 'string' && item.trim())
    .map(item => item.trim())
}

function normalizeSources(value) {
  if (!Array.isArray(value)) return []

  return value.map(source => {
    const isObject = Boolean(source && typeof source === 'object' && !Array.isArray(source))
    const input = isObject ? source : {}
    const schemaErrors = []

    if (!isObject) schemaErrors.push('must be an object')
    ;['title', 'organization', 'documentId', 'edition', 'url', 'type'].forEach(field => {
      if (input[field] !== undefined && typeof input[field] !== 'string') {
        schemaErrors.push(`${field} must be a string`)
      }
    })
    if (input.year !== undefined && !['string', 'number'].includes(typeof input.year)) {
      schemaErrors.push('year must be a string or number')
    }

    return {
      title: typeof input.title === 'string' ? input.title.trim() : '',
      organization: typeof input.organization === 'string' ? input.organization.trim() : '',
      documentId: typeof input.documentId === 'string' ? input.documentId.trim() : '',
      edition: typeof input.edition === 'string' ? input.edition.trim() : '',
      year: ['string', 'number'].includes(typeof input.year) ? input.year : '',
      url: typeof input.url === 'string' ? input.url.trim() : '',
      type: typeof input.type === 'string' ? input.type.trim() : 'reference',
      _schemaErrors: schemaErrors
    }
  })
}

function normalizeApplicability(value) {
  const isObject = Boolean(value && typeof value === 'object' && !Array.isArray(value))
  const source = isObject ? value : {}
  const schemaErrors = []
  if (value !== undefined && value !== null && !isObject) {
    schemaErrors.push('must be an object')
  }

  const result = APPLICABILITY_FIELDS.reduce((normalized, field) => {
    if (source[field] !== undefined && !Array.isArray(source[field])) {
      schemaErrors.push(`${field} must be an array`)
    } else if (Array.isArray(source[field]) && source[field].some(item => (
      typeof item !== 'string' || !item.trim()
    ))) {
      schemaErrors.push(`${field} must contain non-empty strings`)
    }
    normalized[field] = toStringArray(source[field])
    return normalized
  }, {})

  result._schemaErrors = schemaErrors
  return result
}

function normalizeRelatedArticles(value) {
  if (value === undefined) {
    return { items: [], schemaErrors: [] }
  }

  if (!Array.isArray(value)) {
    return {
      items: [],
      schemaErrors: [{ index: null, message: 'must be an array' }]
    }
  }

  const schemaErrors = []
  const items = value.map((relatedArticle, index) => {
    const isObject = Boolean(
      relatedArticle &&
      typeof relatedArticle === 'object' &&
      !Array.isArray(relatedArticle)
    )
    const input = isObject ? relatedArticle : {}

    if (!isObject) {
      schemaErrors.push({ index, message: 'must be an object' })
    }
    Object.keys(input).forEach(field => {
      if (!RELATED_ARTICLE_FIELDS.includes(field)) {
        schemaErrors.push({ index, message: `has unsupported field: ${field}` })
      }
    })

    const normalized = RELATED_ARTICLE_FIELDS.reduce((result, field) => {
      if (typeof input[field] !== 'string' || !input[field].trim()) {
        schemaErrors.push({ index, message: `${field} must be a non-empty string` })
      }
      result[field] = typeof input[field] === 'string' ? input[field].trim() : ''
      return result
    }, {})

    return normalized
  })

  return { items, schemaErrors }
}

function normalizeSection(section) {
  const source = section && typeof section === 'object'
    ? section
    : { type: 'invalid', content: String(section || '') }
  const type = typeof source.type === 'string' && source.type.trim()
    ? source.type.trim()
    : 'invalid'

  return {
    ...source,
    type,
    isSupported: SUPPORTED_SECTION_TYPES.includes(type)
  }
}

function normalizeSections(value) {
  if (value === undefined) {
    return { items: [], schemaErrors: [] }
  }

  if (!Array.isArray(value)) {
    return {
      items: [],
      schemaErrors: ['must be an array']
    }
  }

  return {
    items: value.map(normalizeSection),
    schemaErrors: []
  }
}

/**
 * Normalize either a legacy summary/detail pair or an inline article item.
 * @param {object} input - Registry lookup context.
 * @returns {object} Stable article shape consumed by pages and search.
 */
function normalizeArticle({ moduleId, itemId, summary, detail }) {
  const item = summary && typeof summary === 'object' ? summary : {}
  const hasInlineSections = Object.prototype.hasOwnProperty.call(item, 'sections')
  const content = detail && typeof detail === 'object'
    ? detail
    : (hasInlineSections ? item : {})
  const title = item.title || item.term || content.title || itemId || ''
  const normalizedRelatedArticles = normalizeRelatedArticles(
    content.relatedArticles !== undefined
      ? content.relatedArticles
      : item.relatedArticles
  )
  const normalizedSections = normalizeSections(content.sections)

  return {
    id: itemId || item.id || '',
    moduleId: moduleId || '',
    title,
    brief: item.brief || item.definition || content.brief || '',
    aliases: toStringArray(content.aliases || item.aliases),
    keywords: toStringArray(content.keywords || item.keywords),
    revision: content.revision || item.revision || 1,
    reviewStatus: content.reviewStatus || item.reviewStatus || 'legacy-unreviewed',
    reviewedAt: content.reviewedAt || item.reviewedAt || '',
    sources: normalizeSources(content.sources || item.sources),
    applicability: normalizeApplicability(content.applicability || item.applicability),
    relatedArticles: normalizedRelatedArticles.items,
    _relatedArticleSchemaErrors: normalizedRelatedArticles.schemaErrors,
    sections: normalizedSections.items,
    _sectionSchemaErrors: normalizedSections.schemaErrors,
    rawSummary: item,
    rawDetail: content
  }
}

/**
 * Validate normalized article data. Reviewed articles use the strict
 * source/applicability contract; registry callers also enable it for inline
 * articles while legacy entries keep compatibility.
 * @param {object} article - Normalized article.
 * @param {object} [options] - Optional strict validation overrides.
 * @returns {{valid: boolean, errors: string[]}} Validation report.
 */
function validateArticle(article, options = {}) {
  const errors = []

  if (!article || typeof article !== 'object') {
    return { valid: false, errors: ['Article must be an object'] }
  }

  const strict = options.strict === true || (
    options.strict !== false &&
    article.reviewStatus &&
    article.reviewStatus !== 'legacy-unreviewed'
  )
  const requireSources = options.requireSources === true || strict
  const requireApplicability = options.requireApplicability === true || strict

  if (!article.id) errors.push('Article id is required')
  if (!article.moduleId) errors.push(`Article ${article.id || '<unknown>'} requires moduleId`)
  if (!article.title) errors.push(`Article ${article.id || '<unknown>'} requires title`)
  if (!Array.isArray(article.sections)) {
    errors.push(`Article ${article.id || '<unknown>'} sections must be an array`)
  } else {
    article.sections.forEach((section, index) => {
      if (!section.isSupported) {
        errors.push(`Article ${article.id} has unsupported section type at index ${index}: ${section.type}`)
      }
    })
  }
  ;(article._sectionSchemaErrors || []).forEach(error => {
    errors.push(`Article ${article.id || '<unknown>'} sections ${error}`)
  })

  let identifiableSourceCount = 0
  if (Array.isArray(article.sources)) {
    article.sources.forEach((source, index) => {
      if (!source || typeof source !== 'object') {
        errors.push(`Article ${article.id} source ${index} must be an object`)
        return
      }

      ;(source._schemaErrors || []).forEach(error => {
        errors.push(`Article ${article.id} source ${index} ${error}`)
      })

      const isInternalExperience = source.type === 'internal-experience'
      const hasIdentifier = Boolean(
        source.title || source.organization || source.documentId || isInternalExperience
      )
      if (!hasIdentifier) {
        errors.push(`Article ${article.id} source ${index} requires an identifier`)
      } else {
        identifiableSourceCount++
      }
    })
  } else {
    errors.push(`Article ${article.id || '<unknown>'} sources must be an array`)
  }
  if (requireSources && identifiableSourceCount === 0) {
    errors.push(`Article ${article.id || '<unknown>'} requires at least one source or internal experience marker`)
  }

  const applicability = article.applicability
  if (!applicability || typeof applicability !== 'object') {
    errors.push(`Article ${article.id || '<unknown>'} applicability must be an object`)
  } else {
    ;(applicability._schemaErrors || []).forEach(error => {
      errors.push(`Article ${article.id || '<unknown>'} applicability ${error}`)
    })
    APPLICABILITY_FIELDS.forEach(field => {
      if (!Array.isArray(applicability[field])) {
        errors.push(`Article ${article.id || '<unknown>'} applicability.${field} must be an array`)
      }
    })

    if (requireApplicability) {
      const scopeFields = APPLICABILITY_FIELDS.filter(field => field !== 'limitations')
      const hasScope = scopeFields.some(field => (
        Array.isArray(applicability[field]) && applicability[field].length > 0
      ))
      if (!hasScope) {
        errors.push(`Article ${article.id || '<unknown>'} requires at least one applicability scope`)
      }
      if (!Array.isArray(applicability.limitations) || applicability.limitations.length === 0) {
        errors.push(`Article ${article.id || '<unknown>'} requires applicability limitations`)
      }
    }
  }

  if (!Array.isArray(article.relatedArticles)) {
    errors.push(`Article ${article.id || '<unknown>'} relatedArticles must be an array`)
  }
  ;(article._relatedArticleSchemaErrors || []).forEach(error => {
    const position = error.index === null ? '' : ` ${error.index}`
    errors.push(`Article ${article.id || '<unknown>'} related article${position} ${error.message}`)
  })

  return { valid: errors.length === 0, errors }
}

function collectReadableText(value, key, output, seen) {
  if (value === null || value === undefined) return
  if (typeof value === 'string') {
    if (!SEARCH_EXCLUDED_KEYS.has(key) && value.trim()) output.push(value.trim())
    return
  }
  if (typeof value !== 'object' || seen.has(value)) return

  seen.add(value)
  if (Array.isArray(value)) {
    value.forEach(item => collectReadableText(item, key, output, seen))
    return
  }

  Object.keys(value).forEach(childKey => {
    if (!SEARCH_EXCLUDED_KEYS.has(childKey)) {
      collectReadableText(value[childKey], childKey, output, seen)
    }
  })
}

function getSearchText(value) {
  const output = []
  collectReadableText(value, '', output, new Set())
  return output.join(' ').toLowerCase()
}

module.exports = {
  SUPPORTED_SECTION_TYPES,
  APPLICABILITY_FIELDS,
  RELATED_ARTICLE_FIELDS,
  normalizeSources,
  normalizeApplicability,
  normalizeRelatedArticles,
  normalizeSection,
  normalizeSections,
  normalizeArticle,
  validateArticle,
  getSearchText
}
