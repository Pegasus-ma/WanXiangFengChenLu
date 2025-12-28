<script setup lang="ts">
import { usePlayerStore, Background } from '../../store/player'
import { BACKGROUND_POOL } from '../../data/backgrounds'

const props = defineProps<{
  attributeNames: Record<string, string>
}>()

const emit = defineEmits(['open-item-modal', 'remove-item'])

const player = usePlayerStore()

const getAttrColor = (val: number, base: number = 0) => {
  if (val > base) return 'text-green-400'
  if (val < base) return 'text-red-400'
  return 'text-[#f9f4dc]'
}
</script>

<template>
  <div class="space-y-6">
    <label class="text-2xl tracking-widest block mb-4 text-[#f9f4dc]">过往出身</label>
    <div class="grid grid-cols-5 gap-4">
      <button
        v-for="bg in BACKGROUND_POOL"
        :key="bg.id"
        @click="player.background = bg"
        :class="['text-xl py-3 border transition-all', player.background?.id === bg.id ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/30 hover:border-[#f9f4dc] text-[#f9f4dc]']"
      >
        {{ bg.name }}
      </button>
      <button
        @click="player.background = null"
        :class="['text-xl py-3 border transition-all', !player.background ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/30 hover:border-[#f9f4dc] text-[#f9f4dc]']"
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
            class="w-full bg-transparent border border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-2xl p-4 transition-colors font-['Long_Cang'] resize-none leading-relaxed text-[#f9f4dc]"
          ></textarea>
        </div>

        <!-- 属性修正分配 -->
        <div class="space-y-4">
          <label class="text-xl text-[#f9f4dc]/60 block">属性修正 (单项最高999)</label>
          <div class="grid grid-cols-3 gap-4">
            <div v-for="(label, key) in attributeNames" :key="key" class="flex items-center space-x-3 bg-white/5 p-2 border border-[#f9f4dc]/10">
              <span class="text-lg text-[#f9f4dc]/70 w-12">{{ label }}</span>
              <input 
                v-model.number="player.customBackground.modifiers[key as keyof typeof player.customBackground.modifiers]"
                type="number"
                min="-999"
                max="999"
                :class="['bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-xl w-full text-center', getAttrColor(player.customBackground.modifiers[key as keyof typeof player.customBackground.modifiers], 0)]"
              />
            </div>
          </div>
        </div>

        <!-- 初始物品创建 -->
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <label class="text-xl text-[#f9f4dc]/60">初始物品创建</label>
            <button @click="$emit('open-item-modal')" class="text-[#2dd4bf] border border-[#2dd4bf]/30 px-4 py-1 hover:bg-[#2dd4bf]/10 transition-all">+ 新增物品</button>
          </div>
          
          <div class="flex flex-wrap gap-3">
            <div
              v-for="(item, index) in player.customBackground.initialItems"
              :key="item.id"
              class="group relative flex items-center"
            >
              <span
                @click="$emit('open-item-modal', item, index)"
                class="px-3 py-1 bg-[#f9f4dc]/10 text-[#f9f4dc]/60 text-lg border border-[#f9f4dc]/5 hover:border-[#2dd4bf]/50 hover:text-[#2dd4bf] transition-all cursor-pointer"
              >
                {{ item.name }} x{{ item.count }}
              </span>
              <button
                @click.stop="$emit('remove-item', index)"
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
      <div class="absolute -right-8 -bottom-8 opacity-5 text-[12rem] pointer-events-none font-['Zhi_Mang_Xing'] text-[#f9f4dc]">
        {{ player.background ? player.background.name[0] : '我' }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(249, 244, 220, 0.1);
}
</style>