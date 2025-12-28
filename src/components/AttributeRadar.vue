<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  attributes: {
    strength: number
    constitution: number
    spirituality: number
    perception: number
    luck: number
    charisma: number
  }
  attributeNames: Record<string, string>
}>()

const radarPoints = computed(() => {
  const attrs = ['strength', 'constitution', 'spirituality', 'perception', 'luck', 'charisma'] as const
  const center = 125
  const radius = 100
  const maxVal = 20
  
  return attrs.map((attr, i) => {
    const angle = (Math.PI * 2 / 6) * i - Math.PI / 2
    const val = Math.min(props.attributes[attr], maxVal)
    const r = (val / maxVal) * radius
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    }
  })
})

const radarPath = computed(() => {
  return radarPoints.value.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z'
})

const radarGridPaths = computed(() => {
  const center = 125
  const radius = 100
  const steps = [0.2, 0.4, 0.6, 0.8, 1]
  
  return steps.map(step => {
    const r = radius * step
    return Array.from({ length: 6 }).map((_, i) => {
      const angle = (Math.PI * 2 / 6) * i - Math.PI / 2
      const x = center + r * Math.cos(angle)
      const y = center + r * Math.sin(angle)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    }).join(' ') + ' Z'
  })
})

const radarAxisPaths = computed(() => {
  const center = 125
  const radius = 100
  return Array.from({ length: 6 }).map((_, i) => {
    const angle = (Math.PI * 2 / 6) * i - Math.PI / 2
    const x = center + radius * Math.cos(angle)
    const y = center + radius * Math.sin(angle)
    return `M ${center} ${center} L ${x} ${y}`
  })
})
</script>

<template>
  <div class="flex items-center justify-center relative min-h-[250px]">
    <svg width="250" height="250" viewBox="0 0 250 250" class="drop-shadow-[0_0_15px_rgba(45,212,191,0.3)]">
      <!-- 网格线 -->
      <path v-for="(path, i) in radarGridPaths" :key="'grid'+i" :d="path" fill="none" stroke="rgba(249,244,220,0.15)" stroke-width="1" />
      <!-- 轴线 -->
      <path v-for="(path, i) in radarAxisPaths" :key="'axis'+i" :d="path" fill="none" stroke="rgba(249,244,220,0.15)" stroke-width="1" />
      <!-- 数据区域 -->
      <path :d="radarPath" fill="rgba(45,212,191,0.25)" stroke="#2dd4bf" stroke-width="2.5" class="transition-all duration-500" />
      <!-- 数据点 -->
      <circle v-for="(p, i) in radarPoints" :key="'point'+i" :cx="p.x" :cy="p.y" r="4" fill="#2dd4bf" />
    </svg>
    <!-- 标签 -->
    <div v-for="(label, key, i) in attributeNames" :key="'label'+i" 
      class="absolute text-lg text-[#f9f4dc]/50 font-['Long_Cang']"
      :style="{
        top: `${50 + 48 * Math.sin((Math.PI * 2 / 6) * i - Math.PI / 2)}%`,
        left: `${50 + 48 * Math.cos((Math.PI * 2 / 6) * i - Math.PI / 2)}%`,
        transform: 'translate(-50%, -50%)'
      }"
    >
      {{ label }}
    </div>
  </div>
</template>