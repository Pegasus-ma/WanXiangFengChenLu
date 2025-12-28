<script setup lang="ts">
import { usePlayerStore } from '../../store/player'

const props = defineProps<{
  birthPlaces: string[]
}>()

const player = usePlayerStore()
</script>

<template>
  <div class="space-y-8">
    <label class="text-2xl tracking-widest block mb-6 text-[#f9f4dc]">降生之地</label>
    <div class="grid grid-cols-3 gap-4">
      <button 
        v-for="place in birthPlaces" 
        :key="place"
        @click="player.birthPlace = place"
        :class="['text-xl py-4 border transition-all', player.birthPlace === place ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/30 hover:border-[#f9f4dc] text-[#f9f4dc]']"
      >
        {{ place }}
      </button>
    </div>
    <p class="mt-8 text-[#f9f4dc]/40 text-center italic font-['Long_Cang']">—— 世界地图绘制中，此处仅作初步抉择 ——</p>
  </div>
</template>