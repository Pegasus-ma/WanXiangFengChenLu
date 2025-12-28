<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  npc: Object,
  initialPos: Object
})

const emit = defineEmits(['close'])

const isFlipped = ref(false)
const pos = ref({ x: props.initialPos?.x || 0, y: props.initialPos?.y || 0 })
const isDragging = ref(false)
const dragOffset = ref({ x: 0, y: 0 })

const radarPath = computed(() => {
  if (!props.npc) return ''
  const attrs = props.npc.attributes
  const keys = ['strength', 'constitution', 'spirituality', 'perception', 'luck', 'charisma']
  const max = 40, center = 50, radius = 40
  const points = keys.map((key, i) => {
    const val = attrs[key]
    const angle = (Math.PI * 2 / 6) * i - Math.PI / 2
    const r = (val / max) * radius
    const x = center + r * Math.cos(angle)
    const y = center + r * Math.sin(angle)
    return `${x},${y}`
  })
  return `M ${points.join(' L ')} Z`
})

const flipCard = (e) => {
  if (e.button === 2) return
  if (isDragging.value) return
  isFlipped.value = !isFlipped.value
}

const startDrag = (e) => {
  e.stopPropagation()
  isDragging.value = true
  dragOffset.value = {
    x: e.clientX - pos.value.x,
    y: e.clientY - pos.value.y
  }
  window.addEventListener('mousemove', onDrag)
  window.addEventListener('mouseup', stopDrag)
}

const onDrag = (e) => {
  if (!isDragging.value) return
  pos.value = {
    x: e.clientX - dragOffset.value.x,
    y: e.clientY - dragOffset.value.y
  }
}

const stopDrag = () => {
  setTimeout(() => { isDragging.value = false }, 50)
  window.removeEventListener('mousemove', onDrag)
  window.removeEventListener('mouseup', stopDrag)
}

onUnmounted(() => {
  window.removeEventListener('mousemove', onDrag)
  window.removeEventListener('mouseup', stopDrag)
})
</script>

<template>
  <div 
    class="fixed z-[9999] perspective-1000"
    :style="{ left: pos.x + 'px', top: pos.y + 'px', minWidth: '420px', maxWidth: '600px', height: 'auto' }"
  >
    <div class="relative w-full h-full transition-transform duration-700 preserve-3d cursor-default select-none" 
      :class="{ 'rotate-y-180': isFlipped }" 
      @mousedown="flipCard" 
      @contextmenu.prevent="$emit('close')"
    >
      <!-- 正面 -->
      <div class="backface-hidden rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col border-2 border-[#f9f4dc]/30 bg-[#1a1a1a] w-full h-full transform-gpu" style="transform: translateZ(1px)">
        <div class="h-8 bg-black/40 cursor-move flex items-center justify-between px-4 border-b border-[#f9f4dc]/10" @mousedown.stop="startDrag">
          <div class="w-16 h-1 bg-[#f9f4dc]/20 rounded-full mx-auto"></div>
          <button @click.stop="$emit('close')" class="text-[#f9f4dc]/40 hover:text-[#2dd4bf] transition-colors">✕</button>
        </div>
        <div class="flex-1 p-6 flex space-x-6">
          <div class="w-32 flex flex-col items-center justify-center space-y-3 border-r border-[#f9f4dc]/10 pr-6">
            <div class="text-center">
              <div class="text-2xl font-bold text-[#f9f4dc] font-zhi-mang tracking-widest mb-1">{{ npc.name }}</div>
              <div class="text-sm text-[#2dd4bf] font-long-cang">{{ npc.title }}</div>
            </div>
          </div>
          <div class="flex-1 flex flex-col space-y-4 min-w-0">
            <div class="grid grid-cols-2 gap-3">
              <div class="p-2 rounded bg-white/5 border border-[#f9f4dc]/10">
                <div class="text-[10px] text-[#f9f4dc]/40 font-bold font-long-cang">境界</div>
                <div class="text-base font-bold text-[#2dd4bf]">{{ npc.level }}</div>
              </div>
              <div class="p-2 rounded bg-white/5 border border-[#f9f4dc]/10">
                <div class="text-[10px] text-[#f9f4dc]/40 font-bold font-long-cang">关系</div>
                <div class="text-base font-bold" :class="npc.relation === '友好' ? 'text-green-400' : (npc.relation === '敌对' ? 'text-red-400' : 'text-blue-400')">{{ npc.relation }}</div>
              </div>
            </div>
            <div class="flex-1 space-y-4">
              <div><div class="text-[10px] text-[#f9f4dc]/40 mb-1 font-bold font-long-cang">样貌描述</div><p class="text-base leading-relaxed text-[#f9f4dc]/90 font-long-cang">{{ npc.appearance }}</p></div>
              <div><div class="text-[10px] text-[#f9f4dc]/40 mb-1 font-bold font-long-cang">近期行为</div><p class="text-base leading-relaxed italic text-[#2dd4bf] font-long-cang">{{ npc.recentBehavior }}</p></div>
            </div>
          </div>
        </div>
        <div class="p-2 text-center text-[10px] text-[#f9f4dc]/20 italic font-bold font-long-cang border-t border-[#f9f4dc]/5">左键翻面 | 右键关闭</div>
      </div>
      <!-- 背面 -->
      <div class="absolute inset-0 backface-hidden rotate-y-180 rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col border-2 border-[#2dd4bf]/30 bg-[#1a1a1a] w-full h-full transform-gpu" style="transform: rotateY(180deg) translateZ(1px)">
        <div class="h-8 bg-black/40 cursor-move flex items-center justify-between px-4 border-b border-[#2dd4bf]/10" @mousedown.stop="startDrag">
          <div class="w-16 h-1 bg-[#2dd4bf]/20 rounded-full mx-auto"></div>
          <button @click.stop="$emit('close')" class="text-[#f9f4dc]/40 hover:text-[#2dd4bf] transition-colors">✕</button>
        </div>
        <div class="flex-1 p-6 flex space-x-6">
          <div class="w-40 flex flex-col items-center justify-center border-r border-[#f9f4dc]/10 pr-6">
            <div class="relative w-32 h-32">
              <svg viewBox="0 0 100 100" class="w-full h-full overflow-visible">
                <polygon points="50,10 84.6,30 84.6,70 50,90 15.4,70 15.4,30" fill="none" stroke="#f9f4dc" stroke-width="0.5" opacity="0.2" />
                <polygon points="50,30 67.3,40 67.3,60 50,70 32.7,60 32.7,40" fill="none" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" />
                <line x1="50" y1="50" x2="50" y2="10" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="84.6" y2="30" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="84.6" y2="70" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="50" y2="90" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="15.4" y2="70" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" /><line x1="50" y1="50" x2="15.4" y2="30" stroke="#f9f4dc" stroke-width="0.5" opacity="0.1" />
                <polygon :points="radarPath" fill="#2dd4bf" fill-opacity="0.4" stroke="#2dd4bf" stroke-width="2" />
              </svg>
              <div class="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">力</div><div class="absolute top-6 -right-4 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">根</div><div class="absolute bottom-6 -right-4 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">灵</div><div class="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">神</div><div class="absolute bottom-6 -left-4 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">运</div><div class="absolute top-6 -left-4 text-[10px] font-bold text-[#f9f4dc]/40 font-long-cang">魅</div>
            </div>
            <div class="mt-4 text-sm font-bold text-[#f9f4dc]/60 font-long-cang tracking-widest">五行资质</div>
          </div>
          <div class="flex-1 flex flex-col space-y-4 min-w-0">
            <div class="flex-1 space-y-5 overflow-y-auto scrollbar-none">
              <div class="group/info relative"><div class="text-[10px] text-[#f9f4dc]/40 mb-1 flex justify-between font-bold font-long-cang"><span>性格</span><span class="text-[8px] text-[#2dd4bf]">已洞察</span></div><p class="text-base font-bold text-[#f9f4dc] font-long-cang">{{ npc.personality }}</p></div>
              <div class="group/info relative"><div class="text-[10px] text-[#f9f4dc]/40 mb-1 flex justify-between font-bold font-long-cang"><span>喜好</span><span class="text-[8px] text-amber-500">互动解锁</span></div><p class="text-base text-[#f9f4dc]/30 blur-[4px] select-none font-long-cang">{{ npc.hobbies }}</p></div>
              <div class="group/info relative"><div class="text-[10px] text-[#f9f4dc]/40 mb-1 flex justify-between font-bold font-long-cang"><span>长期目标</span><span class="text-[8px] text-amber-500">互动解锁</span></div><p class="text-base text-[#f9f4dc]/30 blur-[5px] select-none font-long-cang">{{ npc.goals }}</p></div>
            </div>
          </div>
        </div>
        <div class="p-2 text-center text-[10px] text-[#f9f4dc]/20 italic font-bold font-long-cang border-t border-[#f9f4dc]/5">左键翻回 | 右键关闭</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.perspective-1000 { perspective: 1000px; }
.preserve-3d { transform-style: preserve-3d; }
.backface-hidden { 
  backface-visibility: hidden !important; 
  -webkit-backface-visibility: hidden !important;
}
.rotate-y-180 { transform: rotateY(180deg); }
.scrollbar-none::-webkit-scrollbar { display: none; }
.scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
</style>