<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '../store/game'
import { useSettingsStore } from '../store/settings'
import { gameEngine } from '../logic/engine'

// 引入解耦后的功能模块
import WorldMap from '../components/WorldMap.vue'
import NPCCard from '../components/NPCCard.vue'
import PlayerStats from '../components/PlayerStats.vue'
import InventoryPanel from '../components/InventoryPanel.vue'
import ChatLog from '../components/ChatLog.vue'
import ChatInput from '../components/ChatInput.vue'
import NPCList from '../components/NPCList.vue'
import GameplayActions from '../components/GameplayActions.vue'
import LocationPanel from '../components/LocationPanel.vue'

const game = useGameStore()
const settings = useSettingsStore()

// 核心交互状态 (仅保留跨模块协调所需的状态)
const scrollContainer = ref(null)
const selectedNPC = ref(null)
const showNPCCard = ref(false)
const isFlipped = ref(false)
const npcCardPos = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const dragOffset = ref({ x: 0, y: 0 })

// 定义向上传递的系统事件
defineEmits(['back-to-menu', 'open-inventory', 'open-character', 'open-archive', 'open-settings', 'open-database'])

// 处理发送指令
const handleSend = async (input) => {
  await gameEngine.processAction(input)
}

// NPC 卡片交互逻辑
const openNPCCard = (npc, event) => {
  selectedNPC.value = npc
  isFlipped.value = false
  showNPCCard.value = true
  
  const rect = event.currentTarget.getBoundingClientRect()
  npcCardPos.value = { x: rect.right + 10, y: rect.top }
}

const closeNPCCard = () => {
  showNPCCard.value = false
}

const flipCard = (e) => {
  if (e.button === 2) return
  if (isDragging.value) return
  isFlipped.value = !isFlipped.value
}

const startDrag = (e) => {
  e.stopPropagation()
  isDragging.value = true
  dragOffset.value = {
    x: e.clientX - npcCardPos.value.x,
    y: e.clientY - npcCardPos.value.y
  }
  window.addEventListener('mousemove', onDrag)
  window.addEventListener('mouseup', stopDrag)
}

const onDrag = (e) => {
  if (!isDragging.value) return
  npcCardPos.value = {
    x: e.clientX - dragOffset.value.x,
    y: e.clientY - dragOffset.value.y
  }
}

const stopDrag = () => {
  setTimeout(() => { isDragging.value = false }, 50)
  window.removeEventListener('mousemove', onDrag)
  window.removeEventListener('mouseup', stopDrag)
}

const toggleTheme = () => {
  settings.updateSetting('theme', settings.theme === 'dark' ? 'light' : 'dark')
}

const themeClasses = computed(() => 'bg-black text-[#f9f4dc] font-ma-shan')
const panelClasses = computed(() => 'bg-[#1a1a1a] border-[#f9f4dc]/20 backdrop-blur-md')

const getAssetUrl = (path) => new URL(`../assets/${path}`, import.meta.url).href

onMounted(() => {
  if (scrollContainer.value?.scrollToBottom) {
    scrollContainer.value.scrollToBottom()
  }
})
</script>

<template>
  <div :class="['flex h-screen w-screen overflow-hidden transition-colors duration-500 relative', themeClasses]">
    <!-- 背景装饰 -->
    <div class="absolute inset-0 opacity-10 pointer-events-none z-0" :style="{ backgroundImage: `url(${getAssetUrl('picture/主界面背景图.jpeg')})` }" style="background-size: cover; background-position: center; filter: grayscale(1) contrast(1.2);"></div>

    <!-- 左侧区域 (15%) -->
    <div class="w-[15%] flex flex-col border-r border-[#f9f4dc]/10 p-4 space-y-4 z-10 relative" :class="panelClasses">
      <div class="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#f9f4dc]/30"></div>
      <div class="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#f9f4dc]/30"></div>

      <!-- NPC模块 (已拆分) -->
      <NPCList 
        :selected-npc-id="selectedNPC?.id"
        :show-card="showNPCCard"
        @select-npc="openNPCCard"
      />

      <!-- 玩法功能模块 (已拆分) -->
      <GameplayActions />

      <!-- 玩家角色信息模块 (已拆分) -->
      <div class="h-[50%] flex flex-col border-t border-[#f9f4dc]/10 pt-4">
        <PlayerStats @open-character="$emit('open-character')" />
      </div>
    </div>

    <!-- 中部区域 (65%) -->
    <div class="w-[65%] flex flex-col p-4 min-w-0 relative z-0">
      <!-- 主题切换按钮 -->
      <div class="absolute top-8 right-8 z-10">
        <button @click="toggleTheme" class="w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-inner border border-[#f9f4dc]/20 backdrop-blur-md bg-black/40 hover:border-[#2dd4bf]/50">
          <svg v-if="settings.theme === 'dark'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
        </button>
      </div>

      <!-- 聊天记录区域 (已拆分) -->
      <ChatLog ref="scrollContainer" />

      <!-- 聊天输入栏 (已拆分) -->
      <ChatInput @send="handleSend" />
    </div>

    <!-- 右侧区域 (20%) -->
    <div class="w-[20%] flex flex-col border-l border-[#f9f4dc]/10 p-6 space-y-6 z-10 relative" :class="panelClasses">
      <div class="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#f9f4dc]/30"></div>
      <div class="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#f9f4dc]/30"></div>

      <!-- 地图框模块 (已拆分) -->
      <WorldMap @enter-region="(r) => gameEngine.processAction(`前往${r.name}`)" />

      <!-- 日期和位置信息 (已拆分) -->
      <LocationPanel />

      <!-- 包裹栏模块 (已拆分) -->
      <InventoryPanel />

      <!-- 系统功能按钮 -->
      <div class="pt-6 border-t border-[#f9f4dc]/10 space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <button @click="$emit('open-archive')" class="py-3 rounded-lg border border-[#f9f4dc]/20 text-sm font-bold transition-all hover:bg-[#2dd4bf]/10 hover:text-[#2dd4bf] hover:border-[#2dd4bf]/30 bg-white/5 font-ma-shan tracking-widest">存档/读档</button>
          <button @click="$emit('open-settings')" class="py-3 rounded-lg border border-[#f9f4dc]/20 text-sm font-bold transition-all hover:bg-[#2dd4bf]/10 hover:text-[#2dd4bf] hover:border-[#2dd4bf]/30 bg-white/5 font-ma-shan tracking-widest">游戏设置</button>
          <button @click="$emit('open-database')" class="py-3 rounded-lg border border-[#f9f4dc]/20 text-sm font-bold transition-all hover:bg-[#2dd4bf]/10 hover:text-[#2dd4bf] hover:border-[#2dd4bf]/30 bg-white/5 font-ma-shan tracking-widest">万象百科</button>
          <button @click="$emit('back-to-menu')" class="py-3 rounded-lg border border-red-900/30 text-sm font-bold transition-all hover:bg-red-900/20 text-red-500 bg-white/5 font-ma-shan tracking-widest">退出主菜单</button>
        </div>
      </div>
    </div>

    <!-- 人物卡弹出窗口 (已拆分) -->
    <NPCCard
      v-if="showNPCCard && selectedNPC"
      :npc="selectedNPC"
      :is-flipped="isFlipped"
      :pos="npcCardPos"
      @close="closeNPCCard"
      @flip="flipCard"
      @start-drag="startDrag"
    />
  </div>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.pop-out-enter-active { transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
.pop-out-enter-from { transform: translateX(-50px) scale(0.9); opacity: 0; }
</style>