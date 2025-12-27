<script setup>
import { ref, nextTick, onMounted, watch, computed } from 'vue'
import { usePlayerStore } from '../store/player'
import { useGameStore } from '../store/game'
import { useSettingsStore } from '../store/settings'
import { gameEngine } from '../logic/engine'

const player = usePlayerStore()
const game = useGameStore()
const settings = useSettingsStore()

const userInput = ref('')
const scrollContainer = ref(null)
const activeInventoryTab = ref('bag') // 'bag' or 'ring'
const selectedNPC = ref(null)
const showNPCCard = ref(false)
const isFlipped = ref(false)
const npcCardPos = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const dragOffset = ref({ x: 0, y: 0 })

// 模拟玩家状态
const playerStatuses = ref([
  { id: 's1', name: '淋湿', type: 'debuff' },
  { id: 's2', name: '轻伤', type: 'debuff' }
])

// 古风抽象纯色图标 (SVG)
const gameplayIcons = {
  alchemy: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 10L30 30v10c0 20 20 40 20 40s20-20 20-40V30L50 10zM40 35h20v5H40v-5zM50 85c-5 0-10 5-10 10h20c0-5-5-10-10-10z"/></svg>`,
  forging: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M20 70h60v15H20zM30 30l40 10-10 20-40-10zM70 20l10 10-20 20-10-10z"/></svg>`,
  gathering: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 80c-10-10-30-10-30-40 0-15 10-25 30-30 20 5 30 15 30 30 0 30-20 30-30 40zM50 40c-5 0-10 5-10 10s5 10 10 10 10-5 10-10-5-10-10-10z"/></svg>`
}

// 模拟NPC数据
const nearbyNPCs = ref([
  { 
    id: 1, 
    name: '神秘乞丐', 
    relation: '中立', 
    title: '风尘奇人',
    sect: '散修',
    level: '筑基后期',
    appearance: '破旧的麻布衣衫遮不住他精悍的身躯，双目如电，似能洞察人心。',
    recentBehavior: '正在清风镇街角闭目养神，偶尔打量过往的行人。',
    description: '衣衫褴褛，眼神却深邃如潭，似乎在寻找着什么。',
    personality: '孤傲、古怪',
    hobbies: '烈酒、古籍',
    goals: '寻找失落的宗门秘宝',
    attributes: { strength: 12, constitution: 15, spirituality: 20, perception: 25, luck: 10, charisma: 5 }
  },
  { 
    id: 2, 
    name: '林家小姐', 
    relation: '友好', 
    title: '清风镇明珠',
    sect: '林家堡',
    level: '练气五层',
    appearance: '身着淡粉色罗裙，腰系翠玉，肤如凝脂，举手投足间尽显大家闺秀之气。',
    recentBehavior: '在客栈二楼凭窗远眺，眉宇间带着一丝淡淡的忧愁。',
    description: '林家家主的掌上明珠，天资聪颖，心地善良。',
    personality: '温柔、坚韧',
    hobbies: '刺绣、音律',
    goals: '摆脱家族联姻的命运',
    attributes: { strength: 5, constitution: 8, spirituality: 15, perception: 12, luck: 18, charisma: 25 }
  },
  { 
    id: 3, 
    name: '黑衣剑客', 
    relation: '敌对', 
    title: '冷面杀手',
    sect: '影杀阁',
    level: '金丹初期',
    appearance: '全身笼罩在黑袍之中，只露出一双冰冷无情的眼睛，背负一柄漆黑长剑。',
    recentBehavior: '潜伏在阴影之中，似乎在等待某个目标的出现。',
    description: '浑身散发着冰冷的杀气，手中的长剑从未离身。',
    personality: '冷酷、沉默',
    hobbies: '磨剑、杀戮',
    goals: '完成影杀阁下达的绝密任务',
    attributes: { strength: 28, constitution: 22, spirituality: 18, perception: 30, luck: 5, charisma: 8 }
  },
])

const scrollToBottom = async () => {
  await nextTick()
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
  }
}

watch(() => game.messages.length, () => {
  scrollToBottom()
})

const handleSend = async () => {
  if (!userInput.value.trim() || game.isProcessing) return
  const input = userInput.value
  userInput.value = ''
  await gameEngine.processAction(input)
}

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

const radarPath = computed(() => {
  if (!selectedNPC.value) return ''
  const attrs = selectedNPC.value.attributes
  const keys = ['strength', 'constitution', 'spirituality', 'perception', 'luck', 'charisma']
  const max = 40, center = 50, radius = 40
  const points = keys.map((key, i) => {
    const val = attrs[key]
    const angle = (Math.PI * 2 / 6) * i - Math.PI / 2
    const r = (val / max) * radius
    const x = center + r * Math.cos(angle)
    const y = center + r * Math.sin(angle)
    return `${x},${y}`
  })
  return `M ${points.join(' L ')} Z`
})

const getAssetUrl = (path) => new URL(`../assets/${path}`, import.meta.url).href

onMounted(() => {
  scrollToBottom()
})

defineEmits(['back-to-menu', 'open-inventory', 'open-character', 'open-archive', 'open-settings', 'open-database'])
</script>

<template>
  <div :class="['flex h-screen w-screen overflow-hidden transition-colors duration-500 relative', themeClasses]">
    <!-- 背景装饰 -->
    <div class="absolute inset-0 opacity-10 pointer-events-none z-0" :style="{ backgroundImage: `url(${getAssetUrl('picture/主界面背景图.jpeg')})` }" style="background-size: cover; background-position: center; filter: grayscale(1) contrast(1.2);"></div>

    <!-- 左侧区域 (15%) -->
    <div class="w-[15%] flex flex-col border-r border-[#f9f4dc]/10 p-4 space-y-4 z-10 relative" :class="panelClasses">
      <div class="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#f9f4dc]/30"></div>
      <div class="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#f9f4dc]/30"></div>

      <!-- NPC模块 -->
      <div class="h-[30%] flex flex-col min-h-0">
        <h3 class="text-sm font-bold text-[#f9f4dc]/60 mb-3 px-1 flex justify-between font-long-cang tracking-widest">
          <span>周围人物</span>
          <span>{{ nearbyNPCs.length }}</span>
        </h3>
        <div class="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-[#f9f4dc]/20">
          <div v-for="npc in nearbyNPCs" :key="npc.id" 
            @click="openNPCCard(npc, $event)"
            class="flex items-center p-3 rounded border transition-all hover:scale-[1.02] cursor-pointer"
            :class="[selectedNPC?.id === npc.id && showNPCCard ? 'bg-[#f9f4dc]/10 border-[#2dd4bf] shadow-[0_0_10px_rgba(45,212,191,0.2)]' : 'border-[#f9f4dc]/10 bg-white/5']"
          >
            <div class="flex-1 min-w-0">
              <div class="text-sm font-bold truncate text-[#f9f4dc]">{{ npc.name }}</div>
              <div class="text-[10px] text-[#f9f4dc]/40 flex items-center font-long-cang">
                <span :class="npc.relation === '友好' ? 'text-green-400' : (npc.relation === '敌对' ? 'text-red-400' : 'text-blue-400')">●</span>
                <span class="ml-1">{{ npc.relation }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 玩法功能模块 -->
      <div class="flex-1 flex flex-col min-h-0 border-t border-[#f9f4dc]/10 pt-4">
        <h3 class="text-sm font-bold text-[#f9f4dc]/60 mb-3 px-1 font-long-cang tracking-widest">玩法功能</h3>
        <div class="flex flex-col gap-3 overflow-hidden">
          <button v-for="act in ['炼丹', '炼器', '搜寻/采集']" :key="act"
            class="relative w-[92%] mx-auto p-3 rounded border-2 transition-all hover:scale-105 active:scale-95 flex justify-center items-center group overflow-hidden bg-white/5 border-[#f9f4dc]/10 hover:border-[#2dd4bf]/50"
          >
            <div class="absolute left-3 w-6 h-6 opacity-20 group-hover:opacity-60 transition-opacity text-[#2dd4bf]"
              v-html="act === '炼丹' ? gameplayIcons.alchemy : (act === '炼器' ? gameplayIcons.forging : gameplayIcons.gathering)">
            </div>
            <span class="text-sm font-bold relative z-10 w-full text-center tracking-[0.2em]">{{ act }}</span>
            <span class="absolute right-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#2dd4bf] text-xs z-10">➔</span>
          </button>
        </div>
      </div>

      <!-- 玩家角色信息模块 -->
      <div class="h-[50%] flex flex-col border-t border-[#f9f4dc]/10 pt-4">
        <div class="flex items-center justify-between mb-4 cursor-pointer hover:opacity-80 px-1" @click="$emit('open-character')">
          <div class="flex items-center">
            <div class="w-10 h-10 rounded bg-[#2dd4bf]/10 flex items-center justify-center mr-3 text-xl border border-[#2dd4bf]/20">👤</div>
            <span class="text-lg font-bold truncate max-w-[100px] font-zhi-mang tracking-wider">{{ player.name || '无名修士' }}</span>
          </div>
          <span class="text-xs px-2 py-1 rounded bg-[#2dd4bf]/10 text-[#2dd4bf] border border-[#2dd4bf]/20">LV.{{ player.level }}</span>
        </div>
        
        <div class="space-y-4 text-xs overflow-y-auto scrollbar-none px-1">
          <div class="space-y-2">
            <div class="flex justify-between text-[#f9f4dc]/60 font-bold font-long-cang"><span>生命 (HP)</span><span>{{ player.hp }}/{{ player.maxHp }}</span></div>
            <div class="h-2.5 w-full bg-black/40 rounded-full overflow-hidden border border-[#f9f4dc]/10">
              <div class="h-full bg-gradient-to-r from-red-900 to-red-500 transition-all duration-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]" :style="{ width: player.hpPercentage + '%' }"></div>
            </div>
            <div class="flex justify-between text-[#f9f4dc]/60 font-bold font-long-cang"><span>法力 (MP)</span><span>{{ player.mp }}/{{ player.maxMp }}</span></div>
            <div class="h-2.5 w-full bg-black/40 rounded-full overflow-hidden border border-[#f9f4dc]/10">
              <div class="h-full bg-gradient-to-r from-blue-900 to-blue-500 transition-all duration-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]" :style="{ width: (player.mp / player.maxMp * 100) + '%' }"></div>
            </div>
          </div>

          <div class="p-2.5 rounded border-2 border-dashed border-[#2dd4bf]/20 bg-[#2dd4bf]/5">
            <div class="flex justify-between mb-2 font-long-cang"><span class="opacity-60 font-bold">当前修为</span><span class="font-bold text-[#2dd4bf]">{{ player.exp }} / {{ player.level * 100 }}</span></div>
            <div class="h-2 w-full bg-black/20 rounded-full overflow-hidden"><div class="h-full bg-[#2dd4bf] transition-all" :style="{ width: (player.exp / (player.level * 100) * 100) + '%' }"></div></div>
          </div>
          
          <div class="grid grid-cols-3 gap-2">
            <div v-for="(val, key) in { '力': player.attributes.strength, '根': player.attributes.constitution, '灵': player.attributes.spirituality, '神': player.attributes.perception, '运': player.attributes.luck, '魅': player.attributes.charisma }" :key="key" class="p-2 rounded border border-[#f9f4dc]/10 text-center bg-white/5">
              <div class="text-[#f9f4dc]/40 scale-90 font-bold font-long-cang">{{ key }}</div>
              <div class="text-sm font-bold text-[#f9f4dc]">{{ val }}</div>
            </div>
          </div>

          <div class="pt-2">
            <div class="text-sm text-[#f9f4dc]/40 mb-2 font-bold font-long-cang tracking-widest">当前状态</div>
            <div class="flex flex-wrap gap-2">
              <span v-for="status in playerStatuses" :key="status.id" class="px-4 py-1.5 rounded bg-blue-500/10 text-blue-400 border-2 border-blue-500/30 text-sm font-bold shadow-sm font-long-cang">{{ status.name }}</span>
              <span v-if="playerStatuses.length === 0" class="text-sm text-[#f9f4dc]/20 italic font-long-cang">神清气爽</span>
            </div>
          </div>

          <div class="pt-2">
            <div class="text-sm text-[#f9f4dc]/40 mb-2 font-bold font-long-cang tracking-widest">先天因果</div>
            <div class="flex flex-wrap gap-2">
              <span v-for="karma in player.selectedKarmas" :key="karma.id" class="px-4 py-1.5 rounded bg-[#2dd4bf]/10 text-[#2dd4bf] border-2 border-[#2dd4bf]/30 text-sm font-bold shadow-sm font-long-cang">{{ karma.name }}</span>
              <span v-if="player.selectedKarmas.length === 0" class="text-sm text-[#f9f4dc]/20 italic font-long-cang">暂无因果</span>
            </div>
          </div>
        </div>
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

      <!-- 聊天记录区域 -->
      <div ref="scrollContainer" class="flex-1 rounded-xl p-8 overflow-y-auto scrollbar-thin scrollbar-thumb-[#f9f4dc]/10 transition-colors duration-500 border border-[#f9f4dc]/5 bg-black/20">
        <div class="space-y-8 max-w-2xl mx-auto">
          <div v-for="(msg, index) in game.messages" :key="index" :class="['text-lg leading-relaxed animate-fade-in font-long-cang', msg.role === 'user' ? 'text-[#2dd4bf] font-bold' : 'text-[#f9f4dc]/90']">
            <span v-if="msg.role === 'user'" class="mr-3 opacity-50">❯</span>{{ msg.content }}
          </div>
          <div v-if="game.isProcessing" class="text-[#2dd4bf] animate-pulse flex items-center font-long-cang text-xl"><span class="mr-3">✨</span> AI 正在编织命运...</div>
        </div>
      </div>

      <!-- 聊天输入栏 -->
      <div class="mt-6 flex space-x-4 max-w-2xl mx-auto w-full">
        <div class="flex-1 relative">
          <input v-model="userInput" @keyup.enter="handleSend" type="text" :disabled="game.isProcessing" placeholder="输入你的行动..." class="w-full rounded-full border border-[#f9f4dc]/20 px-8 py-4 focus:outline-none focus:ring-2 focus:ring-[#2dd4bf]/30 transition-all disabled:opacity-50 bg-black/40 text-[#f9f4dc] font-long-cang text-xl" />
        </div>
        <button @click="handleSend" :disabled="game.isProcessing" class="rounded-full bg-[#2dd4bf] text-black px-10 py-2 font-bold shadow-lg shadow-[#2dd4bf]/20 transition-all hover:brightness-110 active:scale-95 disabled:grayscale font-ma-shan text-xl tracking-widest">发送</button>
      </div>
    </div>

    <!-- 右侧区域 (20%) -->
    <div class="w-[20%] flex flex-col border-l border-[#f9f4dc]/10 p-6 space-y-6 z-10 relative" :class="panelClasses">
      <div class="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#f9f4dc]/30"></div>
      <div class="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#f9f4dc]/30"></div>

      <!-- 地图框模块 -->
      <div class="aspect-video rounded-lg border border-[#f9f4dc]/20 overflow-hidden relative group bg-black/40">
        <div class="absolute inset-0 bg-black/5 flex items-center justify-center"><span class="text-5xl opacity-20 group-hover:scale-110 transition-transform grayscale">🗺️</span><div class="absolute bottom-3 right-3 text-xs bg-black/60 text-[#f9f4dc] px-3 py-1 rounded backdrop-blur-sm border border-[#f9f4dc]/10 font-long-cang tracking-widest">青云山脉 · 外围</div></div>
      </div>

      <!-- 日期和位置信息 -->
      <div class="p-4 rounded-lg border border-[#f9f4dc]/10 flex justify-between items-center bg-white/5">
        <div class="flex flex-col"><span class="text-[10px] text-[#f9f4dc]/40 uppercase tracking-[0.2em] font-long-cang">当前日期</span><span class="text-base font-bold text-[#f9f4dc] font-zhi-mang tracking-widest">甲子年 三月 十五</span></div>
        <div class="h-10 w-px bg-[#f9f4dc]/10"></div>
        <div class="flex flex-col text-right"><span class="text-[10px] text-[#f9f4dc]/40 uppercase tracking-[0.2em] font-long-cang">当前位置</span><span class="text-base font-bold text-[#f9f4dc] font-zhi-mang tracking-widest">清风镇 · 悦来客栈</span></div>
      </div>

      <!-- 包裹栏模块 -->
      <div class="flex-1 flex flex-col min-h-0">
        <div class="flex border-b border-[#f9f4dc]/10 mb-3">
          <button @click="activeInventoryTab = 'bag'" :class="['px-4 py-2 text-sm font-bold transition-colors font-long-cang tracking-widest', activeInventoryTab === 'bag' ? 'text-[#2dd4bf] border-b-2 border-[#2dd4bf]' : 'text-[#f9f4dc]/40']">随身行李</button>
          <button @click="activeInventoryTab = 'ring'" :class="['px-4 py-2 text-sm font-bold transition-colors font-long-cang tracking-widest', activeInventoryTab === 'ring' ? 'text-[#2dd4bf] border-b-2 border-[#2dd4bf]' : 'text-[#f9f4dc]/40']">储物戒</button>
        </div>
        <div class="flex-1 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-[#f9f4dc]/10">
          <div class="grid grid-cols-5 gap-2">
            <div v-for="i in 25" :key="i" class="aspect-square rounded border flex items-center justify-center text-lg transition-all hover:border-[#2dd4bf]/50 cursor-pointer bg-black/20 border-[#f9f4dc]/5"><span v-if="i === 1 && activeInventoryTab === 'bag'" class="text-lg">🍞</span><span v-else-if="i === 2 && activeInventoryTab === 'bag'" class="text-lg">🧪</span><span v-else-if="i === 1 && activeInventoryTab === 'ring'" class="text-lg">🗡️</span><span v-else class="opacity-0">.</span></div>
          </div>
        </div>
      </div>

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

    <!-- 人物卡弹出窗口 (动态宽度, 可拖拽, 双面, 顶层) -->
    <div v-if="showNPCCard && selectedNPC" 
      class="fixed z-[9999] perspective-1000"
      :style="{ left: npcCardPos.x + 'px', top: npcCardPos.y + 'px', minWidth: '420px', maxWidth: '600px', height: 'auto' }"
    >
      <div class="relative w-full h-full transition-transform duration-700 preserve-3d cursor-default select-none" :class="{ 'rotate-y-180': isFlipped }" @mousedown="flipCard" @contextmenu.prevent="closeNPCCard">
        <!-- 正面 -->
        <div class="backface-hidden rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col border-2 border-[#f9f4dc]/30 bg-[#1a1a1a] w-full h-full transform-gpu" style="transform: translateZ(1px)">
          <div class="h-8 bg-black/40 cursor-move flex items-center justify-between px-4 border-b border-[#f9f4dc]/10" @mousedown.stop="startDrag">
            <div class="w-16 h-1 bg-[#f9f4dc]/20 rounded-full mx-auto"></div>
            <button @click.stop="closeNPCCard" class="text-[#f9f4dc]/40 hover:text-[#2dd4bf] transition-colors">✕</button>
          </div>
          <div class="flex-1 p-6 flex space-x-6">
            <div class="w-32 flex flex-col items-center justify-center space-y-3 border-r border-[#f9f4dc]/10 pr-6">
              <div class="text-center">
                <div class="text-2xl font-bold text-[#f9f4dc] font-zhi-mang tracking-widest mb-1">{{ selectedNPC.name }}</div>
                <div class="text-sm text-[#2dd4bf] font-long-cang">{{ selectedNPC.title }}</div>
              </div>
            </div>
            <div class="flex-1 flex flex-col space-y-4 min-w-0">
              <div class="grid grid-cols-2 gap-3">
                <div class="p-2 rounded bg-white/5 border border-[#f9f4dc]/10">
                  <div class="text-[10px] text-[#f9f4dc]/40 font-bold font-long-cang">境界</div>
                  <div class="text-base font-bold text-[#2dd4bf]">{{ selectedNPC.level }}</div>
                </div>
                <div class="p-2 rounded bg-white/5 border border-[#f9f4dc]/10">
                  <div class="text-[10px] text-[#f9f4dc]/40 font-bold font-long-cang">关系</div>
                  <div class="text-base font-bold" :class="selectedNPC.relation === '友好' ? 'text-green-400' : (selectedNPC.relation === '敌对' ? 'text-red-400' : 'text-blue-400')">{{ selectedNPC.relation }}</div>
                </div>
              </div>
              <div class="flex-1 space-y-4">
                <div><div class="text-[10px] text-[#f9f4dc]/40 mb-1 font-bold font-long-cang">样貌描述</div><p class="text-base leading-relaxed text-[#f9f4dc]/90 font-long-cang">{{ selectedNPC.appearance }}</p></div>
                <div><div class="text-[10px] text-[#f9f4dc]/40 mb-1 font-bold font-long-cang">近期行为</div><p class="text-base leading-relaxed italic text-[#2dd4bf] font-long-cang">{{ selectedNPC.recentBehavior }}</p></div>
              </div>
            </div>
          </div>
          <div class="p-2 text-center text-[10px] text-[#f9f4dc]/20 italic font-bold font-long-cang border-t border-[#f9f4dc]/5">左键翻面 | 右键关闭</div>
        </div>
        <!-- 背面 -->
        <div class="absolute inset-0 backface-hidden rotate-y-180 rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col border-2 border-[#2dd4bf]/30 bg-[#1a1a1a] w-full h-full transform-gpu" style="transform: rotateY(180deg) translateZ(1px)">
          <div class="h-8 bg-black/40 cursor-move flex items-center justify-between px-4 border-b border-[#2dd4bf]/10" @mousedown.stop="startDrag">
            <div class="w-16 h-1 bg-[#2dd4bf]/20 rounded-full mx-auto"></div>
            <button @click.stop="closeNPCCard" class="text-[#f9f4dc]/40 hover:text-[#2dd4bf] transition-colors">✕</button>
          </div>
          <div class="flex-1 p-6 flex space-x-6">
            <div class="w-40 flex flex-col items-center justify-center border-r border-[#f9f4dc]/10 pr-6">
              <div class="relative w-32 h-32">
                <svg viewBox="0 0 100 100" class="w-full h-full overflow-visible">
                  <polygon points="50,10 84.6,30 84.6,70 50,90 15.4,70 15.4,30" fill="none" stroke="#f9f4dc" stroke-width="0.5" opacity="0.2" />
                  <polygon points="50,30 67.3,40 67.3,60 50,70 32.7,60 32.7,40" fill="none" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" />
                  <line x1="50" y1="50" x2="50" y2="10" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="84.6" y2="30" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="84.6" y2="70" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="50" y2="90" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="15.4" y2="70" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="15.4" y2="30" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" />
                  <polygon :points="radarPath" fill="#2dd4bf" fill-opacity="0.4" stroke="#2dd4bf" stroke-width="2" />
                </svg>
                <div class="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">力</div><div class="absolute top-6 -right-4 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">根</div><div class="absolute bottom-6 -right-4 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">灵</div><div class="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">神</div><div class="absolute bottom-6 -left-4 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">运</div><div class="absolute top-6 -left-4 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">魅</div>
              </div>
              <div class="mt-4 text-sm font-bold text-[#f9f4dc]/60 font-long-cang tracking-widest">五行资质</div>
            </div>
            <div class="flex-1 flex flex-col space-y-4 min-w-0">
              <div class="flex-1 space-y-5 overflow-y-auto scrollbar-none">
                <div class="group/info relative"><div class="text-[10px] text-[#f9f4dc]/40 mb-1 flex justify-between font-bold font-long-cang"><span>性格</span><span class="text-[8px] text-[#2dd4bf]">已洞察</span></div><p class="text-base font-bold text-[#f9f4dc] font-long-cang">{{ selectedNPC.personality }}</p></div>
                <div class="group/info relative"><div class="text-[10px] text-[#f9f4dc]/40 mb-1 flex justify-between font-bold font-long-cang"><span>喜好</span><span class="text-[8px] text-amber-500">互动解锁</span></div><p class="text-base text-[#f9f4dc]/30 blur-[4px] select-none font-long-cang">{{ selectedNPC.hobbies }}</p></div>
                <div class="group/info relative"><div class="text-[10px] text-[#f9f4dc]/40 mb-1 flex justify-between font-bold font-long-cang"><span>长期目标</span><span class="text-[8px] text-amber-500">互动解锁</span></div><p class="text-base text-[#f9f4dc]/30 blur-[5px] select-none font-long-cang">{{ selectedNPC.goals }}</p></div>
              </div>
            </div>
          </div>
          <div class="p-2 text-center text-[10px] text-[#f9f4dc]/20 italic font-bold font-long-cang border-t border-[#f9f4dc]/5">左键翻回 | 右键关闭</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.pop-out-enter-active { transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
.pop-out-enter-from { transform: translateX(-50px) scale(0.9); opacity: 0; }
.perspective-1000 { perspective: 1000px; }
.preserve-3d { transform-style: preserve-3d; }
.backface-hidden { 
  backface-visibility: hidden !important; 
  -webkit-backface-visibility: hidden !important;
}
.rotate-y-180 { transform: rotateY(180deg); }
.scrollbar-none::-webkit-scrollbar { display: none; }
.scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
.scrollbar-thin::-webkit-scrollbar { width: 4px; }
.scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
.scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(249, 244, 220, 0.1); border-radius: 10px; }
</style>