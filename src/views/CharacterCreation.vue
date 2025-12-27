<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePlayerStore, Karma, InventoryItem } from '../store/player'
import { BACKGROUND_POOL } from '../data/backgrounds'

const player = usePlayerStore()
const emit = defineEmits(['finish', 'back-to-menu'])

const currentPage = ref(1)
const totalPages = 4

// 悬浮提示状态
const tooltip = ref<{ show: boolean, x: number, y: number, content: string, title: string }>({
  show: false,
  x: 0,
  y: 0,
  content: '',
  title: ''
})

const showTooltip = (e: MouseEvent, karma: Karma) => {
  tooltip.value = {
    show: true,
    x: e.clientX + 15,
    y: e.clientY + 15,
    title: karma.name,
    content: karma.effect
  }
}

const hideTooltip = () => {
  tooltip.value.show = false
}

// 物品创建弹窗状态
const showItemModal = ref(false)
const isEditingExisting = ref(false)
const editingIndex = ref(-1)
const editingItem = ref<InventoryItem>({
  id: '',
  name: '',
  type: '其他',
  attributes: '',
  effect: '',
  count: 1,
  description: ''
})

const openItemModal = (item?: InventoryItem, index?: number) => {
  if (item && typeof index === 'number') {
    editingItem.value = { ...item }
    editingIndex.value = index
    isEditingExisting.value = true
  } else {
    editingItem.value = {
      id: 'custom_' + Date.now(),
      name: '',
      type: '其他',
      attributes: '',
      effect: '',
      count: 1,
      description: ''
    }
    isEditingExisting.value = false
  }
  showItemModal.value = true
}

const saveCustomItem = () => {
  if (editingItem.value.name.trim()) {
    if (isEditingExisting.value) {
      player.customBackground.initialItems[editingIndex.value] = { ...editingItem.value }
    } else {
      player.customBackground.initialItems.push({ ...editingItem.value })
    }
    showItemModal.value = false
  } else {
    alert('请输入物品名称')
  }
}

const removeCustomItem = (index: number) => {
  player.customBackground.initialItems.splice(index, 1)
}

// 第一页：基础信息校验
const isPage1Valid = computed(() => {
  return player.name.trim() !== '' && player.age > 0 && player.gender !== ''
})

// 第二页：出身信息校验
const isPage2Valid = computed(() => {
  if (!player.background) {
    return player.customBackground.description.trim() !== ''
  }
  return true
})

// 第三页：出身地点校验
const isPage3Valid = computed(() => {
  return player.birthPlace !== ''
})

const canGoNext = computed(() => {
  if (currentPage.value === 1) return isPage1Valid.value
  if (currentPage.value === 2) return isPage2Valid.value
  if (currentPage.value === 3) return isPage3Valid.value
  return true
})

const nextPage = () => {
  if (canGoNext.value && currentPage.value < totalPages) {
    currentPage.value++
    hideTooltip()
    showDaoEmbryoPicker.value = false
  }
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    hideTooltip()
    showDaoEmbryoPicker.value = false
  } else {
    emit('back-to-menu')
  }
}

const finishCreation = () => {
  emit('finish')
}

const birthPlaces = ['青州', '冀州', '幽州', '并州', '徐州', '扬州', '荆州', '豫州', '梁州']

const daoEmbryos = [
  { id: 'd1', name: '混沌道胎', preferredAttributes: ['全属性'], anomalies: ['混沌之气'], description: '万物之始，包罗万象。拥有此胎者，修行之路无瓶颈，可演化诸天万法。' },
  { id: 'd2', name: '九阳神体', preferredAttributes: ['力道', '根骨'], anomalies: ['大日凌空'], description: '至阳至刚，焚山煮海。体内蕴含九阳真火，举手投足间皆有莫大威力。' },
  { id: 'd3', name: '空灵净体', preferredAttributes: ['灵性', '魅力'], anomalies: ['百花齐放'], description: '不染尘埃，亲近自然。天生与天地灵气契合，施展法术圆润自如，气质超凡脱俗。' },
  { id: 'd4', name: '天演神识', preferredAttributes: ['神识', '气运'], anomalies: ['星辰入梦'], description: '推演万法，洞察先机。神识强大无比，可轻易看穿他人破绽，受上天眷顾。' }
]

const showDaoEmbryoPicker = ref(false)

const attributeNames = {
  strength: '力道',
  constitution: '根骨',
  spirituality: '灵性',
  perception: '神识',
  luck: '气运',
  charisma: '魅力'
}

const INITIAL_ATTR_VALUE = 5
const MAX_TOTAL_POINTS = 50

const totalAllocatedPoints = computed(() => {
  const attrs = ['strength', 'constitution', 'spirituality', 'perception', 'luck', 'charisma'] as const
  return attrs.reduce((sum, attr) => sum + (player.attributes[attr] - INITIAL_ATTR_VALUE), 0)
})

const karmaModifiers = computed(() => {
  const mods: Record<string, number> = {
    strength: 0, constitution: 0, spirituality: 0, perception: 0, luck: 0, charisma: 0
  }
  player.selectedKarmas.forEach(karma => {
    if (karma.modifiers) {
      Object.entries(karma.modifiers).forEach(([key, val]) => {
        mods[key] += (val as number)
      })
    }
  })
  return mods
})

const getAttrColor = (val: number, base: number = INITIAL_ATTR_VALUE) => {
  if (val > base) return 'text-green-400'
  if (val < base) return 'text-red-400'
  return 'text-[#f9f4dc]'
}

const adjustAttribute = (key: keyof typeof attributeNames, delta: number, event?: MouseEvent) => {
  let actualDelta = delta
  if (event?.ctrlKey) {
    actualDelta = delta * 5
  }
  
  if (actualDelta > 0) {
    const remaining = MAX_TOTAL_POINTS - totalAllocatedPoints.value
    actualDelta = Math.min(actualDelta, remaining)
  }
  
  const newVal = player.attributes[key] + actualDelta
  if (newVal >= 0) {
    player.attributes[key] = newVal
  }
}

// 雷达图逻辑优化：更大、无背景
const radarPoints = computed(() => {
  const attrs = ['strength', 'constitution', 'spirituality', 'perception', 'luck', 'charisma'] as const
  const center = 125
  const radius = 100
  const maxVal = 20 // 提高上限显示
  
  return attrs.map((attr, i) => {
    const angle = (Math.PI * 2 / 6) * i - Math.PI / 2
    const val = Math.min(player.attributes[attr], maxVal)
    const r = (val / maxVal) * radius
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    }
  })
})

const radarPath = computed(() => {
  return radarPoints.value.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z'
})

const radarGridPaths = computed(() => {
  const center = 125
  const radius = 100
  const steps = [0.2, 0.4, 0.6, 0.8, 1]
  
  return steps.map(step => {
    const r = radius * step
    return Array.from({ length: 6 }).map((_, i) => {
      const angle = (Math.PI * 2 / 6) * i - Math.PI / 2
      const x = center + r * Math.cos(angle)
      const y = center + r * Math.sin(angle)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    }).join(' ') + ' Z'
  })
})

const radarAxisPaths = computed(() => {
  const center = 125
  const radius = 100
  return Array.from({ length: 6 }).map((_, i) => {
    const angle = (Math.PI * 2 / 6) * i - Math.PI / 2
    const x = center + radius * Math.cos(angle)
    const y = center + radius * Math.sin(angle)
    return `M ${center} ${center} L ${x} ${y}`
  })
})

const itemTypes = ['消耗品', '装备', '材料', '任务物品', '其他'] as const

const finalAttributes = computed(() => {
  const attrs = { ...player.attributes }
  const keys = Object.keys(attributeNames) as (keyof typeof attributeNames)[]
  
  keys.forEach(key => {
    // 加上出身修正
    if (player.background?.modifiers[key]) {
      attrs[key] += player.background.modifiers[key]!
    }
    // 加上自定义出身修正
    if (!player.background && player.customBackground.modifiers[key]) {
      attrs[key] += player.customBackground.modifiers[key]
    }
    // 加上道胎修正
    // 注意：目前道胎数据结构中没有 modifiers，如果后续需要可以添加。
    // 这里先处理因果修正
    if (karmaModifiers.value[key]) {
      attrs[key] += karmaModifiers.value[key]
    }
  })
  return attrs
})

const finalItems = computed(() => {
  if (player.background) {
    return player.background.initialItems
  }
  return player.customBackground.initialItems
})

const getAssetUrl = (path: string) => {
  return new URL(`../assets/${path}`, import.meta.url).href
}

onMounted(() => {
  if (player.availableKarmas.length === 0) {
    player.refreshKarmas()
  }
})
</script>

<template>
  <div class="relative w-full h-full bg-black text-[#f9f4dc] font-['Ma_Shan_Zheng'] overflow-hidden flex items-center justify-center">
    <!-- 背景装饰 -->
    <div class="absolute inset-0 opacity-20 pointer-events-none" :style="{ backgroundImage: `url(${getAssetUrl('picture/主界面背景图.jpeg')})` }" style="background-size: cover; background-position: center; filter: grayscale(1) contrast(1.2);"></div>
    
    <!-- 主容器 -->
    <div class="relative z-10 w-full max-w-6xl h-[90vh] bg-[#1a1a1a]/95 border-4 border-[#f9f4dc]/20 backdrop-blur-md rounded-lg p-1 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.8)]">
      <!-- 装饰框体 -->
      <div class="absolute inset-2 border border-[#f9f4dc]/10 pointer-events-none"></div>
      <div class="absolute -top-2 -left-2 w-12 h-12 border-t-4 border-l-4 border-[#f9f4dc]/40"></div>
      <div class="absolute -top-2 -right-2 w-12 h-12 border-t-4 border-r-4 border-[#f9f4dc]/40"></div>
      <div class="absolute -bottom-2 -left-2 w-12 h-12 border-b-4 border-l-4 border-[#f9f4dc]/40"></div>
      <div class="absolute -bottom-2 -right-2 w-12 h-12 border-b-4 border-r-4 border-[#f9f4dc]/40"></div>

      <div class="flex-1 flex flex-col p-6 pt-12 overflow-hidden">
        <!-- 标题区 -->
        <div class="text-center mb-6">
          <h2 class="text-5xl tracking-[0.3em] mb-1">重塑因果</h2>
          <div class="h-[2px] w-32 bg-gradient-to-r from-transparent via-[#f9f4dc]/50 to-transparent mx-auto"></div>
          <p class="mt-1 text-[#f9f4dc]/60 font-['Long_Cang'] tracking-widest">第 {{ currentPage }} 步 / 共 {{ totalPages }} 步</p>
        </div>

        <!-- 内容区 -->
        <div class="flex-1 overflow-y-auto px-4 custom-scrollbar">
          <transition name="fade-slide" mode="out-in">
            <!-- 第一页：基础信息与属性 -->
            <div v-if="currentPage === 1" :key="1" class="space-y-4">
              <div class="flex justify-center">
                <div class="flex space-x-16 items-end">
                  <div class="flex flex-col space-y-1 w-64">
                    <label class="text-xl tracking-widest text-[#f9f4dc]/60 text-center">尊姓大名</label>
                    <input
                      v-model="player.name"
                      type="text"
                      placeholder="输入姓名..."
                      class="bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-2xl py-1 transition-colors font-['Zhi_Mang_Xing'] text-center"
                    />
                  </div>
                  
                  <div class="flex flex-col space-y-1 w-32">
                    <label class="text-xl tracking-widest text-[#f9f4dc]/60 text-center">骨龄</label>
                    <input
                      v-model.number="player.age"
                      type="number"
                      class="bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-2xl py-1 transition-colors text-center"
                    />
                  </div>
                  
                  <div class="flex flex-col space-y-1">
                    <label class="text-xl tracking-widest text-[#f9f4dc]/60 text-center">阴阳</label>
                    <div class="flex space-x-2">
                      <button @click="player.gender = '男'" :class="['px-3 py-1 border text-lg transition-all', player.gender === '男' ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/20']">男</button>
                      <button @click="player.gender = '女'" :class="['px-3 py-1 border text-lg transition-all', player.gender === '女' ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/20']">女</button>
                      <button @click="player.gender = '男生女相'" :class="['px-3 py-1 border text-lg transition-all', player.gender === '男生女相' ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/20']">男生女相</button>
                      <button @click="player.gender = '女生男相'" :class="['px-3 py-1 border text-lg transition-all', player.gender === '女生男相' ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/20']">女生男相</button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 属性列表与雷达图 -->
              <div class="grid grid-cols-2 gap-12 pt-3 border-t border-[#f9f4dc]/10">
                <!-- 左侧：属性列表 -->
                <div class="space-y-2">
                  <div class="flex items-center justify-between mb-1">
                    <div class="flex items-center space-x-4">
                      <h3 class="text-2xl tracking-[0.2em] border-l-4 border-[#2dd4bf] pl-4">先天属性</h3>
                    </div>
                    <div class="flex items-center space-x-4">
                      <button
                        @click="player.randomizeAttributes(50)"
                        class="group flex items-center space-x-2 px-3 py-1 border border-[#2dd4bf]/30 hover:bg-[#2dd4bf]/10 transition-all"
                        title="随机分配50点属性"
                      >
                        <span class="text-xl group-hover:rotate-180 transition-transform duration-500">🎲</span>
                        <span class="text-sm tracking-widest text-[#2dd4bf]">随机分配</span>
                      </button>
                      <span class="text-sm text-[#f9f4dc]/40">已分配: {{ totalAllocatedPoints }}/{{ MAX_TOTAL_POINTS }}</span>
                    </div>
                  </div>
                  
                  <div class="grid grid-cols-2 gap-x-6 gap-y-2">
                    <div v-for="(label, key) in attributeNames" :key="key" class="flex items-center justify-between bg-white/5 p-2 border border-[#f9f4dc]/5">
                      <span class="text-xl text-[#f9f4dc]/70">{{ label }}</span>
                      <div class="flex items-center space-x-2">
                        <div class="flex items-baseline space-x-1">
                          <span :class="['text-2xl font-bold transition-colors', getAttrColor(player.attributes[key])]">
                            {{ player.attributes[key] }}
                          </span>
                          <span v-if="karmaModifiers[key] !== 0" :class="['text-sm font-bold', karmaModifiers[key] > 0 ? 'text-green-400' : 'text-red-400']">
                            ({{ karmaModifiers[key] > 0 ? '+' : '' }}{{ karmaModifiers[key] }})
                          </span>
                        </div>
                        <div class="flex flex-col -space-y-1">
                          <button @click="adjustAttribute(key, 1, $event)" :disabled="totalAllocatedPoints >= MAX_TOTAL_POINTS" :class="['text-xs hover:text-[#2dd4bf]', totalAllocatedPoints >= MAX_TOTAL_POINTS ? 'opacity-20 cursor-not-allowed' : '']">▲</button>
                          <button @click="adjustAttribute(key, -1, $event)" class="text-xs hover:text-[#2dd4bf]">▼</button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p class="text-sm text-[#f9f4dc]/50 italic mt-2">提示：按住 Ctrl 键点击可一次调整 5 点属性</p>
                </div>

                <!-- 右侧：雷达图 (放大且无背景) -->
                <div class="flex items-center justify-center relative min-h-[250px]">
                  <svg width="250" height="250" viewBox="0 0 250 250" class="drop-shadow-[0_0_15px_rgba(45,212,191,0.3)]">
                    <!-- 网格线 -->
                    <path v-for="(path, i) in radarGridPaths" :key="'grid'+i" :d="path" fill="none" stroke="rgba(249,244,220,0.15)" stroke-width="1" />
                    <!-- 轴线 -->
                    <path v-for="(path, i) in radarAxisPaths" :key="'axis'+i" :d="path" fill="none" stroke="rgba(249,244,220,0.15)" stroke-width="1" />
                    <!-- 数据区域 -->
                    <path :d="radarPath" fill="rgba(45,212,191,0.25)" stroke="#2dd4bf" stroke-width="2.5" class="transition-all duration-500" />
                    <!-- 数据点 -->
                    <circle v-for="(p, i) in radarPoints" :key="'point'+i" :cx="p.x" :cy="p.y" r="4" fill="#2dd4bf" />
                  </svg>
                  <!-- 标签 -->
                  <div v-for="(label, key, i) in attributeNames" :key="'label'+i" 
                    class="absolute text-lg text-[#f9f4dc]/50 font-['Long_Cang']"
                    :style="{
                      top: `${50 + 48 * Math.sin((Math.PI * 2 / 6) * i - Math.PI / 2)}%`,
                      left: `${50 + 48 * Math.cos((Math.PI * 2 / 6) * i - Math.PI / 2)}%`,
                      transform: 'translate(-50%, -50%)'
                    }"
                  >
                    {{ label }}
                  </div>
                </div>
              </div>

              <!-- 道胎选择 -->
              <div class="pt-4 border-t border-[#f9f4dc]/10">
                <div class="flex items-stretch space-x-6">
                  <!-- 左侧按钮 -->
                  <div class="w-1/3 flex flex-col justify-center">
                    <button
                      @click="showDaoEmbryoPicker = true"
                      class="group relative p-6 border-2 border-[#f9f4dc]/20 hover:border-[#2dd4bf] transition-all bg-white/5 flex flex-col items-center justify-center space-y-2"
                    >
                      <span class="text-[#f9f4dc]/40 text-sm tracking-widest">点击感应道胎</span>
                      <span class="text-3xl tracking-[0.3em] text-[#f9f4dc] group-hover:text-[#2dd4bf] transition-colors">
                        {{ player.daoEmbryo ? player.daoEmbryo.name : '未感应' }}
                      </span>
                      <div class="absolute inset-1 border border-[#f9f4dc]/5 pointer-events-none"></div>
                    </button>
                  </div>
                  
                  <!-- 右侧详情 -->
                  <div class="flex-1 bg-white/5 border border-[#f9f4dc]/10 p-4 relative overflow-hidden min-h-[120px]">
                    <div v-if="player.daoEmbryo" class="relative z-10">
                      <div class="flex justify-between items-start mb-2">
                        <div class="flex space-x-4">
                          <span class="text-[#2dd4bf] border border-[#2dd4bf]/30 px-2 py-0.5 text-sm">偏好：{{ player.daoEmbryo.preferredAttributes.join('、') }}</span>
                          <span class="text-purple-400 border border-purple-400/30 px-2 py-0.5 text-sm">异象：{{ player.daoEmbryo.anomalies.join('、') }}</span>
                        </div>
                      </div>
                      <p class="text-[#f9f4dc]/70 font-['Long_Cang'] text-lg leading-relaxed italic">
                        “{{ player.daoEmbryo.description }}”
                      </p>
                    </div>
                    <div v-else class="h-full flex items-center justify-center text-[#f9f4dc]/20 italic tracking-widest">
                      冥冥之中，自有天定...
                    </div>
                    <!-- 装饰背景 -->
                    <div class="absolute -right-4 -bottom-4 opacity-5 text-8xl pointer-events-none">胎</div>
                  </div>
                </div>
              </div>

              <!-- 先天因果列表 -->
              <div class="pt-4 border-t border-[#f9f4dc]/10">
                <div class="flex items-center justify-between mb-2">
                  <h3 class="text-2xl tracking-[0.2em] border-l-4 border-[#2dd4bf] pl-4">先天因果 <span class="text-sm text-[#f9f4dc]/40 ml-2">(最多选择两项)</span></h3>
                  <button @click="player.refreshKarmas()" class="text-[#2dd4bf] hover:underline text-lg">刷新因果</button>
                </div>
                <div class="grid grid-cols-3 gap-3">
                  <div
                    v-for="karma in player.availableKarmas"
                    :key="karma.id"
                    @click="player.toggleKarma(karma)"
                    @mouseenter="showTooltip($event, karma)"
                    @mouseleave="hideTooltip"
                    :class="[
                      'relative p-3 border transition-all cursor-pointer text-center group',
                      player.selectedKarmas.some(k => k.id === karma.id)
                        ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]'
                        : 'bg-white/5 border-[#f9f4dc]/10 hover:border-[#2dd4bf]/50'
                    ]"
                  >
                    <span class="text-xl tracking-widest">{{ karma.name }}</span>
                    <div v-if="player.selectedKarmas.some(k => k.id === karma.id)" class="absolute top-1 right-1 text-xs">已选</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 第二页：出身 -->
            <div v-else-if="currentPage === 2" :key="2" class="space-y-6">
              <label class="text-2xl tracking-widest block mb-4">过往出身</label>
              <div class="grid grid-cols-5 gap-4">
                <button
                  v-for="bg in BACKGROUND_POOL"
                  :key="bg.id"
                  @click="player.background = bg"
                  :class="['text-xl py-3 border transition-all', player.background?.id === bg.id ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/30 hover:border-[#f9f4dc]']"
                >
                  {{ bg.name }}
                </button>
                <button
                  @click="player.background = null"
                  :class="['text-xl py-3 border transition-all', !player.background ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/30 hover:border-[#f9f4dc]']"
                >
                  自定义
                </button>
              </div>
              
              <!-- 出身详情展示 -->
              <div class="mt-6 bg-white/5 border border-[#f9f4dc]/10 p-8 relative overflow-hidden min-h-[250px] flex flex-col">
                <div v-if="player.background" class="relative z-10 space-y-6">
                  <div class="flex justify-between items-center border-b border-[#f9f4dc]/10 pb-4">
                    <h3 class="text-4xl tracking-[0.2em] text-[#f9f4dc]">{{ player.background.name }}</h3>
                    <div class="flex space-x-4">
                      <template v-for="(val, key) in player.background.modifiers" :key="key">
                        <span v-if="val !== undefined" :class="['px-3 py-1 border text-sm', getAttrColor(val, 0)]">
                          {{ attributeNames[key as keyof typeof attributeNames] }} {{ val > 0 ? '+' : '' }}{{ val }}
                        </span>
                      </template>
                    </div>
                  </div>
                  <p class="text-2xl text-[#f9f4dc]/80 font-['Long_Cang'] leading-relaxed italic">
                    “{{ player.background.description }}”
                  </p>
                  <div class="pt-4">
                    <h4 class="text-[#f9f4dc]/40 text-sm mb-2 tracking-widest">初始携带：</h4>
                    <div class="flex flex-wrap gap-3">
                      <span v-for="item in player.background.initialItems" :key="item.id" class="px-3 py-1 bg-[#f9f4dc]/10 text-[#f9f4dc]/60 text-lg border border-[#f9f4dc]/5">
                        {{ item.name }} x{{ item.count }}
                      </span>
                    </div>
                  </div>
                </div>
                
                <!-- 自定义出身编辑 -->
                <div v-else class="relative z-10 space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-4">
                  <div class="border-b border-[#f9f4dc]/10 pb-4">
                    <h3 class="text-4xl tracking-[0.2em] text-[#f9f4dc]">自述平生</h3>
                  </div>
                  
                  <div class="space-y-4">
                    <label class="text-xl text-[#f9f4dc]/60 block">生平描述</label>
                    <textarea 
                      v-model="player.customBackground.description"
                      rows="3"
                      placeholder="寥寥数语，尽书平生。你的来历将决定你在这片土地上的最初印记..."
                      class="w-full bg-transparent border border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-2xl p-4 transition-colors font-['Long_Cang'] resize-none leading-relaxed"
                    ></textarea>
                  </div>

                  <!-- 属性修正分配 -->
                  <div class="space-y-4">
                    <label class="text-xl text-[#f9f4dc]/60 block">属性修正 (单项最高999)</label>
                    <div class="grid grid-cols-3 gap-4">
                      <div v-for="(label, key) in attributeNames" :key="key" class="flex items-center space-x-3 bg-white/5 p-2 border border-[#f9f4dc]/10">
                        <span class="text-lg text-[#f9f4dc]/70 w-12">{{ label }}</span>
                        <input 
                          v-model.number="player.customBackground.modifiers[key]"
                          type="number"
                          min="-999"
                          max="999"
                          :class="['bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-xl w-full text-center', getAttrColor(player.customBackground.modifiers[key], 0)]"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- 初始物品创建 -->
                  <div class="space-y-4">
                    <div class="flex justify-between items-center">
                      <label class="text-xl text-[#f9f4dc]/60">初始物品创建</label>
                      <button @click="openItemModal()" class="text-[#2dd4bf] border border-[#2dd4bf]/30 px-4 py-1 hover:bg-[#2dd4bf]/10 transition-all">+ 新增物品</button>
                    </div>
                    
                    <div class="flex flex-wrap gap-3">
                      <div
                        v-for="(item, index) in player.customBackground.initialItems"
                        :key="item.id"
                        class="group relative flex items-center"
                      >
                        <span
                          @click="openItemModal(item, index)"
                          class="px-3 py-1 bg-[#f9f4dc]/10 text-[#f9f4dc]/60 text-lg border border-[#f9f4dc]/5 hover:border-[#2dd4bf]/50 hover:text-[#2dd4bf] transition-all cursor-pointer"
                        >
                          {{ item.name }} x{{ item.count }}
                        </span>
                        <button
                          @click.stop="removeCustomItem(index)"
                          class="ml-1 w-6 h-6 flex items-center justify-center bg-red-900/20 text-red-500 border border-red-900/30 hover:bg-red-500 hover:text-white transition-all text-xs rounded-full"
                          title="删除物品"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- 装饰背景 -->
                <div class="absolute -right-8 -bottom-8 opacity-5 text-[12rem] pointer-events-none font-['Zhi_Mang_Xing']">
                  {{ player.background ? player.background.name[0] : '我' }}
                </div>
              </div>
            </div>

            <!-- 第三页：出身地点 -->
            <div v-else-if="currentPage === 3" :key="3" class="space-y-8">
              <label class="text-2xl tracking-widest block mb-6">降生之地</label>
              <div class="grid grid-cols-3 gap-4">
                <button 
                  v-for="place in birthPlaces" 
                  :key="place"
                  @click="player.birthPlace = place"
                  :class="['text-xl py-4 border transition-all', player.birthPlace === place ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/30 hover:border-[#f9f4dc]']"
                >
                  {{ place }}
                </button>
              </div>
              <p class="mt-8 text-[#f9f4dc]/40 text-center italic font-['Long_Cang']">—— 世界地图绘制中，此处仅作初步抉择 ——</p>
            </div>

            <!-- 第四页：信息确认 -->
            <div v-else-if="currentPage === 4" :key="4" class="flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar pr-2">
              <div class="bg-white/5 p-6 border border-[#f9f4dc]/10 rounded relative overflow-hidden my-auto">
                <div class="absolute top-0 right-0 opacity-5 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
                  <div class="w-64 h-64 border-[20px] border-[#f9f4dc] rounded-full"></div>
                </div>
                
                <div class="grid grid-cols-3 gap-6 relative z-10">
                  <div class="col-span-1">
                    <span class="text-[#f9f4dc]/50 text-sm block mb-1">姓名</span>
                    <span class="text-3xl font-['Zhi_Mang_Xing']">{{ player.name }}</span>
                  </div>
                  <div class="col-span-1">
                    <span class="text-[#f9f4dc]/50 text-sm block mb-1">骨龄 / 阴阳</span>
                    <span class="text-2xl">{{ player.age }} / {{ player.gender }}</span>
                  </div>
                  <div class="col-span-1">
                    <span class="text-[#f9f4dc]/50 text-sm block mb-1">降生点</span>
                    <span class="text-2xl">{{ player.birthPlace }}</span>
                  </div>
                  
                  <div class="col-span-1">
                    <span class="text-[#f9f4dc]/50 text-sm block mb-1">出身</span>
                    <span class="text-2xl text-[#2dd4bf]">{{ player.finalBackgroundName }}</span>
                  </div>
                  <div class="col-span-2">
                    <span class="text-[#f9f4dc]/50 text-sm block mb-1">道胎</span>
                    <span class="text-2xl text-purple-400">{{ player.daoEmbryo ? player.daoEmbryo.name : '凡胎' }}</span>
                  </div>

                  <div class="col-span-3 border-t border-[#f9f4dc]/5 pt-4">
                    <span class="text-[#f9f4dc]/50 text-sm block mb-3">最终属性 (已计入所有修正)</span>
                    <div class="grid grid-cols-6 gap-4">
                      <div v-for="(label, key) in attributeNames" :key="key" class="text-center bg-black/20 p-2 border border-[#f9f4dc]/5">
                        <div class="text-[#f9f4dc]/40 text-xs mb-1">{{ label }}</div>
                        <div :class="['text-2xl font-bold', getAttrColor(finalAttributes[key], 5)]">{{ finalAttributes[key] }}</div>
                      </div>
                    </div>
                  </div>

                  <div class="col-span-3 border-t border-[#f9f4dc]/5 pt-4">
                    <span class="text-[#f9f4dc]/50 text-sm block mb-2">先天因果</span>
                    <div class="flex flex-wrap gap-3">
                      <span
                        v-for="k in player.selectedKarmas"
                        :key="k.id"
                        @mouseenter="showTooltip($event, k)"
                        @mouseleave="hideTooltip"
                        class="px-3 py-1 bg-[#2dd4bf]/10 border border-[#2dd4bf]/30 text-[#2dd4bf] text-lg cursor-help"
                      >
                        {{ k.name }}
                      </span>
                      <span v-if="player.selectedKarmas.length === 0" class="text-lg text-[#f9f4dc]/20 italic">无因果缠身</span>
                    </div>
                  </div>

                  <div class="col-span-3 border-t border-[#f9f4dc]/5 pt-4">
                    <span class="text-[#f9f4dc]/50 text-sm block mb-2">初始携带</span>
                    <div class="flex flex-wrap gap-3">
                      <span v-for="item in finalItems" :key="item.id" class="px-3 py-1 bg-white/5 border border-[#f9f4dc]/10 text-[#f9f4dc]/60 text-lg">
                        {{ item.name }} x{{ item.count }}
                      </span>
                      <span v-if="finalItems.length === 0" class="text-lg text-[#f9f4dc]/20 italic">身无长物</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="text-center pt-8">
                <p class="text-xl text-[#2dd4bf] animate-pulse">因果已定，是否开启这段旅程？</p>
              </div>
            </div>
          </transition>
        </div>

        <!-- 底部按钮区 -->
        <div class="mt-auto pt-4 flex justify-between items-center">
          <button 
            @click="prevPage"
            class="text-2xl px-12 py-3 border border-[#f9f4dc]/30 hover:bg-[#f9f4dc]/10 transition-all tracking-widest"
          >
            {{ currentPage === 1 ? '退回主界面' : '上一步' }}
          </button>
          
          <button 
            v-if="currentPage < totalPages"
            @click="nextPage"
            :disabled="!canGoNext"
            :class="['text-2xl px-12 py-3 border transition-all tracking-widest', canGoNext ? 'border-[#2dd4bf] text-[#2dd4bf] hover:bg-[#2dd4bf]/10' : 'border-gray-700 text-gray-700 cursor-not-allowed']"
          >
            下一步
          </button>
          
          <button 
            v-else
            @click="finishCreation"
            class="text-2xl px-12 py-3 bg-[#2dd4bf] text-black hover:brightness-110 transition-all tracking-widest font-bold"
          >
            开启征途
          </button>
        </div>
      </div>
    </div>

    <!-- 物品创建弹窗 -->
    <div v-if="showItemModal" class="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-8">
      <div class="relative w-full max-w-xl bg-[#1a1a1a] border-2 border-[#f9f4dc]/30 p-8 shadow-2xl space-y-6">
        <h3 class="text-3xl tracking-[0.5em] text-center text-[#f9f4dc]">创造初始之物</h3>
        <div class="space-y-4">
          <div class="flex flex-col space-y-1">
            <span class="text-sm text-[#f9f4dc]/40">物品名称</span>
            <input v-model="editingItem.name" type="text" class="bg-transparent border-b border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl py-1" />
          </div>
          <div class="flex flex-col space-y-1">
            <span class="text-sm text-[#f9f4dc]/40">物品种类</span>
            <select v-model="editingItem.type" class="bg-[#1a1a1a] border-b border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl py-1 text-[#f9f4dc]">
              <option v-for="t in itemTypes" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col space-y-1">
              <span class="text-sm text-[#f9f4dc]/40">物品属性</span>
              <input v-model="editingItem.attributes" type="text" placeholder="如：锋利、沉重" class="bg-transparent border-b border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl py-1" />
            </div>
            <div class="flex flex-col space-y-1">
              <span class="text-sm text-[#f9f4dc]/40">物品效果</span>
              <input v-model="editingItem.effect" type="text" placeholder="如：攻击力+10" class="bg-transparent border-b border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl py-1" />
            </div>
          </div>
          <div class="flex flex-col space-y-1">
            <span class="text-sm text-[#f9f4dc]/40">详细描述</span>
            <textarea v-model="editingItem.description" rows="3" class="bg-transparent border border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl p-2 resize-none font-['Long_Cang']"></textarea>
          </div>
        </div>
        <div class="flex space-x-4 pt-4">
          <button @click="saveCustomItem" class="flex-1 py-3 bg-[#2dd4bf] text-black font-bold hover:brightness-110 transition-all">完成创建</button>
          <button @click="showItemModal = false" class="flex-1 py-3 border border-red-900/30 text-red-400 hover:bg-red-900/10 transition-all">取消</button>
        </div>
      </div>
    </div>

    <!-- 道胎选择弹窗 -->
    <div v-if="showDaoEmbryoPicker" class="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md p-8">
      <div class="relative w-full max-w-2xl bg-[#1a1a1a] border-2 border-[#f9f4dc]/30 p-8 shadow-2xl">
        <h3 class="text-3xl tracking-[0.5em] text-center mb-8 text-[#f9f4dc]">感应诸天道胎</h3>
        <div class="grid grid-cols-2 gap-6">
          <button
            v-for="dao in daoEmbryos"
            :key="dao.id"
            @click="player.daoEmbryo = dao; showDaoEmbryoPicker = false"
            class="p-6 border border-[#f9f4dc]/10 hover:border-[#2dd4bf] hover:bg-[#2dd4bf]/5 transition-all text-left group"
          >
            <div class="text-2xl text-[#f9f4dc] group-hover:text-[#2dd4bf] mb-2">{{ dao.name }}</div>
            <div class="text-sm text-[#f9f4dc]/40 font-['Long_Cang']">{{ dao.description.slice(0, 20) }}...</div>
          </button>
        </div>
        <button @click="showDaoEmbryoPicker = false" class="mt-8 w-full py-3 border border-red-900/30 text-red-400 hover:bg-red-900/10 transition-all">放弃感应</button>
      </div>
    </div>

    <!-- 悬浮提示窗 -->
    <div
      v-if="tooltip.show"
      class="fixed z-[100] pointer-events-none bg-[#1a1a1a] border border-[#f9f4dc]/30 p-4 shadow-2xl max-w-xs animate-fade-in"
      :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }"
    >
      <h4 class="text-[#2dd4bf] text-xl mb-2 border-b border-[#2dd4bf]/20 pb-1">{{ tooltip.title }}</h4>
      <p class="text-[#f9f4dc]/80 font-['Long_Cang'] text-lg">{{ tooltip.content }}</p>
    </div>
  </div>
</template>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.4s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 自定义滚动条 */
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(249, 244, 220, 0.1);
}

/* 隐藏数字输入框箭头 */
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>