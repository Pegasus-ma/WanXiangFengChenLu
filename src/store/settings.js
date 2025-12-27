import { defineStore } from 'pinia'
import { storage } from '../utils/storage'

const SETTINGS_STORAGE_SLOT = 'system_settings'

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    textSpeed: 50, // 毫秒/字
    volume: 80,
    theme: 'dark',
    fontSize: 'medium'
  }),
  
  actions: {
    async init() {
      const saved = await storage.load(SETTINGS_STORAGE_SLOT)
      if (saved && saved.data) {
        this.$patch(saved.data)
      }
      
      this.$subscribe((_mutation, state) => {
        storage.save(SETTINGS_STORAGE_SLOT, state)
      })
    },
    updateSetting(key, value) {
      if (Object.prototype.hasOwnProperty.call(this.$state, key)) {
        this[key] = value
      }
    }
  }
})