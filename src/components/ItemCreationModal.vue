<script setup lang="ts">
import { ref } from 'vue'
import { InventoryItem } from '../store/player'

const props = defineProps<{
  show: boolean
  item: InventoryItem
  isEditing: boolean
}>()

const emit = defineEmits(['save', 'close'])

const itemTypes = ['消耗品', '装备', '材料', '任务物品', '其他'] as const

const handleSave = () => {
  emit('save')
}
</script>

<template>
  <div v-if="show" class="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-8">
    <div class="relative w-full max-w-xl bg-[#1a1a1a] border-2 border-[#f9f4dc]/30 p-8 shadow-2xl space-y-6">
      <h3 class="text-3xl tracking-[0.5em] text-center text-[#f9f4dc]">
        {{ isEditing ? '修改初始之物' : '创造初始之物' }}
      </h3>
      <div class="space-y-4">
        <div class="flex flex-col space-y-1">
          <span class="text-sm text-[#f9f4dc]/40">物品名称</span>
          <input v-model="item.name" type="text" class="bg-transparent border-b border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl py-1 text-[#f9f4dc]" />
        </div>
        <div class="flex flex-col space-y-1">
          <span class="text-sm text-[#f9f4dc]/40">物品种类</span>
          <select v-model="item.type" class="bg-[#1a1a1a] border-b border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl py-1 text-[#f9f4dc]">
            <option v-for="t in itemTypes" :key="t" :value="t">{{ t }}</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col space-y-1">
            <span class="text-sm text-[#f9f4dc]/40">物品属性</span>
            <input v-model="item.attributes" type="text" placeholder="如：锋利、沉重" class="bg-transparent border-b border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl py-1 text-[#f9f4dc]" />
          </div>
          <div class="flex flex-col space-y-1">
            <span class="text-sm text-[#f9f4dc]/40">物品效果</span>
            <input v-model="item.effect" type="text" placeholder="如：攻击力+10" class="bg-transparent border-b border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl py-1 text-[#f9f4dc]" />
          </div>
        </div>
        <div class="flex flex-col space-y-1">
          <span class="text-sm text-[#f9f4dc]/40">详细描述</span>
          <textarea v-model="item.description" rows="3" class="bg-transparent border border-[#f9f4dc]/20 focus:border-[#2dd4bf] outline-none text-xl p-2 resize-none font-['Long_Cang'] text-[#f9f4dc]"></textarea>
        </div>
      </div>
      <div class="flex space-x-4 pt-4">
        <button @click="handleSave" class="flex-1 py-3 bg-[#2dd4bf] text-black font-bold hover:brightness-110 transition-all">完成创建</button>
        <button @click="$emit('close')" class="flex-1 py-3 border border-red-900/30 text-red-400 hover:bg-red-900/10 transition-all">取消</button>
      </div>
    </div>
  </div>
</template>