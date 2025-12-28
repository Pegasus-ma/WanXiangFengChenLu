<script setup lang="ts">
import { usePlayerStore, InventoryItem } from '../../store/player'

const props = defineProps<{
  attributeNames: Record<string, string>
  finalAttributes: Record<string, number>
  finalItems: InventoryItem[]
}>()

const emit = defineEmits(['show-tooltip', 'hide-tooltip'])

const player = usePlayerStore()

const getAttrColor = (val: number, base: number = 5) => {
  if (val > base) return 'text-green-400'
  if (val < base) return 'text-red-400'
  return 'text-[#f9f4dc]'
}
</script>

<template>
  <div class="flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar pr-2">
    <div class="bg-white/5 p-6 border border-[#f9f4dc]/10 rounded relative overflow-hidden my-auto">
      <div class="absolute top-0 right-0 opacity-5 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
        <div class="w-64 h-64 border-[20px] border-[#f9f4dc] rounded-full"></div>
      </div>
      
      <div class="grid grid-cols-3 gap-6 relative z-10">
        <div class="col-span-1">
          <span class="text-[#f9f4dc]/50 text-sm block mb-1">姓名</span>
          <span class="text-3xl font-['Zhi_Mang_Xing'] text-[#f9f4dc]">{{ player.name }}</span>
        </div>
        <div class="col-span-1">
          <span class="text-[#f9f4dc]/50 text-sm block mb-1">骨龄 / 阴阳</span>
          <span class="text-2xl text-[#f9f4dc]">{{ player.age }} / {{ player.gender }}</span>
        </div>
        <div class="col-span-1">
          <span class="text-[#f9f4dc]/50 text-sm block mb-1">降生点</span>
          <span class="text-2xl text-[#f9f4dc]">{{ player.birthPlace }}</span>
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
              @mouseenter="$emit('show-tooltip', $event, k)"
              @mouseleave="$emit('hide-tooltip')"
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