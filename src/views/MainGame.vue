<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { usePlayerStore } from '../store/player'
import { useGameStore } from '../store/game'

const player = usePlayerStore()
const game = useGameStore()

const userInput = ref('')
const scrollContainer = ref(null)

const scrollToBottom = async () => {
  await nextTick()
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
  }
}

const handleSend = () => {
  if (!userInput.value.trim() || game.isProcessing) return
  
  const input = userInput.value
  
  // 模拟 SillyTavern 的 Prompt 组装过程
  const finalPrompt = game.generateFinalPrompt(input)
  console.log('发送给 AI 的最终 Prompt 结构:', finalPrompt)
  
  game.addMessage('user', input)
  userInput.value = ''
  
  scrollToBottom()
  
  game.setProcessing(true)
  
  // 模拟 AI 响应
  setTimeout(() => {
    // 在实际项目中，这里会调用 API 并传入 finalPrompt
    game.addMessage('ai', `你决定执行: "${input}"。AI 正在思考接下来的剧情... (已根据预设和世界书组装 Prompt)`)
    game.setProcessing(false)
    scrollToBottom()
  }, 1000)
}

onMounted(() => {
  scrollToBottom()
})

defineEmits(['back-to-menu', 'open-inventory', 'open-character', 'open-archive', 'open-settings', 'open-database'])
</script>

<template>
  <div class="flex h-screen w-screen bg-game-base overflow-hidden">
    <!-- 左侧主交互区 -->
    <div class="flex flex-1 flex-col p-4 min-w-0">
      <!-- 文本显示区 -->
      <div 
        ref="scrollContainer"
        class="flex-1 rounded-lg bg-game-panel/50 p-6 shadow-inner overflow-y-auto scrollbar-thin scrollbar-thumb-game-accent/30 scrollbar-track-transparent"
      >
        <div class="space-y-6 max-w-3xl mx-auto">
          <div 
            v-for="(msg, index) in game.messages" 
            :key="index"
            :class="[
              'text-lg leading-relaxed animate-fade-in',
              msg.role === 'user' ? 'text-game-accent font-semibold' : 'text-gray-200'
            ]"
          >
            <span v-if="msg.role === 'user'" class="mr-2">❯</span>
            {{ msg.content }}
          </div>
          <div v-if="game.isProcessing" class="text-game-accent animate-pulse">
            AI 正在编织命运...
          </div>
        </div>
      </div>

      <!-- 输入区 -->
      <div class="mt-4 flex space-x-2 max-w-3xl mx-auto w-full">
        <input 
          v-model="userInput"
          @keyup.enter="handleSend"
          type="text" 
          :disabled="game.isProcessing"
          placeholder="输入你的行动，按回车发送..." 
          class="flex-1 rounded bg-game-panel border border-gray-700 p-4 focus:outline-none focus:border-game-accent transition-colors disabled:opacity-50"
        />
        <button 
          @click="handleSend"
          :disabled="game.isProcessing"
          class="rounded bg-game-accent px-8 py-2 font-bold transition-all hover:brightness-110 active:scale-95 disabled:grayscale"
        >
          发送
        </button>
      </div>
    </div>
    
    <!-- 右侧状态栏 -->
    <div class="w-72 border-l border-gray-800 bg-game-panel/80 p-6 flex flex-col">
      <div class="flex-1">
        <h2 class="mb-6 text-2xl font-bold border-b border-gray-700 pb-2 flex justify-between items-center cursor-pointer hover:text-game-accent transition-colors" @click="$emit('open-character')">
          <span>角色信息</span>
          <span class="text-xs bg-game-accent/20 text-game-accent px-2 py-1 rounded">LV.{{ player.level }}</span>
        </h2>
        
        <div class="space-y-6">
          <!-- 属性条 -->
          <div class="space-y-2">
            <div class="flex justify-between text-sm">
              <span>生命值 (HP)</span>
              <span>{{ player.hp }}/{{ player.maxHp }}</span>
            </div>
            <div class="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
              <div 
                class="h-full bg-red-500 transition-all duration-500" 
                :style="{ width: player.hpPercentage + '%' }"
              ></div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4 pt-4 border-t border-gray-800">
            <div class="text-center p-2 bg-black/20 rounded">
              <div class="text-gray-500 text-xs">力量</div>
              <div class="text-xl font-bold">{{ player.attributes.strength }}</div>
            </div>
            <div class="text-center p-2 bg-black/20 rounded">
              <div class="text-gray-500 text-xs">敏捷</div>
              <div class="text-xl font-bold">{{ player.attributes.agility }}</div>
            </div>
          </div>

          <!-- 背包简述 -->
          <div class="pt-4 border-t border-gray-800">
            <h3 class="text-sm font-bold text-gray-400 mb-2 flex justify-between items-center cursor-pointer hover:text-game-accent" @click="$emit('open-inventory')">
              <span>快捷背包</span>
              <span class="text-xs font-normal">查看全部 ></span>
            </h3>
            <div class="space-y-1">
              <div v-for="item in player.inventory.slice(0, 3)" :key="item.id" class="text-sm flex justify-between">
                <span>{{ item.name }}</span>
                <span class="text-game-accent">x{{ item.count }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-2">
        <button @click="$emit('open-archive')" class="w-full rounded bg-gray-800 py-2 text-sm hover:bg-gray-700 transition-colors">
          存档/读档
        </button>
        <button @click="$emit('open-database')" class="w-full rounded bg-[#2dd4bf]/10 border border-[#2dd4bf]/30 py-2 text-sm text-[#2dd4bf] hover:bg-[#2dd4bf]/20 transition-colors">
          万象百科
        </button>
        <button @click="$emit('open-settings')" class="w-full rounded bg-gray-800 py-2 text-sm hover:bg-gray-700 transition-colors">
          游戏设置
        </button>
        <button 
          @click="$emit('back-to-menu')"
          class="w-full rounded border border-red-900/30 py-2 text-sm text-red-400 hover:bg-red-900/20 transition-colors"
        >
          退出到主菜单
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>