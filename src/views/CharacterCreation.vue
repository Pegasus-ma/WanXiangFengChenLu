<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePlayerStore, Karma } from '../store/player'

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

// 第一页：基础信息校验
const isPage1Valid = computed(() => {
  return player.name.trim() !== '' && player.age > 0 && player.gender !== ''
})

// 第二页：出身信息校验
const isPage2Valid = computed(() => {
  if (player.background === '自定义') {
    return player.customBackground.trim() !== ''
  }
  return player.background !== ''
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
  }
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  } else {
    emit('back-to-menu')
  }
}

const finishCreation = () => {
  emit('finish')
}

const backgrounds = ['名门之后', '寒门学子', '市井小民', '深山隐士', '自定义']
const birthPlaces = ['青州', '冀州', '幽州', '并州', '徐州', '扬州', '荆州', '豫州', '梁州']

const attributeNames = {
  strength: '力道',
  constitution: '根骨',
  spirituality: '灵性',
  perception: '神识',
  luck: '气运',
  charisma: '魅力'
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

      <div class="flex-1 flex flex-col p-8 overflow-hidden">
        <!-- 标题区 -->
        <div class="text-center mb-6">
          <h2 class="text-5xl tracking-[0.3em] mb-2">重塑因果</h2>
          <div class="h-[2px] w-32 bg-gradient-to-r from-transparent via-[#f9f4dc]/50 to-transparent mx-auto"></div>
          <p class="mt-2 text-[#f9f4dc]/60 font-['Long_Cang'] tracking-widest">第 {{ currentPage }} 步 / 共 {{ totalPages }} 步</p>
        </div>

        <!-- 内容区 -->
        <div class="flex-1 overflow-y-auto px-4 custom-scrollbar">
          <transition name="fade-slide" mode="out-in">
            <!-- 第一页：基础信息与属性 -->
            <div v-if="currentPage === 1" :key="1" class="space-y-6">
              <div class="grid grid-cols-2 gap-12">
                <div class="space-y-6">
                  <div class="flex flex-col space-y-2">
                    <label class="text-xl tracking-widest text-[#f9f4dc]/60">尊姓大名</label>
                    <input 
                      v-model="player.name"
                      type="text"
                      placeholder="输入姓名..."
                      class="bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-2xl py-1 transition-colors font-['Zhi_Mang_Xing']"
                    />
                  </div>
                  
                  <div class="grid grid-cols-2 gap-6">
                    <div class="flex flex-col space-y-2">
                      <label class="text-xl tracking-widest text-[#f9f4dc]/60">骨龄</label>
                      <input 
                        v-model.number="player.age"
                        type="number"
                        class="bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-2xl py-1 transition-colors"
                      />
                    </div>
                    <div class="flex flex-col space-y-2">
                      <label class="text-xl tracking-widest text-[#f9f4dc]/60">阴阳</label>
                      <div class="flex space-x-4">
                        <button @click="player.gender = '男'" :class="['px-4 py-1 border text-lg transition-all', player.gender === '男' ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/20']">乾</button>
                        <button @click="player.gender = '女'" :class="['px-4 py-1 border text-lg transition-all', player.gender === '女' ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/20']">坤</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 属性列表与雷达图 -->
              <div class="grid grid-cols-2 gap-12 pt-6 border-t border-[#f9f4dc]/10">
                <!-- 左侧：属性列表 -->
                <div class="space-y-4">
                  <div class="flex items-center space-x-4 mb-4">
                    <h3 class="text-2xl tracking-[0.2em] border-l-4 border-[#2dd4bf] pl-4">先天属性</h3>
                    <button 
                      @click="player.randomizeAttributes(40)"
                      class="group flex items-center space-x-2 px-3 py-1 border border-[#2dd4bf]/30 hover:bg-[#2dd4bf]/10 transition-all"
                      title="随机分配40点属性"
                    >
                      <span class="text-xl group-hover:rotate-180 transition-transform duration-500">🎲</span>
                      <span class="text-sm tracking-widest text-[#2dd4bf]">随机分配</span>
                    </button>
                  </div>
                  
                  <div class="grid grid-cols-2 gap-x-8 gap-y-3">
                    <div v-for="(label, key) in attributeNames" :key="key" class="flex items-center justify-between bg-white/5 p-3 border border-[#f9f4dc]/5">
                      <span class="text-xl text-[#f9f4dc]/70">{{ label }}</span>
                      <div class="flex items-center space-x-3">
                        <span class="text-2xl font-bold text-[#f9f4dc] w-12 text-right">
                          0 <span class="text-[#2dd4bf] text-xl" v-if="player.attributes[key] > 0">+ {{ player.attributes[key] }}</span>
                        </span>
                        <div class="flex flex-col -space-y-1">
                          <button @click="player.attributes[key]++" class="text-xs hover:text-[#2dd4bf]">▲</button>
                          <button @click="player.attributes[key] = Math.max(0, player.attributes[key]-1)" class="text-xs hover:text-[#2dd4bf]">▼</button>
                        </div>
                      </div>
                    </div>
                  </div>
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

              <!-- 先天因果列表 -->
              <div class="pt-6 border-t border-[#f9f4dc]/10">
                <div class="flex items-center justify-between mb-4">
                  <h3 class="text-2xl tracking-[0.2em] border-l-4 border-[#f9f4dc] pl-4">先天因果 <span class="text-sm text-[#f9f4dc]/40 ml-2">(最多选择两项)</span></h3>
                  <button @click="player.refreshKarmas()" class="text-[#2dd4bf] hover:underline text-lg">刷新因果</button>
                </div>
                <div class="grid grid-cols-3 gap-4">
                  <div 
                    v-for="karma in player.availableKarmas" 
                    :key="karma.id"
                    @click="player.toggleKarma(karma)"
                    @mouseenter="showTooltip($event, karma)"
                    @mouseleave="hideTooltip"
                    :class="[
                      'relative p-4 border transition-all cursor-pointer text-center group',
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
            <div v-else-if="currentPage === 2" :key="2" class="space-y-8">
              <label class="text-2xl tracking-widest block mb-6">过往出身</label>
              <div class="grid grid-cols-3 gap-4">
                <button 
                  v-for="bg in backgrounds" 
                  :key="bg"
                  @click="player.background = bg"
                  :class="['text-xl py-4 border transition-all', player.background === bg ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/30 hover:border-[#f9f4dc]']"
                >
                  {{ bg }}
                </button>
              </div>
              
              <div v-if="player.background === '自定义'" class="mt-8 animate-fade-in">
                <label class="text-xl tracking-widest block mb-4 text-[#f9f4dc]/60">请自述来历</label>
                <textarea 
                  v-model="player.customBackground"
                  rows="4"
                  placeholder="寥寥数语，尽书平生..."
                  class="w-full bg-transparent border border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-xl p-4 transition-colors font-['Long_Cang'] resize-none"
                ></textarea>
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
            <div v-else-if="currentPage === 4" :key="4" class="space-y-8">
              <div class="bg-white/5 p-8 border border-[#f9f4dc]/10 rounded relative overflow-hidden">
                <div class="absolute top-0 right-0 opacity-10 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
                  <div class="w-64 h-64 border-[20px] border-[#f9f4dc] rounded-full"></div>
                </div>
                
                <div class="grid grid-cols-2 gap-y-6 relative z-10">
                  <div>
                    <span class="text-[#f9f4dc]/50 text-lg block">姓名</span>
                    <span class="text-3xl">{{ player.name }}</span>
                  </div>
                  <div>
                    <span class="text-[#f9f4dc]/50 text-lg block">骨龄 / 阴阳</span>
                    <span class="text-3xl">{{ player.age }} / {{ player.gender }}</span>
                  </div>
                  <div>
                    <span class="text-[#f9f4dc]/50 text-lg block">出身</span>
                    <span class="text-3xl">{{ player.finalBackground }}</span>
                  </div>
                  <div>
                    <span class="text-[#f9f4dc]/50 text-lg block">降生点</span>
                    <span class="text-3xl">{{ player.birthPlace }}</span>
                  </div>
                  <div class="col-span-2">
                    <span class="text-[#f9f4dc]/50 text-lg block">先天因果</span>
                    <div class="flex space-x-4 mt-2">
                      <span v-for="k in player.selectedKarmas" :key="k.id" class="px-3 py-1 border border-[#2dd4bf] text-[#2dd4bf] text-xl">{{ k.name }}</span>
                      <span v-if="player.selectedKarmas.length === 0" class="text-xl text-[#f9f4dc]/30">无</span>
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
        <div class="mt-auto pt-6 flex justify-between items-center">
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