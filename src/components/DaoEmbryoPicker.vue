<script setup lang="ts">
import { DaoEmbryo } from '../store/player'

const props = defineProps<{
  show: boolean
  daoEmbryos: DaoEmbryo[]
}>()

const emit = defineEmits(['select', 'close'])
</script>

<template>
  <div v-if="show" class="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md p-8">
    <div class="relative w-full max-w-2xl bg-[#1a1a1a] border-2 border-[#f9f4dc]/30 p-8 shadow-2xl">
      <h3 class="text-3xl tracking-[0.5em] text-center mb-8 text-[#f9f4dc]">感应诸天道胎</h3>
      <div class="grid grid-cols-2 gap-6">
        <button
          v-for="dao in daoEmbryos"
          :key="dao.id"
          @click="$emit('select', dao)"
          class="p-6 border border-[#f9f4dc]/10 hover:border-[#2dd4bf] hover:bg-[#2dd4bf]/5 transition-all text-left group"
        >
          <div class="text-2xl text-[#f9f4dc] group-hover:text-[#2dd4bf] mb-2">{{ dao.name }}</div>
          <div class="text-sm text-[#f9f4dc]/40 font-['Long_Cang']">{{ dao.description.slice(0, 20) }}...</div>
        </button>
      </div>
      <button @click="$emit('close')" class="mt-8 w-full py-3 border border-red-900/30 text-red-400 hover:bg-red-900/10 transition-all">放弃感应</button>
    </div>
  </div>
</template>