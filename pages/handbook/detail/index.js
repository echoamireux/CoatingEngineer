const { initTheme } = require('../../../utils/common')
const { getArticle } = require('../data/index')

Page({
  data: {
    theme: 'dark',
    category: '',
    itemId: '',
    title: '',
    sections: [],
    relatedArticles: [],
    isUserCustom: false,
    articleMeta: {
      sources: [],
      limitations: [],
      hasMetadata: false
    },
    statusBarHeight: 44
  },

  onLoad(options) {
    initTheme(this)
    const id = decodeURIComponent(options.id || '')
    const title = options.title || ''
    const category = options.category || ''
    this.setData({
      itemId: id,
      title: decodeURIComponent(title || ''),
      category: category
    })
    this.loadDetailData(category, id)

    // 获取状态栏高度
    const systemInfo = wx.getWindowInfo()
    this.setData({
      statusBarHeight: systemInfo.statusBarHeight || 44
    })
  },

  onShow() {
    initTheme(this)
    if (this._hasShown && this.data.category === 'custom' && this.data.itemId) {
      this.loadDetailData(this.data.category, this.data.itemId)
    }
    this._hasShown = true
  },

  loadDetailData(category, itemId) {
    const article = getArticle(category, itemId)
    if (!article) {
      console.warn('手册详情不存在:', category, itemId)
      return
    }

    const unsupported = article.sections.filter(section => !section.isSupported)
    if (unsupported.length > 0) {
      console.warn('手册包含未支持的章节类型:', category, itemId, unsupported.map(section => section.type))
    }

    const limitations = article.applicability.limitations || []
    const sourceKeyCounts = Object.create(null)
    const sources = (article.sources || []).map((source, index) => {
      const identity = source.documentId || source.url || [
        source.title,
        source.organization,
        source.edition,
        source.year
      ].filter(Boolean).join('|') || (
        source.type === 'internal-experience' ? 'internal-experience' : ''
      )
      const occurrence = identity ? (sourceKeyCounts[identity] || 0) : 0
      if (identity) sourceKeyCounts[identity] = occurrence + 1

      return {
        ...source,
        displayTitle: source.title || source.organization || source.documentId || (
          source.type === 'internal-experience' ? '内部经验' : '未命名来源'
        ),
        renderKey: identity
          ? (occurrence === 0 ? identity : `${identity}#${occurrence}`)
          : `source-${index}`
      }
    })
    this.setData({
      title: article.title,
      sections: article.sections,
      relatedArticles: article.relatedArticles,
      isUserCustom: article.reviewStatus === 'user-custom',
      articleMeta: {
        sources,
        limitations,
        reviewStatus: article.reviewStatus,
        revision: article.revision,
        reviewedAt: article.reviewedAt,
        hasMetadata: sources.length > 0 || limitations.length > 0
      }
    })
  },

  navigateToRelatedArticle(e) {
    const { moduleId, itemId, title } = e.currentTarget.dataset
    if (!moduleId || !itemId || !title) return

    wx.navigateTo({
      url: `/pages/handbook/detail/index?id=${itemId}&title=${encodeURIComponent(title)}&category=${moduleId}`
    })
  },

  editCustomArticle() {
    if (!this.data.isUserCustom || !this.data.itemId) return
    wx.navigateTo({
      url: `/pages/handbook/custom-edit/index?id=${encodeURIComponent(this.data.itemId)}`
    })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  },

  goHome() {
    // 智能返回手册首页 (pages/handbook/index)
    const pages = getCurrentPages()
    const handbookIndex = pages.findIndex(p => p.route.includes('pages/handbook/index'))

    if (handbookIndex > -1) {
      // 如果栈中已有手册首页，则回退到该层级
      const delta = pages.length - 1 - handbookIndex
      wx.navigateBack({ delta: delta })
    } else {
      // 降级策略
      wx.redirectTo({
        url: '/pages/handbook/index'
      })
    }
  },


})
