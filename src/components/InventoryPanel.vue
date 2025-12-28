<script setup>
import { ref } from 'vue'

const activeInventoryTab = ref('bag') // 'bag' or 'ring'

// 模拟数据，未来可以从 store 获取
const inventorySlots = 25
</script>

<template>
  <div class="inventory-panel flex flex-col h-full min-h-0">
    <!-- 标签切换 -->
    <div class="flex border-b border-[#f9f4dc]/10 mb-3">
      <button 
        @click="activeInventoryTab = 'bag'" 
        :class="['px-4 py-2 text-sm font-bold transition-colors font-long-cang tracking-widest', activeInventoryTab === 'bag' ? 'text-[#2dd4bf] border-b-2 border-[#2dd4bf]' : 'text-[#f9f4dc]/40']"
      >
        随身行李
      </button>
      <button 
        @click="activeInventoryTab = 'ring'" 
        :class="['px-4 py-2 text-sm font-bold transition-colors font-long-cang tracking-widest', activeInventoryTab === 'ring' ? 'text-[#2dd4bf] border-b-2 border-[#2dd4bf]' : 'text-[#f9f4dc]/40']"
      >
        储物戒
      </button>
    </div>

    <!-- 物品网格 -->
    <div class="flex-1 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-[#f9f4dc]/10">
      <div class="grid grid-cols-5 gap-2">
        <div 
          v-for="i in inventorySlots" 
          :key="i" 
          class="aspect-square rounded border flex items-center justify-center text-lg transition-all hover:border-[#2dd4bf]/50 cursor-pointer bg-black/20 border-[#f9f4dc]/5"
        >
          <!-- 示例物品渲染逻辑 -->
          <template v-if="activeInventoryTab === 'bag'">
            <span v-if="i === 1" class="text-lg">🍞</span>
            <span v-else-if="i === 2" class="text-lg">🧪</span>
          </template>
          <template v-else-if="activeInventoryTab === 'ring'">
            <span v-if="i === 1" class="text-lg">🗡️</span>
          </template>
          <span v-else class="opacity-0">.</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scrollbar-thin::-webkit-scrollbar { width: 4px; }
.scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
.scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(249, 244, 220, 0.1); border-radius: 10px; }
</style>