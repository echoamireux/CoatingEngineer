const { initTheme } = require('../../../utils/common')
const { getSearchText } = require('../utils/content-schema')
const {
  getEntries,
  deleteEntry,
  serializeExportPackage,
  previewImport,
  applyImport,
  MAX_IMPORT_BYTES,
  MAX_ENTRIES
} = require('../utils/custom-knowledge')

function formatUpdatedAt(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${date.getFullYear()}/${month}/${day} ${hour}:${minute}`
}

Page({
  data: {
    theme: 'dark',
    statusBarHeight: 44,
    maxEntries: MAX_ENTRIES,
    entries: [],
    filteredEntries: [],
    categories: ['全部'],
    selectedCategory: '全部',
    searchKeyword: '',
    showDeleteConfirm: false,
    deleteTarget: null,
    showImportPreview: false,
    importSourceName: '',
    importStrategy: 'duplicate',
    importSummary: {
      ok: false,
      total: 0,
      added: 0,
      conflicts: 0,
      errors: 0,
      errorMessages: [],
      conflictTitles: []
    },
    showOverwriteConfirm: false
  },

  onLoad() {
    initTheme(this)
    const windowInfo = wx.getWindowInfo()
    this.setData({ statusBarHeight: windowInfo.statusBarHeight || 44 })
  },

  onShow() {
    initTheme(this)
    this.loadEntries()
  },

  loadEntries() {
    const entries = getEntries().map(entry => ({
      ...entry,
      updatedDisplay: formatUpdatedAt(entry.updatedAt)
    }))
    const categories = ['全部'].concat(Array.from(new Set(entries.map(entry => entry.category))))
    const selectedCategory = categories.includes(this.data.selectedCategory)
      ? this.data.selectedCategory
      : '全部'
    this.setData({ entries, categories, selectedCategory })
    this.applyFilters(entries, selectedCategory, this.data.searchKeyword)
  },

  applyFilters(entries, selectedCategory, keyword) {
    const query = String(keyword || '').trim().toLowerCase()
    const filteredEntries = entries.filter(entry => {
      if (selectedCategory !== '全部' && entry.category !== selectedCategory) return false
      return !query || getSearchText(entry).includes(query)
    })
    this.setData({ filteredEntries })
  },

  onSearchInput(e) {
    const searchKeyword = e.detail.value
    this.setData({ searchKeyword })
    this.applyFilters(this.data.entries, this.data.selectedCategory, searchKeyword)
  },

  clearSearch() {
    this.setData({ searchKeyword: '' })
    this.applyFilters(this.data.entries, this.data.selectedCategory, '')
  },

  selectCategory(e) {
    const selectedCategory = e.currentTarget.dataset.category
    this.setData({ selectedCategory })
    this.applyFilters(this.data.entries, selectedCategory, this.data.searchKeyword)
  },

  createEntry() {
    wx.navigateTo({ url: '/pages/handbook/custom-edit/index' })
  },

  editEntry(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/handbook/custom-edit/index?id=${encodeURIComponent(id)}` })
  },

  previewEntry(e) {
    const { id, title } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/handbook/detail/index?id=${encodeURIComponent(id)}&title=${encodeURIComponent(title)}&category=custom`
    })
  },

  requestDelete(e) {
    this.setData({
      showDeleteConfirm: true,
      deleteTarget: {
        id: e.currentTarget.dataset.id,
        title: e.currentTarget.dataset.title
      }
    })
  },

  cancelDelete() {
    this.setData({ showDeleteConfirm: false, deleteTarget: null })
  },

  confirmDelete() {
    const target = this.data.deleteTarget
    if (!target) return
    const result = deleteEntry(target.id)
    this.cancelDelete()
    if (!result.ok) {
      wx.showToast({ title: result.error || '删除失败', icon: 'none' })
      return
    }
    this.loadEntries()
    wx.showToast({ title: '已删除', icon: 'success' })
  },

  chooseExportMethod() {
    if (this.data.entries.length === 0) {
      wx.showToast({ title: '暂无可导出的知识', icon: 'none' })
      return
    }
    wx.showActionSheet({
      itemList: ['分享 JSON 文件', '复制 JSON 到剪贴板'],
      success: result => {
        if (result.tapIndex === 0) this.shareExportFile()
        if (result.tapIndex === 1) this.copyExportJson()
      }
    })
  },

  getExportJson() {
    try {
      return serializeExportPackage()
    } catch (error) {
      wx.showModal({
        title: '导出失败',
        content: error.message || '无法安全读取本地知识，请稍后重试',
        showCancel: false
      })
      return ''
    }
  },

  copyExportJson(options = {}) {
    const json = this.getExportJson()
    if (!json) return
    if (typeof wx.setClipboardData !== 'function') {
      wx.showToast({ title: '当前环境不支持剪贴板', icon: 'none' })
      return
    }
    wx.setClipboardData({
      data: json,
      success: () => {
        wx.showToast({ title: options.fallback ? '文件分享不可用，已复制' : 'JSON 已复制', icon: 'none' })
      },
      fail: () => wx.showToast({ title: '复制失败', icon: 'none' })
    })
  },

  shareExportFile() {
    const canWriteFile = typeof wx.getFileSystemManager === 'function' && wx.env && wx.env.USER_DATA_PATH
    if (!canWriteFile || typeof wx.shareFileMessage !== 'function') {
      this.copyExportJson({ fallback: true })
      return
    }
    const json = this.getExportJson()
    if (!json) return
    const fileName = `coating-knowledge-${Date.now()}.json`
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`
    wx.getFileSystemManager().writeFile({
      filePath,
      data: json,
      encoding: 'utf8',
      success: () => {
        wx.shareFileMessage({
          filePath,
          fileName,
          fail: () => this.copyExportJson({ fallback: true })
        })
      },
      fail: () => this.copyExportJson({ fallback: true })
    })
  },

  chooseImportMethod() {
    wx.showActionSheet({
      itemList: ['从聊天文件导入', '从剪贴板导入'],
      success: result => {
        if (result.tapIndex === 0) this.importFromFile()
        if (result.tapIndex === 1) this.importFromClipboard()
      }
    })
  },

  importFromClipboard() {
    if (typeof wx.getClipboardData !== 'function') {
      wx.showToast({ title: '当前环境不支持剪贴板', icon: 'none' })
      return
    }
    wx.getClipboardData({
      success: result => this.prepareImport(result.data, '剪贴板'),
      fail: () => wx.showToast({ title: '读取剪贴板失败', icon: 'none' })
    })
  },

  importFromFile() {
    if (typeof wx.chooseMessageFile !== 'function' || typeof wx.getFileSystemManager !== 'function') {
      wx.showToast({ title: '文件导入不可用，可改用剪贴板', icon: 'none' })
      return
    }
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['json'],
      success: result => {
        const file = result.tempFiles && result.tempFiles[0]
        if (!file) return
        if (Number(file.size) > MAX_IMPORT_BYTES) {
          this.prepareInvalidImport(file.name || 'JSON 文件', [`导入文件不能超过 ${MAX_IMPORT_BYTES / 1024} KB`])
          return
        }
        wx.getFileSystemManager().readFile({
          filePath: file.path,
          encoding: 'utf8',
          success: readResult => this.prepareImport(readResult.data, file.name || 'JSON 文件'),
          fail: () => wx.showToast({ title: '文件读取失败', icon: 'none' })
        })
      }
    })
  },

  prepareImport(text, sourceName) {
    this._pendingImportText = String(text || '')
    const preview = previewImport(this._pendingImportText)
    this.setData({
      showImportPreview: true,
      importSourceName: sourceName,
      importStrategy: 'duplicate',
      importSummary: {
        ok: preview.ok,
        total: preview.counts.total,
        added: preview.counts.added,
        conflicts: preview.counts.conflicts,
        errors: preview.errors.length,
        errorMessages: preview.errors.slice(0, 20),
        conflictTitles: preview.ok ? preview.conflicts.slice(0, 10).map(entry => entry.title) : []
      }
    })
  },

  prepareInvalidImport(sourceName, errors) {
    this._pendingImportText = ''
    this.setData({
      showImportPreview: true,
      importSourceName: sourceName,
      importStrategy: 'duplicate',
      importSummary: {
        ok: false,
        total: 0,
        added: 0,
        conflicts: 0,
        errors: errors.length,
        errorMessages: errors,
        conflictTitles: []
      }
    })
  },

  changeImportStrategy(e) {
    this.setData({ importStrategy: e.currentTarget.dataset.strategy })
  },

  closeImportPreview() {
    this._pendingImportText = ''
    this.setData({ showImportPreview: false })
  },

  confirmImport() {
    if (!this.data.importSummary.ok || !this._pendingImportText) return
    if (this.data.importStrategy === 'overwrite' && this.data.importSummary.conflicts > 0) {
      this.setData({ showOverwriteConfirm: true })
      return
    }
    this.executeImport()
  },

  cancelOverwrite() {
    this.setData({ showOverwriteConfirm: false })
  },

  confirmOverwrite() {
    this.setData({ showOverwriteConfirm: false })
    this.executeImport()
  },

  executeImport() {
    wx.showLoading({ title: '正在导入', mask: true })
    const result = applyImport(this._pendingImportText, this.data.importStrategy)
    wx.hideLoading()
    if (!result.ok) {
      const message = result.phase === 'restore'
        ? '导入失败且自动恢复失败，请勿继续编辑'
        : ((result.errors && result.errors[0]) || result.error || '导入失败')
      wx.showModal({ title: '导入失败', content: message, showCancel: false })
      return
    }
    this.closeImportPreview()
    this.loadEntries()
    const changed = result.added + result.duplicated + result.overwritten
    wx.showToast({ title: `已导入 ${changed} 条`, icon: 'success' })
  },

  preventBubble() {},

  goBack() {
    wx.navigateBack({ delta: 1 })
  }
})
