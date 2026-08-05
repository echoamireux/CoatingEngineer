const { initTheme } = require('../../../utils/common')
const {
  getHandbookModule,
  getModuleCategory,
  findGlossaryTerm,
  searchHandbook
} = require('../data/index')

Page({
  data: {
    theme: 'dark',
    categoryId: '',
    title: '',
    showSearch: true,
    searchKeyword: '',
    loading: true,
    subcategories: [],
    terms: [],
    searchResults: [],
    filteredTerms: [],
    showTermModal: false,
    currentTerm: {},
    scrollToId: '',
    statusBarHeight: 44
  },

  onLoad(options) {
    initTheme(this)
    const { id, title, anchor } = options
    this.setData({
      categoryId: id,
      title: decodeURIComponent(title || '')
    })
    this.loadCategoryData(id, anchor)

    // 获取状态栏高度
    const systemInfo = wx.getWindowInfo()
    this.setData({
      statusBarHeight: systemInfo.statusBarHeight || 44
    })
  },

  onShow() {
    initTheme(this)
  },

  loadCategoryData(categoryId, anchor) {
    const module = getHandbookModule(categoryId)
    if (!module) {
      this.setData({ loading: false })
      return
    }
    const data = module.data

    // 名词库: 无论结构如何，始终开启搜索
    if (categoryId === 'glossary') {
      this.setData({
        // 名词库按分类列表渲染；扁平 terms 列表会让同一批词条再次出现。
        terms: [],
        subcategories: data.categories || [],
        filteredTerms: [],
        showSearch: true,
        loading: false
      })
    }
    // 其他分类: 默认隐藏搜索，除非以后有需求
    else if (data.categories) {
      let displayCategories = data.categories

      // 核心逻辑：如果有 anchor (过滤模式)，只显示该分类
      if (anchor) {
        const selectedCategory = getModuleCategory(categoryId, anchor)
        displayCategories = selectedCategory ? [selectedCategory] : []
        // 自动修正标题：如果找到了对应的分类，让页面标题变成该分类的标题
        if (displayCategories.length > 0) {
           wx.setNavigationBarTitle({ title: displayCategories[0].title })
           this.setData({ title: displayCategories[0].title })
        }
      }

      this.setData({
        subcategories: displayCategories,
        showSearch: false,
        loading: false
      })
    }
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  },

  goHome() {
    const pages = getCurrentPages()
    const handbookIndex = pages.findIndex(p => p.route.includes('pages/handbook/index'))

    if (handbookIndex > -1) {
      const delta = pages.length - 1 - handbookIndex
      wx.navigateBack({ delta: delta })
    } else {
      wx.redirectTo({
        url: '/pages/handbook/index'
      })
    }
  },



  // 统一搜索逻辑：仅限当前分类
  onSearchInput(e) {
    const keyword = e.detail.value.trim().toLowerCase()

    // 如果关键词为空，清空搜索结果
    if (!keyword) {
      this.setData({
        searchKeyword: '',
        searchResults: [],
        filteredTerms: [] // Cleaning up old logic
      })
      return
    }

    this.setData({
      searchKeyword: keyword,
      scrollToId: 'top' // Utilizes scroll-into-view or scrollTop if bound
    })

    const results = searchHandbook(keyword, { moduleId: this.data.categoryId })
      .map(result => ({
        id: result.id,
        title: result.title,
        desc: result.desc || '暂无简介',
        originalData: result.data
      }))

    this.setData({
      searchResults: results
    })
  },

  clearSearch() {
    this.setData({ searchKeyword: '', filteredTerms: [], searchResults: [] })
  },

  showTermDetail(e) {
    const term = e.currentTarget.dataset.term
    this.setData({
      currentTerm: term,
      showTermModal: true
    })
  },

  closeTermModal() {
    this.setData({ showTermModal: false })
  },

  navigateToDetail(e) {
    const { id, title, category } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/handbook/detail/index?id=${id}&title=${encodeURIComponent(title)}&category=${category}`
    })
  },

  // 点击相关术语 --> 无限跳转
  onRelatedTap(e) {
    const keyword = e.currentTarget.dataset.keyword
    if (!keyword) return

    // 1. 尝试在当前分类中查找
    let target = this.findTerm(keyword)

    // 2. 如果没找到，尝试在全局 Glossary 中查找 (需要引入全量数据)
    if (!target) {
       target = findGlossaryTerm(keyword)
    }

    if (target) {
      this.setData({ currentTerm: target })
    } else {
      wx.showToast({ title: '暂无收录', icon: 'none' })
    }
  },

  findTerm(keyword) {
    // 扁平查找 (terms)
    if (this.data.terms && this.data.terms.length > 0) {
      return this.data.terms.find(t =>
        t.term === keyword || (t.term && t.term.includes(keyword))
      )
    }
    // 分类查找 (subcategories)
    if (this.data.subcategories) {
      for (const cat of this.data.subcategories) {
        if (cat.items) {
          const found = cat.items.find(t =>
            t.term === keyword ||
            t.title === keyword ||
            (t.term && t.term.includes(keyword))
          )
          if (found) return found
        }
      }
    }
    return null
  },

  navToModule(e) {
    const link = e.currentTarget.dataset.link
    if (!link || !link.id) return

    // 深度学习：跳转到对应模块的分类列表页
    let url = `/pages/handbook/category/index?id=${link.id}&title=${encodeURIComponent(link.title)}`
    if (link.anchor) {
      url += `&anchor=${link.anchor}`
    }

    wx.navigateTo({
      url: url
    })
  }
})
