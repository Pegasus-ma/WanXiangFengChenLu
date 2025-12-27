<script setup>
import { ref, onMounted } from 'vue'
defineEmits(['start-game', 'load-game', 'open-encyclopedia', 'open-settings', 'test-mode'])

const inkSpots = ref([])
// 使用 new URL 动态引入资源，确保 Vite 在开发和打包后都能正确识别路径
const getAssetUrl = (path) => {
  return new URL(`../assets/${path}`, import.meta.url).href
}

const textures = [
  getAssetUrl('texture/墨点.png'),
  getAssetUrl('texture/墨点2.png'),
  getAssetUrl('texture/墨点3.png'),
  getAssetUrl('texture/墨点4.png')
]

let lastSpotPos = { top: 0, left: 0 }

const generateInkSpot = () => {
  const id = Date.now() + Math.random()
  
  let top, left, dist
  let attempts = 0
  
  // 尝试生成一个与上一次位置保持距离的随机点
  do {
    top = Math.random() * 25 - 5 // 覆盖主标题高度范围
    left = Math.random() * 50 - 5 // 覆盖主标题宽度范围
    dist = Math.sqrt(Math.pow(top - lastSpotPos.top, 2) + Math.pow(left - lastSpotPos.left, 2))
    attempts++
  } while (dist < 15 && attempts < 10)
  
  lastSpotPos = { top, left }

  const spot = {
    id,
    style: {
      top: `${top}%`,
      left: `${left}%`,
      transform: `rotate(${Math.random() * 360}deg) scale(${0.5 + Math.random() * 0.5})`,
      backgroundImage: `url(${textures[Math.floor(Math.random() * textures.length)]})`,
      opacity: 0.2 + Math.random() * 0.15
    }
  }
  
  if (inkSpots.value.length >= 3) {
    inkSpots.value.shift()
  }
  inkSpots.value.push(spot)
  
  setTimeout(() => {
    inkSpots.value = inkSpots.value.filter(s => s.id !== id)
  }, 8000)
}

onMounted(() => {
  setInterval(generateInkSpot, 4000)
  generateInkSpot()
})
</script>

<template>
  <div class="relative w-full h-full bg-black overflow-hidden">
    <!-- 背景图层 -->
    <div
      class="absolute inset-0 z-0 ink-filter"
      :style="{ backgroundImage: `url(${getAssetUrl('picture/主界面背景图.jpeg')})` }"
      style="background-size: cover; background-position: center;"
    >
      <!-- 水墨风格滤镜与遮罩 (极高通透度) -->
      <div class="absolute inset-0 bg-white/5 backdrop-contrast-110 backdrop-brightness-105"></div>
      <div class="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
      <div class="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-transparent"></div>
    </div>

    <!-- 背景装饰（移除玄青色氛围光） -->
    <div class="absolute inset-0 opacity-0 pointer-events-none z-10">
    </div>

    <!-- 左上角标题 -->
    <div class="absolute top-[8%] left-[6%] z-20 animate-fade-in select-none flex items-start">
      <div class="relative group flex items-start">
        <div class="relative">
          <!-- 艺术标题主体 (Zhi Mang Xing 极具古风韵味) -->
          <h1 class="art-title text-[clamp(4.5rem,14vw,9rem)] tracking-[0.1em] text-[#f9f4dc] font-['Zhi_Mang_Xing']">
            万象天衍录
          </h1>
          
          <!-- 标题背景：动态随机生成的墨点特效 -->
          <div class="absolute inset-0 -z-10 overflow-visible pointer-events-none">
            <transition-group name="ink">
              <div
                v-for="spot in inkSpots"
                :key="spot.id"
                class="absolute w-64 h-64 mix-blend-screen animate-ink-spot-dynamic"
                :style="spot.style"
                style="background-size: contain; background-repeat: no-repeat; filter: brightness(1.5);"
              ></div>
            </transition-group>
          </div>
          
          <!-- 副标题与墨痕装饰线 -->
          <div class="relative mt-[-1.5rem] ml-4">
            <!-- 艺术化细长墨痕装饰线 (使用墨笔线-直.png) - 加粗 -->
            <div
              class="h-[24px] w-[66%] relative overflow-visible mix-blend-screen opacity-90"
              :style="{ backgroundImage: `url(${getAssetUrl('texture/墨笔线-直.png')})` }"
              style="background-size: 100% 100%; background-repeat: no-repeat; filter: brightness(2.0);"
            >
              <!-- 墨痕起始点的重墨感 -->
              <div class="absolute -left-4 -top-2 w-10 h-10 bg-white/15 blur-xl rounded-full"></div>
            </div>
            <p class="mt-1 text-[#f9f4dc]/85 tracking-[0.8em] text-2xl font-['Long_Cang'] border-l-[2px] border-white/15 pl-12 leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              本是红尘梦中客，百年回首满身霜
            </p>
          </div>

          <!-- 古风印章装饰 (朱砂红略微提亮) - 放大一倍并紧贴主标题 -->
          <div class="absolute top-4 -right-14 flex flex-col items-center justify-center border-[2px] border-[#6b1212]/80 p-2 rounded-[2px] rotate-[8deg] bg-[#6b1212]/10 backdrop-blur-[2px] shadow-[0_0_12px_rgba(107,18,18,0.25)] scale-125">
            <span class="text-[#6b1212] font-['Ma_Shan_Zheng'] text-2xl leading-none [writing-mode:vertical-rl] tracking-widest opacity-90">尘风</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 右下角斜向按钮组 -->
    <div class="absolute bottom-[12%] right-[8%] z-20 flex flex-col items-end space-y-12">
      <button
        @click="$emit('start-game')"
        class="group relative flex flex-col items-end transition-all hover:translate-x-[-15px] translate-x-0"
      >
        <div class="flex items-center justify-end">
          <span class="text-[clamp(1.8rem,5vw,3.5rem)] font-bold tracking-[0.2em] text-[#f9f4dc] group-hover:text-[#2dd4bf] transition-all duration-300 drop-shadow-lg font-['Ma_Shan_Zheng']">寻仙问道</span>
        </div>
        <!-- 下划线与副标题 -->
        <div class="w-0 group-hover:w-full h-[2px] bg-[#2dd4bf] transition-all duration-500 mt-1 relative">
          <span class="absolute right-0 top-2 opacity-0 group-hover:opacity-100 transition-all duration-500 text-[#2dd4bf] text-lg font-['Long_Cang'] whitespace-nowrap tracking-widest">开始新游戏</span>
        </div>
      </button>

      <button
        @click="$emit('load-game')"
        class="group relative flex flex-col items-end translate-x-12 transition-all hover:translate-x-[-3px]"
      >
        <div class="flex items-center justify-end">
          <span class="text-[clamp(1.8rem,5vw,3.5rem)] font-bold tracking-[0.2em] text-[#f9f4dc]/60 group-hover:text-[#2dd4bf] transition-all duration-300 drop-shadow-lg font-['Ma_Shan_Zheng']">回梦游仙</span>
        </div>
        <!-- 下划线与副标题 -->
        <div class="w-0 group-hover:w-full h-[2px] bg-[#2dd4bf] transition-all duration-500 mt-1 relative">
          <span class="absolute right-0 top-2 opacity-0 group-hover:opacity-100 transition-all duration-500 text-[#2dd4bf] text-lg font-['Long_Cang'] whitespace-nowrap tracking-widest">载入存档</span>
        </div>
      </button>

      <button
        @click="$emit('open-encyclopedia')"
        class="group relative flex flex-col items-end translate-x-24 transition-all hover:translate-x-[9px]"
      >
        <div class="flex items-center justify-end">
          <span class="text-[clamp(1.8rem,5vw,3.5rem)] font-bold tracking-[0.2em] text-[#f9f4dc]/40 group-hover:text-[#2dd4bf] transition-all duration-300 drop-shadow-lg font-['Ma_Shan_Zheng']">红尘万象</span>
        </div>
        <!-- 下划线与副标题 -->
        <div class="w-0 group-hover:w-full h-[2px] bg-[#2dd4bf] transition-all duration-500 mt-1 relative">
          <span class="absolute right-0 top-2 opacity-0 group-hover:opacity-100 transition-all duration-500 text-[#2dd4bf] text-lg font-['Long_Cang'] whitespace-nowrap tracking-widest">万象百科</span>
        </div>
      </button>

      <button
        @click="$emit('open-settings')"
        class="group relative flex flex-col items-end translate-x-32 transition-all hover:translate-x-[15px]"
      >
        <div class="flex items-center justify-end">
          <span class="text-[clamp(1.8rem,5vw,3.5rem)] font-bold tracking-[0.2em] text-[#f9f4dc]/30 group-hover:text-[#2dd4bf] transition-all duration-300 drop-shadow-lg font-['Ma_Shan_Zheng']">天道法则</span>
        </div>
        <!-- 下划线与副标题 -->
        <div class="w-0 group-hover:w-full h-[2px] bg-[#2dd4bf] transition-all duration-500 mt-1 relative">
          <span class="absolute right-0 top-2 opacity-0 group-hover:opacity-100 transition-all duration-500 text-[#2dd4bf] text-lg font-['Long_Cang'] whitespace-nowrap tracking-widest">世界设置</span>
        </div>
      </button>
      <button
        @click="$emit('test-mode')"
        class="group relative flex flex-col items-end translate-x-40 transition-all hover:translate-x-[21px]"
      >
        <div class="flex items-center justify-end">
          <span class="text-[clamp(1.2rem,3vw,2rem)] font-bold tracking-[0.2em] text-red-500/40 group-hover:text-red-500 transition-all duration-300 drop-shadow-lg font-['Ma_Shan_Zheng']">测试者模式</span>
        </div>
        <div class="w-0 group-hover:w-full h-[1px] bg-red-500 transition-all duration-500 mt-1 relative">
          <span class="absolute right-0 top-2 opacity-0 group-hover:opacity-100 transition-all duration-500 text-red-500 text-sm font-['Long_Cang'] whitespace-nowrap tracking-widest">直接进入游戏</span>
        </div>
      </button>
    </div>

    <!-- 版本信息 -->
    <p class="absolute bottom-8 left-8 text-gray-600 text-xs font-mono">VER 0.1.0 | LOCAL_COMPUTE_MODE</p>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.8s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slowZoom {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.animate-slow-zoom {
  animation: slowZoom 30s ease-in-out infinite;
}

.ink-filter {
  filter: grayscale(0.2) contrast(1.05) brightness(1.1);
}

.art-title {
  background: linear-gradient(to bottom, #fff 30%, #ccc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 15px rgba(255, 255, 255, 0.3));
  position: relative;
  display: inline-block;
}

.art-title::after {
  content: '万象天衍录';
  position: absolute;
  left: 0;
  top: 0;
  z-index: -1;
  -webkit-text-fill-color: initial;
  text-shadow:
    2px 2px 0px #000,
    -1px -1px 0px #fff,
    0 0 30px rgba(255, 255, 255, 0.4);
  opacity: 0.3;
}

@keyframes inkSpotDynamic {
  0% { transform: scale(0.3) rotate(0deg); opacity: 0; }
  20% { transform: scale(1) rotate(10deg); opacity: 0.6; }
  100% { transform: scale(1.2) rotate(20deg); opacity: 0; }
}

.animate-ink-spot-dynamic {
  animation: inkSpotDynamic 8s ease-out forwards;
}

.ink-enter-active, .ink-leave-active {
  transition: opacity 2s;
}
.ink-enter-from, .ink-leave-to {
  opacity: 0;
}

.art-ink-stroke {
  filter: drop-shadow(0 0 8px rgba(112, 45, 255, 0.4));
  mask-image: linear-gradient(to right, black 70%, transparent);
}

.art-ink-stroke::before {
  content: '';
  position: absolute;
  inset: 0;
  background: url("data:image/svg+xml,%3Csvg viewBox='0 0 100 10' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 5 Q 25 2, 50 5 T 100 5' stroke='white' fill='transparent'/%3E%3C/svg%3E");
  opacity: 0.3;
}
</style>