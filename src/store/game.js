import { defineStore } from 'pinia'
import { useDatabaseStore } from './database'
import { usePresetStore } from './presets'

export const useGameStore = defineStore('game', {
  state: () => ({
    messages: [
      { role: 'system', content: '欢迎来到 AI 幻境。这是一个由 AI 驱动的文字冒险游戏...' }
    ],
    currentLocation: '新手村',
    currentMapLevel: 'world', // 'world' 或 'local'
    isProcessing: false,
    history: []
  }),
  
  actions: {
    // 组装最终发送给 AI 的 Prompt (SillyTavern 风格)
    generateFinalPrompt(userInput) {
      const db = useDatabaseStore()
      const presetStore = usePresetStore()
      const preset = presetStore.currentPreset
      
      // 1. 基础系统提示词
      let systemContent = `${preset.systemPrompt}\n\n当前世界背景: ${preset.worldDescription}\n`
      
      // 2. 世界书匹配 (扫描用户输入和最近的历史)
      const recentContext = this.messages.slice(-5).map(m => m.content).join(' ') + ' ' + userInput
      const matchedEntries = db.entries.filter(entry => {
        if (!entry.enabled || !entry.keys) return false
        return entry.keys.some(key => recentContext.includes(key))
      })
      
      // 按优先级排序并去重
      const sortedEntries = [...matchedEntries].sort((a, b) => (a.priority || 10) - (b.priority || 10))
      
      if (sortedEntries.length > 0) {
        systemContent += '\n[相关背景设定]:\n'
        sortedEntries.forEach(entry => {
          systemContent += `${entry.name}: ${entry.description}\n`
        })
      }
      
      // 3. 组装消息列表
      const finalMessages = [
        { role: 'system', content: systemContent },
        ...this.messages.slice(-preset.contextLimit)
      ]
      
      return finalMessages
    },

    addMessage(role, content) {
      const id = Date.now() + Math.random().toString(36).substr(2, 9)
      this.messages.push({ id, role, content })
      // 保持历史记录在一定范围内，防止内存占用过大
      if (this.messages.length > 100) {
        this.messages.shift()
      }
    },
    deleteMessage(id) {
      const index = this.messages.findIndex(m => m.id === id)
      if (index !== -1) {
        this.messages.splice(index, 1)
      }
    },
    updateMessage(id, newContent) {
      const msg = this.messages.find(m => m.id === id)
      if (msg) {
        msg.content = newContent
      }
    },
    setProcessing(status) {
      this.isProcessing = status
    },
    clearMessages() {
      this.messages = []
    }
  }
})