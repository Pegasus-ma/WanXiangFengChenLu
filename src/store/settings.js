import { defineStore } from 'pinia'

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    textSpeed: 50, // 毫秒/字
    volume: 80,
    theme: 'dark',
    fontSize: 'medium'
  }),
  
  actions: {
    updateSetting(key, value) {
      if (Object.prototype.hasOwnProperty.call(this.$state, key)) {
        this[key] = value
      }
    }
  }
})