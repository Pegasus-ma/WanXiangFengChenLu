<script setup>
import { computed, ref } from 'vue'
import { usePlayerStore } from '../store/player'

const statuses = ref([
  { id: 's1', name: '淋湿', type: 'debuff' },
  { id: 's2', name: '轻伤', type: 'debuff' }
])

defineEmits(['open-character'])

const player = usePlayerStore()

const attributeMap = computed(() => ({
  '力': player.attributes.strength,
  '根': player.attributes.constitution,
  '灵': player.attributes.spirituality,
  '神': player.attributes.perception,
  '运': player.attributes.luck,
  '魅': player.attributes.charisma
}))
</script>

<template>
  <div class="player-stats-module flex flex-col h-full">
    <!-- 玩家基本信息 (点击触发 open-character) -->
    <div 
      class="flex items-center justify-between mb-4 cursor-pointer hover:opacity-80 px-1 transition-opacity" 
      @click="$emit('open-character')"
    >
      <div class="flex items-center">
        <div class="w-10 h-10 rounded bg-[#2dd4bf]/10 flex items-center justify-center mr-3 text-xl border border-[#2dd4bf]/20">👤</div>
        <span class="text-lg font-bold truncate max-w-[100px] font-zhi-mang tracking-wider text-[#f9f4dc]">{{ player.name || '无名修士' }}</span>
      </div>
      <span class="text-xs px-2 py-1 rounded bg-[#2dd4bf]/10 text-[#2dd4bf] border border-[#2dd4bf]/20">LV.{{ player.level }}</span>
    </div>
    
    <!-- 滚动区域：包含血条、经验、属性、状态 -->
    <div class="space-y-4 text-xs overflow-y-auto scrollbar-none px-1 flex-1">
      <!-- 生命与法力 -->
      <div class="space-y-2">
        <div class="flex justify-between text-[#f9f4dc]/60 font-bold font-long-cang">
          <span>生命 (HP)</span>
          <span>{{ player.hp }}/{{ player.maxHp }}</span>
        </div>
        <div class="h-2.5 w-full bg-black/40 rounded-full overflow-hidden border border-[#f9f4dc]/10">
          <div 
            class="h-full bg-gradient-to-r from-red-900 to-red-500 transition-all duration-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]" 
            :style="{ width: player.hpPercentage + '%' }"
          ></div>
        </div>
        
        <div class="flex justify-between text-[#f9f4dc]/60 font-bold font-long-cang">
          <span>法力 (MP)</span>
          <span>{{ player.mp }}/{{ player.maxMp }}</span>
        </div>
        <div class="h-2.5 w-full bg-black/40 rounded-full overflow-hidden border border-[#f9f4dc]/10">
          <div 
            class="h-full bg-gradient-to-r from-blue-900 to-blue-500 transition-all duration-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]" 
            :style="{ width: (player.mp / player.maxMp * 100) + '%' }"
          ></div>
        </div>
      </div>

      <!-- 修为进度 (EXP) -->
      <div class="p-2.5 rounded border-2 border-dashed border-[#2dd4bf]/20 bg-[#2dd4bf]/5">
        <div class="flex justify-between mb-2 font-long-cang">
          <span class="opacity-60 font-bold text-[#f9f4dc]">当前修为</span>
          <span class="font-bold text-[#2dd4bf]">{{ player.exp }} / {{ player.level * 100 }}</span>
        </div>
        <div class="h-2 w-full bg-black/20 rounded-full overflow-hidden">
          <div 
            class="h-full bg-[#2dd4bf] transition-all" 
            :style="{ width: (player.exp / (player.level * 100) * 100) + '%' }"
          ></div>
        </div>
      </div>
      
      <!-- 基础属性网格 -->
      <div class="grid grid-cols-3 gap-2">
        <div v-for="(val, key) in attributeMap" :key="key" class="p-2 rounded border border-[#f9f4dc]/10 text-center bg-white/5">
          <div class="text-[#f9f4dc]/40 scale-90 font-bold font-long-cang">{{ key }}</div>
          <div class="text-sm font-bold text-[#f9f4dc]">{{ val }}</div>
        </div>
      </div>

      <!-- 当前状态 -->
      <div class="pt-2">
        <div class="text-sm text-[#f9f4dc]/40 mb-2 font-bold font-long-cang tracking-widest">当前状态</div>
        <div class="flex flex-wrap gap-2">
          <span 
            v-for="status in statuses" 
            :key="status.id" 
            class="px-4 py-1.5 rounded bg-blue-500/10 text-blue-400 border-2 border-blue-500/30 text-sm font-bold shadow-sm font-long-cang"
          >
            {{ status.name }}
          </span>
          <span v-if="statuses.length === 0" class="text-sm text-[#f9f4dc]/20 italic font-long-cang">神清气爽</span>
        </div>
      </div>

      <!-- 先天因果 -->
      <div class="pt-2">
        <div class="text-sm text-[#f9f4dc]/40 mb-2 font-bold font-long-cang tracking-widest">先天因果</div>
        <div class="flex flex-wrap gap-2">
          <span 
            v-for="karma in player.selectedKarmas" 
            :key="karma.id" 
            class="px-4 py-1.5 rounded bg-[#2dd4bf]/10 text-[#2dd4bf] border-2 border-[#2dd4bf]/30 text-sm font-bold shadow-sm font-long-cang"
          >
            {{ karma.name }}
          </span>
          <span v-if="player.selectedKarmas.length === 0" class="text-sm text-[#f9f4dc]/20 italic font-long-cang">暂无因果</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scrollbar-none::-webkit-scrollbar { display: none; }
.scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
</style>
