const { initTheme } = require('../../../utils/common')
const {
  LIMITS,
  getEntry,
  entryToForm,
  validateCustomForm,
  saveEntryFromForm
} = require('../utils/custom-knowledge')

function createEmptyForm() {
  return {
    title: '',
    category: '',
    brief: '',
    keywordsText: '',
    body: '',
    listText: '',
    formula: '',
    formulaDescription: '',
    tip: '',
    tipType: 'info',
    sectionTitles: {}
  }
}

Page({
  data: {
    theme: 'dark',
    statusBarHeight: 44,
    itemId: '',
    isEditing: false,
    isDirty: false,
    canSave: false,
    showPreview: false,
    showDiscardConfirm: false,
    limits: LIMITS,
    form: createEmptyForm(),
    errors: {},
    previewSections: []
  },

  onLoad(options) {
    initTheme(this)
    const windowInfo = wx.getWindowInfo()
    const itemId = options.id ? decodeURIComponent(options.id) : ''
    const entry = itemId ? getEntry(itemId) : null
    if (itemId && !entry) {
      wx.showToast({ title: '知识条目不存在', icon: 'none' })
      wx.navigateBack({ delta: 1 })
      return
    }
    const form = entry ? entryToForm(entry) : createEmptyForm()
    this.setData({
      statusBarHeight: windowInfo.statusBarHeight || 44,
      itemId,
      isEditing: Boolean(entry),
      form
    })
    this.validateForm()
  },

  onShow() {
    initTheme(this)
  },

  onFieldInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`form.${field}`]: value,
      isDirty: true
    })
    this.validateForm()
  },

  selectTipType(e) {
    this.setData({
      'form.tipType': e.currentTarget.dataset.type,
      isDirty: true
    })
    this.validateForm()
  },

  validateForm() {
    const report = validateCustomForm(this.data.form)
    this.setData({
      errors: report.fieldErrors,
      canSave: report.valid,
      previewSections: report.normalized.sections
    })
    return report
  },

  togglePreview() {
    this.setData({ showPreview: !this.data.showPreview })
  },

  saveEntry() {
    const report = this.validateForm()
    if (!report.valid) {
      wx.showToast({ title: '请先修正标红字段', icon: 'none' })
      return
    }
    const result = saveEntryFromForm(this.data.form, { id: this.data.itemId || undefined })
    if (!result.ok) {
      if (result.fieldErrors) this.setData({ errors: result.fieldErrors })
      wx.showToast({ title: result.error || '保存失败', icon: 'none' })
      return
    }
    this.setData({ isDirty: false, itemId: result.entry.id })
    wx.showToast({ title: this.data.isEditing ? '已更新' : '已保存', icon: 'success' })
    wx.navigateBack({ delta: 1 })
  },

  goBack() {
    if (this.data.isDirty) {
      this.setData({ showDiscardConfirm: true })
      return
    }
    wx.navigateBack({ delta: 1 })
  },

  cancelDiscard() {
    this.setData({ showDiscardConfirm: false })
  },

  confirmDiscard() {
    this.setData({ showDiscardConfirm: false, isDirty: false })
    wx.navigateBack({ delta: 1 })
  }
})
