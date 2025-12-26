import { defineStore } from 'pinia'

export interface Entry {
  id: string
  name: string
  description: string
  type: 'item' | 'equipment' | 'npc' | 'faction' | 'location' | 'lore'
  keys: string[]      // 触发关键词
  priority: number    // 优先级 (SillyTavern 风格)
  enabled: boolean    // 是否启用
  discoveredAt: number
}

export interface DatabaseState {
  entries: Entry[]
}

export const useDatabaseStore = defineStore('database', {
  state: (): DatabaseState => ({
    entries: []
  }),
  
  actions: {
    addEntry(entry: Omit<Entry, 'discoveredAt'>) {
      const exists = this.entries.find(e => e.id === entry.id)
      if (!exists) {
        this.entries.push({
          ...entry,
          discoveredAt: Date.now()
        })
      }
    },

    updateEntry(id: string, updates: Partial<Entry>) {
      const index = this.entries.findIndex(e => e.id === id)
      if (index !== -1) {
        this.entries[index] = { ...this.entries[index], ...updates }
      }
    },

    deleteEntry(id: string) {
      this.entries = this.entries.filter(e => e.id !== id)
    },
    
    importData(data: string) {
      try {
        const parsed = JSON.parse(data)
        if (Array.isArray(parsed)) {
          this.entries = parsed
          return true
        }
      } catch (e) {
        console.error('导入失败:', e)
      }
      return false
    },
    
    exportData() {
      return JSON.stringify(this.entries, null, 2)
    },
    
    clearDatabase() {
      this.entries = []
    }
  }
})