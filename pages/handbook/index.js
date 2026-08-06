const { initTheme } = require('../../utils/common')
const {
  getHandbookCards,
  findGlossaryTerm,
  searchHandbook
} = require('./data/index')

Page({
  data: {
    theme: 'dark',
    searchKeyword: '',
    statusBarHeight: 44,

    categories: getHandbookCards(),

    // 搜索结果
    searchResults: [],

    // 词条弹窗相关
    showTermModal: false,
    currentTerm: {}
  },

  onLoad() {
    initTheme(this)
    const systemInfo = wx.getWindowInfo()
    this.setData({
      statusBarHeight: systemInfo.statusBarHeight || 44
    })
  },

  onShow() {
    initTheme(this)
    const categories = getHandbookCards()
    const searchResults = this.data.searchKeyword
      ? searchHandbook(this.data.searchKeyword)
      : []
    this.setData({ categories, searchResults })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  },

  onSearchInput(e) {
    const keyword = e.detail.value.trim().toLowerCase()
    this.setData({ searchKeyword: keyword })

    if (!keyword) {
      this.setData({ searchResults: [] })
      return
    }

    this.searchAll(keyword)
  },

  clearSearch() {
    this.setData({
      searchKeyword: '',
      searchResults: []
    })
  },

  // 全局搜索逻辑
  searchAll(keyword) {
    this.setData({ searchResults: searchHandbook(keyword) })
  },

  navigateToCategory(e) {
    const { id, title } = e.currentTarget.dataset
    if (id === 'custom') {
      wx.navigateTo({ url: '/pages/handbook/custom/index' })
      return
    }
    wx.navigateTo({
      url: `/pages/handbook/category/index?id=${id}&title=${encodeURIComponent(title)}`
    })
  },

  // 处理搜索结果点击
  handleResultClick(e) {
    const { type, id, title, category, index } = e.currentTarget.dataset

    if (type === 'term') {
      // 词条：显示弹窗
      const term = this.data.searchResults[index].data
      this.setData({
        currentTerm: term,
        showTermModal: true
      })
    } else {
      // 文章/分类：跳转到详情页
      // 注意：这里的 category 是模块id（如 coating-theory），详情页需要这个
      wx.navigateTo({
        url: `/pages/handbook/detail/index?id=${id}&title=${encodeURIComponent(title)}&category=${category}`
      })
    }
  },

  closeTermModal() {
    this.setData({ showTermModal: false })
  },

  // 点击相关术语 (Home Page)
  onRelatedTap(e) {
    const keyword = e.currentTarget.dataset.keyword
    if (!keyword) return

    const target = findGlossaryTerm(keyword)

    if (target) {
      this.setData({ currentTerm: target })
    } else {
      wx.showToast({ title: '暂无收录', icon: 'none' })
    }
  },

  navToModule(e) {
    const link = e.currentTarget.dataset.link
    if (!link || !link.id) return
    // 深度学习：跳转到对应模块的分类列表页，并带上 anchor
    let url = `/pages/handbook/category/index?id=${link.id}&title=${encodeURIComponent(link.title)}`
    if (link.anchor) {
      url += `&anchor=${link.anchor}`
    }
    wx.navigateTo({ url })
  }
})
