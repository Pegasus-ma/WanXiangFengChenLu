<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from '../store/game'

const game = useGameStore()
const emit = defineEmits(['enter-region'])

const showFullMap = ref(false)

// 调试模式
const debugMode = ref(true)

const regions = ref([
  { id: 'tian_yin', name: '天胤', x: 47.6, y: 49.1, radius: 5 },
  { id: 'dong_li', name: '东离', x: 82.0, y: 56.5, radius: 6 },
  { id: 'bei_xu', name: '北墟', x: 69.1, y: 33.7, radius: 5 },
  { id: 'gu_li', name: '古黎国', x: 32.8, y: 85.6, radius: 5 },
  { id: 'xi_huang', name: '西荒', x: 20.7, y: 43.0, radius: 7 },
  { id: 'yun_zhang_ze', name: '云瘴泽', x: 64.5, y: 71.1, radius: 4 },
  { id: 'tian_xi_yuan', name: '天溪原', x: 25.8, y: 81.8, radius: 4 },
  { id: 'yao_shou_jiang', name: '瑶寿疆', x: 28.5, y: 23.5, radius: 5 },
  { id: 'bei_ji', name: '北极圣域', x: 44.5, y: 14.8, radius: 6 },
  { id: 'zi_xian_dao', name: '紫仙岛', x: 7.8, y: 10.9, radius: 3 },
  { id: 'han_zhou', name: '寒州群岛', x: 57.5, y: 3.9, radius: 3 },
  { id: 'shui_yue', name: '水月群岛', x: 87.8, y: 31.3, radius: 3 },
  { id: 'yun_long_wan', name: '蕴龙湾', x: 52.0, y: 72.8, radius: 4 },
  { id: 'nan_su_dao', name: '南宿岛', x: 96.1, y: 80.3, radius: 3 },
])

const hoveredRegion = ref(null)

const handleMapClick = (e) => {
  if (debugMode.value) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1)
    const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1)
    console.log(`Map Clicked: { x: ${x}, y: ${y} }`)
  }
}

const onRegionClick = (region) => {
  game.currentLocation = region.name
  game.setMapLevel('local')
  emit('enter-region', region)
  showFullMap.value = false
}

const getAssetUrl = (path) => new URL(`../assets/${path}`, import.meta.url).href

const currentMapImg = computed(() => getAssetUrl('map/世界地图.png'))

const mapStyle = computed(() => {
  if (game.currentMapLevel === 'local') {
    const region = regions.value.find(r => r.name === game.currentLocation)
    if (region) {
      return {
        transform: `scale(3) translate(${50 - region.x}%, ${50 - region.y}%)`,
        transformOrigin: 'center'
      }
    }
  }
  return {}
})
</script>

<template>
  <div class="world-map-component">
    <!-- 小地图框 -->
    <div
      @click="showFullMap = true"
      class="aspect-video rounded-lg border border-[#f9f4dc]/20 overflow-hidden relative group bg-black/40 cursor-pointer hover:border-[#2dd4bf]/50 transition-all shadow-lg hover:shadow-[#2dd4bf]/10"
    >
      <div class="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10"></div>
      <img
        :src="getAssetUrl('map/世界地图.png')"
        class="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 sepia-[0.3]"
      />
      <div class="absolute inset-0 flex items-center justify-center z-20">
        <span class="text-3xl opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-[0_0_10px_rgba(0,0,0,1)]">🗺️</span>
      </div>
      <div class="absolute bottom-3 right-3 text-xs bg-black/60 text-[#f9f4dc] px-3 py-1 rounded backdrop-blur-sm border border-[#f9f4dc]/10 font-long-cang tracking-widest z-20">
        {{ game.currentLocation || '青云山脉 · 外围' }}
      </div>
    </div>

    <!-- 全屏遮罩层 -->
    <Transition name="fade-map">
      <div v-if="showFullMap" class="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-md flex items-center justify-center p-8">
        <div class="relative w-full max-w-6xl aspect-video shadow-[0_0_100px_rgba(0,0,0,1)] border-2 border-[#f9f4dc]/20 rounded-2xl overflow-hidden animate-pop-in">
          <!-- 关闭按钮 -->
          <button
            @click.stop="showFullMap = false"
            class="absolute top-6 right-6 w-12 h-12 rounded-full bg-black/60 border border-[#f9f4dc]/20 text-[#f9f4dc] flex items-center justify-center text-2xl hover:bg-[#2dd4bf] hover:text-black transition-all z-[10001] font-bold"
          >
            ✕
          </button>
          
          <!-- 地图内容 -->
          <div class="world-map-wrapper relative w-full h-full bg-[#0a0a0a] overflow-hidden group/map">
            <div class="absolute inset-0 bg-[#f9f4dc] opacity-[0.03] pointer-events-none"></div>
            <div class="map-container relative w-full h-full transition-all duration-700 ease-in-out" :style="mapStyle" @click="handleMapClick">
              <img :src="currentMapImg" class="w-full h-full object-contain opacity-80 sepia-[0.4] contrast-[1.2] brightness-[0.8]" :class="{ 'blur-[1px]': game.currentMapLevel === 'local' }" />
              <img :src="getAssetUrl('texture/墨痕.png')" class="absolute top-0 left-0 w-full h-full object-cover opacity-20 pointer-events-none mix-blend-multiply" />
              <div class="absolute inset-0 z-10 pointer-events-auto" v-if="game.currentMapLevel === 'world'">
                <div
                  v-for="region in regions" :key="region.id"
                  class="absolute cursor-pointer group/region"
                  :style="{ left: region.x + '%', top: region.y + '%', width: region.radius * 2 + '%', height: region.radius * 4 + '%', transform: 'translate(-50%, -50%)' }"
                  @click.stop="onRegionClick(region)"
                  @mouseenter="hoveredRegion = region.name"
                  @mouseleave="hoveredRegion = null"
                >
                  <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-[#2dd4bf] rounded-full shadow-[0_0_10px_#2dd4bf] opacity-0 group-hover/region:opacity-100 transition-opacity animate-pulse"></div>
                  <div class="absolute inset-0 border-2 border-[#2dd4bf]/0 group-hover/region:border-[#2dd4bf]/30 rounded-full transition-all scale-75 group-hover/region:scale-100 bg-[#2dd4bf]/0 group-hover/region:bg-[#2dd4bf]/5"></div>
                </div>
              </div>
            </div>
            <Transition name="fade">
              <div v-if="hoveredRegion" class="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-black/80 border border-[#2dd4bf]/50 rounded-full text-[#2dd4bf] text-sm font-long-cang tracking-widest backdrop-blur-sm z-20 pointer-events-none">{{ hoveredRegion }}</div>
            </Transition>
            <div class="absolute inset-0 border border-[#f9f4dc]/10 pointer-events-none"></div>
            <div class="absolute top-2 left-2 w-4 h-4 border-t border-l border-[#2dd4bf]/40"></div>
            <div class="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-[#2dd4bf]/40"></div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.world-map-wrapper { box-shadow: inset 0 0 50px rgba(0,0,0,0.5); }
.fade-map-enter-active, .fade-map-leave-active { transition: opacity 0.3s ease; }
.fade-map-enter-from, .fade-map-leave-to { opacity: 0; }
.animate-pop-in { animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
@keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>