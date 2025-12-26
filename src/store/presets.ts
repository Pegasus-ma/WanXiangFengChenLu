import { defineStore } from 'pinia'

export interface Preset {
  id: string
  name: string
  systemPrompt: string    // 系统提示词
  worldDescription: string // 世界观描述
  aiName: string          // AI 角色名
  userName: string        // 玩家角色名
  contextLimit: number    // 上下文限制 (条数)
  isDefault: boolean
}

export interface PresetsState {
  currentPresetId: string
  presets: Preset[]
}

export const usePresetStore = defineStore('presets', {
  state: (): PresetsState => ({
    currentPresetId: 'default-cultivation',
    presets: [
      {
        id: 'default-cultivation',
        name: '修仙世界观',
        systemPrompt: '你是一个修仙世界的引导者，负责描述玩家的遭遇。你的语言风格应当古风、玄幻，充满仙侠气息。',
        worldDescription: '这是一个弱肉强食的修仙世界，灵气复苏，各大宗门林立。',
        aiName: '天道',
        userName: '道友',
        contextLimit: 20,
        isDefault: true
      }
    ]
  }),
  
  getters: {
    currentPreset: (state) => state.presets.find(p => p.id === state.currentPresetId) || state.presets[0]
  },
  
  actions: {
    addPreset(preset: Preset) {
      this.presets.push(preset)
    },
    
    updatePreset(id: string, updates: Partial<Preset>) {
      const index = this.presets.findIndex(p => p.id === id)
      if (index !== -1) {
        this.presets[index] = { ...this.presets[index], ...updates }
      }
    },
    
    selectPreset(id: string) {
      this.currentPresetId = id
    }
  }
})