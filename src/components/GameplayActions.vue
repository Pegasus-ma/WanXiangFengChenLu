<script setup>
const gameplayIcons = {
  alchemy: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 10L30 30v10c0 20 20 40 20 40s20-20 20-40V30L50 10zM40 35h20v5H40v-5zM50 85c-5 0-10 5-10 10h20c0-5-5-10-10-10z"/></svg>`,
  forging: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M20 70h60v15H20zM30 30l40 10-10 20-40-10zM70 20l10 10-20 20-10-10z"/></svg>`,
  gathering: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 80c-10-10-30-10-30-40 0-15 10-25 30-30 20 5 30 15 30 30 0 30-20 30-30 40zM50 40c-5 0-10 5-10 10s5 10 10 10 10-5 10-10-5-10-10-10z"/></svg>`
}

const actions = ['炼丹', '炼器', '搜寻/采集']
</script>

<template>
  <div class="flex-1 flex flex-col min-h-0 border-t border-[#f9f4dc]/10 pt-4">
    <h3 class="text-sm font-bold text-[#f9f4dc]/60 mb-3 px-1 font-long-cang tracking-widest">玩法功能</h3>
    <div class="flex flex-col gap-3 overflow-hidden">
      <button v-for="act in actions" :key="act"
        class="relative w-[92%] mx-auto p-3 rounded border-2 transition-all hover:scale-105 active:scale-95 flex justify-center items-center group overflow-hidden bg-white/5 border-[#f9f4dc]/10 hover:border-[#2dd4bf]/50"
      >
        <div class="absolute left-3 w-6 h-6 opacity-20 group-hover:opacity-60 transition-opacity text-[#2dd4bf]"
          v-html="act === '炼丹' ? gameplayIcons.alchemy : (act === '炼器' ? gameplayIcons.forging : gameplayIcons.gathering)">
        </div>
        <span class="text-sm font-bold relative z-10 w-full text-center tracking-[0.2em] text-[#f9f4dc]">{{ act }}</span>
        <span class="absolute right-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#2dd4bf] text-xs z-10">➔</span>
      </button>
    </div>
  </div>
</template>