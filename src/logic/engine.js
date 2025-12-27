/**
 * 游戏核心引擎模块
 * 负责处理 AI 交互逻辑、文本解析以及游戏流程控制
 * 
 * 架构设计：
 * 1. 抽象 AI 调用接口，方便未来切换不同的模型（Gemini, OpenAI, Local LLM）
 * 2. 集中处理 Prompt 组装逻辑
 * 3. 解析 AI 返回的结构化指令（如自动创建物品、更新好感度等）
 */

import { useGameStore } from '../store/game'
import { useDatabaseStore } from '../store/database'
import { usePlayerStore } from '../store/player'

export const gameEngine = {
  /**
   * 处理玩家输入并获取 AI 响应
   * @param {string} userInput 
   */
  async processAction(userInput) {
    const gameStore = useGameStore()
    const dbStore = useDatabaseStore()
    const playerStore = usePlayerStore()

    if (gameStore.isProcessing) return

    // 1. 记录玩家行为
    gameStore.addMessage('user', userInput)
    gameStore.setProcessing(true)

    try {
      // 2. 组装 Prompt (目前逻辑仍在 gameStore 中，未来可迁移至此处)
      const finalPrompt = gameStore.generateFinalPrompt(userInput)
      
      // 3. 调用 AI 接口 (此处为 Mock，未来可替换为真正的 API 调用)
      // const response = await aiService.chat(finalPrompt)
      const mockResponse = await this._mockAiCall(userInput)

      // 4. 解析 AI 返回的内容 (检查是否有结构化指令)
      const cleanText = this._parseInstructions(mockResponse)

      // 5. 记录 AI 响应
      gameStore.addMessage('ai', cleanText)
    } catch (error) {
      console.error('Engine Error:', error)
      gameStore.addMessage('system', '天道运行出现紊乱，请稍后再试。')
    } finally {
      gameStore.setProcessing(false)
    }
  },

  /**
   * 解析 AI 文本中的特殊指令
   * 示例格式: [CreateItem: 龙鳞剑 | 描述: ... | 属性: ...]
   */
  _parseInstructions(text) {
    // 简单的正则匹配示例
    const itemRegex = /\[CreateItem:\s*(.*?)\s*\|\s*描述:\s*(.*?)\s*\]/g
    let match
    let processedText = text

    while ((match = itemRegex.exec(text)) !== null) {
      const [fullMatch, name, description] = match
      
      // 自动存入万象百科
      const dbStore = useDatabaseStore()
      dbStore.addEntry({
        id: `ai_gen_${Date.now()}`,
        name: name,
        description: description,
        type: 'item',
        keys: [name],
        priority: 10,
        enabled: true
      })

      // 从显示文本中移除指令部分
      processedText = processedText.replace(fullMatch, `(你在冥冥中感应到了【${name}】的存在)`)
    }

    return processedText
  },

  /**
   * 模拟 AI 调用 (未来替换为真实接口)
   */
  async _mockAiCall(input) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (input.includes('寻找武器')) {
          resolve('你在山洞深处发现了一把散发着寒气的长剑。[CreateItem: 寒霜剑 | 描述: 剑身通体幽蓝，触之冰冷刺骨，似乎蕴含着极北之地的冰雪之力。]')
        } else {
          resolve(`你决定执行: "${input}"。周围的灵气随着你的动作微微波动...`)
        }
      }, 1000)
    })
  }
}