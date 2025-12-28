<script setup lang="ts">
const props = defineProps<{
  show: boolean
  x: number
  y: number
  title: string
  content: string
}>()
</script>

<template>
  <div
    v-if="show"
    class="fixed z-[100] pointer-events-none bg-[#1a1a1a] border border-[#f9f4dc]/30 p-4 shadow-2xl max-w-xs animate-fade-in"
    :style="{ left: x + 'px', top: y + 'px' }"
  >
    <h4 class="text-[#2dd4bf] text-xl mb-2 border-b border-[#2dd4bf]/20 pb-1">{{ title }}</h4>
    <p class="text-[#f9f4dc]/80 font-['Long_Cang'] text-lg">{{ content }}</p>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>