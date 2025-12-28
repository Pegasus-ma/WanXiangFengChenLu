<script setup>
const props = defineProps({
  date: {
    type: String,
    default: '甲子年 三月 十五'
  },
  location: {
    type: String,
    default: '清风镇 · 悦来客栈'
  }
})
</script>

<template>
  <div class="p-4 rounded-lg border border-[#f9f4dc]/10 flex justify-between items-center bg-white/5">
    <div class="flex flex-col">
      <span class="text-[10px] text-[#f9f4dc]/40 uppercase tracking-[0.2em] font-long-cang">当前日期</span>
      <span class="text-base font-bold text-[#f9f4dc] font-zhi-mang tracking-widest">{{ date }}</span>
    </div>
    <div class="h-10 w-px bg-[#f9f4dc]/10"></div>
    <div class="flex flex-col text-right">
      <span class="text-[10px] text-[#f9f4dc]/40 uppercase tracking-[0.2em] font-long-cang">当前位置</span>
      <span class="text-base font-bold text-[#f9f4dc] font-zhi-mang tracking-widest">{{ location }}</span>
    </div>
  </div>
</template>