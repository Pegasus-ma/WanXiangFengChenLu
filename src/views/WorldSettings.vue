<script setup>
import { usePresetStore } from '../store/presets'
import { useSettingsStore } from '../store/settings'

const emit = defineEmits(['back'])
const presetStore = usePresetStore()
const settingsStore = useSettingsStore()

const getAssetUrl = (path) => {
  return new URL(`../assets/${path}`, import.meta.url).href
}

const selectPreset = (id) => {
  presetStore.selectPreset(id)
}
</script>

<template>
  <div class="relative w-full h-full bg-black overflow-hidden flex items-center justify-center">
    <!-- 背景图层 (复用主界面风格) -->
    <div
      class="absolute inset-0 z-0 ink-filter opacity-40"
      :style="{ backgroundImage: `url(${getAssetUrl('picture/主界面背景图.jpeg')})` }"
      style="background-size: cover; background-position: center;"
    >
      <div class="absolute inset-0 bg-black/60"></div>
    </div>

    <!-- 内容区域 -->
    <div class="relative z-10 w-[80%] h-[80%] bg-[#f9f4dc]/5 backdrop-blur-md border border-[#f9f4dc]/20 p-12 flex flex-col">
      <!-- 标题 -->
      <div class="flex justify-between items-center mb-12">
        <h2 class="text-5xl font-['Zhi_Mang_Xing'] text-[#f9f4dc] tracking-widest">天道法则</h2>
        <button 
          @click="emit('back')"
          class="text-2xl font-['Long_Cang'] text-[#f9f4dc]/60 hover:text-[#2dd4bf] transition-colors tracking-widest"
        >
          [ 返回归途 ]
        </button>
      </div>

      <div class="flex-1 overflow-y-auto custom-scrollbar pr-4">
        <!-- 世界预设 -->
        <section class="mb-12">
          <h3 class="text-2xl font-['Ma_Shan_Zheng'] text-[#2dd4bf] mb-6 border-b border-[#2dd4bf]/30 pb-2">世界预设</h3>
          <div class="grid grid-cols-2 gap-6">
            <div 
              v-for="preset in presetStore.presets" 
              :key="preset.id"
              @click="selectPreset(preset.id)"
              :class="[
                'p-6 border transition-all cursor-pointer group',
                presetStore.currentPresetId === preset.id 
                  ? 'border-[#2dd4bf] bg-[#2dd4bf]/10' 
                  : 'border-[#f9f4dc]/10 bg-white/5 hover:border-[#2dd4bf]/50'
              ]"
            >
              <div class="flex justify-between items-start mb-4">
                <span class="text-xl font-bold text-[#f9f4dc] group-hover:text-[#2dd4bf] transition-colors">{{ preset.name }}</span>
                <div v-if="presetStore.currentPresetId === preset.id" class="text-[#2dd4bf] text-sm">当前启用</div>
              </div>
              <p class="text-[#f9f4dc]/60 text-sm leading-relaxed font-['Long_Cang']">{{ preset.worldDescription }}</p>
            </div>
          </div>
        </section>

        <!-- 基础设置 -->
        <section>
          <h3 class="text-2xl font-['Ma_Shan_Zheng'] text-[#2dd4bf] mb-6 border-b border-[#2dd4bf]/30 pb-2">基础法则</h3>
          <div class="space-y-8 max-w-2xl">
            <div class="flex items-center justify-between">
              <span class="text-[#f9f4dc]/80 font-['Long_Cang'] text-xl">文字演化速度</span>
              <div class="flex items-center space-x-4 w-64">
                <input 
                  type="range" 
                  min="10" 
                  max="100" 
                  v-model="settingsStore.textSpeed"
                  class="flex-1 accent-[#2dd4bf]"
                >
                <span class="text-[#2dd4bf] font-mono w-8 text-right">{{ settingsStore.textSpeed }}</span>
              </div>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-[#f9f4dc]/80 font-['Long_Cang'] text-xl">大道音律</span>
              <div class="flex items-center space-x-4 w-64">
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  v-model="settingsStore.volume"
                  class="flex-1 accent-[#2dd4bf]"
                >
                <span class="text-[#2dd4bf] font-mono w-8 text-right">{{ settingsStore.volume }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ink-filter {
  filter: grayscale(0.2) contrast(1.05) brightness(1.1);
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(249, 244, 220, 0.05);
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(45, 212, 191, 0.3);
  border-radius: 2px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(45, 212, 191, 0.5);
}
</style>