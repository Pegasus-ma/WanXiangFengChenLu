<script setup lang="ts">
import { usePlayerStore, Karma } from '../../store/player'
import AttributeRadar from '../AttributeRadar.vue'

const props = defineProps<{
  attributeNames: Record<string, string>
  karmaModifiers: Record<string, number>
  totalAllocatedPoints: number
  MAX_TOTAL_POINTS: number
}>()

const emit = defineEmits(['show-dao-picker', 'show-tooltip', 'hide-tooltip'])

const player = usePlayerStore()

const INITIAL_ATTR_VALUE = 5

const getAttrColor = (val: number, base: number = INITIAL_ATTR_VALUE) => {
  if (val > base) return 'text-green-400'
  if (val < base) return 'text-red-400'
  return 'text-[#f9f4dc]'
}

const adjustAttribute = (key: string, delta: number, event?: MouseEvent) => {
  let actualDelta = delta
  if (event?.ctrlKey) {
    actualDelta = delta * 5
  }
  
  if (actualDelta > 0) {
    const remaining = props.MAX_TOTAL_POINTS - props.totalAllocatedPoints
    actualDelta = Math.min(actualDelta, remaining)
  }
  
  const newVal = player.attributes[key as keyof typeof player.attributes] + actualDelta
  if (newVal >= 0) {
    player.attributes[key as keyof typeof player.attributes] = newVal
  }
}

const handleShowTooltip = (e: MouseEvent, karma: Karma) => {
  emit('show-tooltip', e, karma)
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex justify-center">
      <div class="flex space-x-16 items-end">
        <div class="flex flex-col space-y-1 w-64">
          <label class="text-xl tracking-widest text-[#f9f4dc]/60 text-center">尊姓大名</label>
          <input
            v-model="player.name"
            type="text"
            placeholder="输入姓名..."
            class="bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-2xl py-1 transition-colors font-['Zhi_Mang_Xing'] text-center text-[#f9f4dc]"
          />
        </div>
        
        <div class="flex flex-col space-y-1 w-32">
          <label class="text-xl tracking-widest text-[#f9f4dc]/60 text-center">骨龄</label>
          <input
            v-model.number="player.age"
            type="number"
            class="bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-2xl py-1 transition-colors text-center text-[#f9f4dc]"
          />
        </div>
        
        <div class="flex flex-col space-y-1">
          <label class="text-xl tracking-widest text-[#f9f4dc]/60 text-center">阴阳</label>
          <div class="flex space-x-2">
            <button v-for="g in ['男', '女', '男生女相', '女生男相']" :key="g" @click="player.gender = g" :class="['px-3 py-1 border text-lg transition-all', player.gender === g ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/20 text-[#f9f4dc]']">{{ g }}</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 属性列表与雷达图 -->
    <div class="grid grid-cols-2 gap-12 pt-3 border-t border-[#f9f4dc]/10">
      <!-- 左侧：属性列表 -->
      <div class="space-y-2">
        <div class="flex items-center justify-between mb-1">
          <div class="flex items-center space-x-4">
            <h3 class="text-2xl tracking-[0.2em] border-l-4 border-[#2dd4bf] pl-4 text-[#f9f4dc]">先天属性</h3>
          </div>
          <div class="flex items-center space-x-4">
            <button
              @click="player.randomizeAttributes(50)"
              class="group flex items-center space-x-2 px-3 py-1 border border-[#2dd4bf]/30 hover:bg-[#2dd4bf]/10 transition-all"
              title="随机分配50点属性"
            >
              <span class="text-xl group-hover:rotate-180 transition-transform duration-500">🎲</span>
              <span class="text-sm tracking-widest text-[#2dd4bf]">随机分配</span>
            </button>
            <span class="text-sm text-[#f9f4dc]/40">已分配: {{ totalAllocatedPoints }}/{{ MAX_TOTAL_POINTS }}</span>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-x-6 gap-y-2">
          <div v-for="(label, key) in attributeNames" :key="key" class="flex items-center justify-between bg-white/5 p-2 border border-[#f9f4dc]/5">
            <span class="text-xl text-[#f9f4dc]/70">{{ label }}</span>
            <div class="flex items-center space-x-2">
              <div class="flex items-baseline space-x-1">
                <span :class="['text-2xl font-bold transition-colors', getAttrColor(player.attributes[key as keyof typeof player.attributes])]">
                  {{ player.attributes[key as keyof typeof player.attributes] }}
                </span>
                <span v-if="karmaModifiers[key] !== 0" :class="['text-sm font-bold', karmaModifiers[key] > 0 ? 'text-green-400' : 'text-red-400']">
                  ({{ karmaModifiers[key] > 0 ? '+' : '' }}{{ karmaModifiers[key] }})
                </span>
              </div>
              <div class="flex flex-col -space-y-1">
                <button @click="adjustAttribute(key, 1, $event)" :disabled="totalAllocatedPoints >= MAX_TOTAL_POINTS" :class="['text-xs hover:text-[#2dd4bf] text-[#f9f4dc]', totalAllocatedPoints >= MAX_TOTAL_POINTS ? 'opacity-20 cursor-not-allowed' : '']">▲</button>
                <button @click="adjustAttribute(key, -1, $event)" class="text-xs hover:text-[#2dd4bf] text-[#f9f4dc]">▼</button>
              </div>
            </div>
          </div>
        </div>
        <p class="text-sm text-[#f9f4dc]/50 italic mt-2">提示：按住 Ctrl 键点击可一次调整 5 点属性</p>
      </div>

      <!-- 右侧：雷达图 -->
      <AttributeRadar :attributes="player.attributes" :attribute-names="attributeNames" />
    </div>

    <!-- 道胎选择 -->
    <div class="pt-4 border-t border-[#f9f4dc]/10">
      <div class="flex items-stretch space-x-6">
        <div class="w-1/3 flex flex-col justify-center">
          <button
            @click="$emit('show-dao-picker')"
            class="group relative p-6 border-2 border-[#f9f4dc]/20 hover:border-[#2dd4bf] transition-all bg-white/5 flex flex-col items-center justify-center space-y-2"
          >
            <span class="text-[#f9f4dc]/40 text-sm tracking-widest">点击感应道胎</span>
            <span class="text-3xl tracking-[0.3em] text-[#f9f4dc] group-hover:text-[#2dd4bf] transition-colors">
              {{ player.daoEmbryo ? player.daoEmbryo.name : '未感应' }}
            </span>
            <div class="absolute inset-1 border border-[#f9f4dc]/5 pointer-events-none"></div>
          </button>
        </div>
        
        <div class="flex-1 bg-white/5 border border-[#f9f4dc]/10 p-4 relative overflow-hidden min-h-[120px]">
          <div v-if="player.daoEmbryo" class="relative z-10">
            <div class="flex justify-between items-start mb-2">
              <div class="flex space-x-4">
                <span class="text-[#2dd4bf] border border-[#2dd4bf]/30 px-2 py-0.5 text-sm">偏好：{{ player.daoEmbryo.preferredAttributes.join('、') }}</span>
                <span class="text-purple-400 border border-purple-400/30 px-2 py-0.5 text-sm">异象：{{ player.daoEmbryo.anomalies.join('、') }}</span>
              </div>
            </div>
            <p class="text-[#f9f4dc]/70 font-['Long_Cang'] text-lg leading-relaxed italic">
              “{{ player.daoEmbryo.description }}”
            </p>
          </div>
          <div v-else class="h-full flex items-center justify-center text-[#f9f4dc]/20 italic tracking-widest">
            冥冥之中，自有天定...
          </div>
          <div class="absolute -right-4 -bottom-4 opacity-5 text-8xl pointer-events-none text-[#f9f4dc]">胎</div>
        </div>
      </div>
    </div>

    <!-- 先天因果列表 -->
    <div class="pt-4 border-t border-[#f9f4dc]/10">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-2xl tracking-[0.2em] border-l-4 border-[#2dd4bf] pl-4 text-[#f9f4dc]">先天因果 <span class="text-sm text-[#f9f4dc]/40 ml-2">(最多选择两项)</span></h3>
        <button @click="player.refreshKarmas()" class="text-[#2dd4bf] hover:underline text-lg">刷新因果</button>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div
          v-for="karma in player.availableKarmas"
          :key="karma.id"
          @click="player.toggleKarma(karma)"
          @mouseenter="handleShowTooltip($event, karma)"
          @mouseleave="$emit('hide-tooltip')"
          :class="[
            'relative p-3 border transition-all cursor-pointer text-center group',
            player.selectedKarmas.some(k => k.id === karma.id)
              ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]'
              : 'bg-white/5 border-[#f9f4dc]/10 hover:border-[#2dd4bf]/50 text-[#f9f4dc]'
          ]"
        >
          <span class="text-xl tracking-widest">{{ karma.name }}</span>
          <div v-if="player.selectedKarmas.some(k => k.id === karma.id)" class="absolute top-1 right-1 text-xs">已选</div>
        </div>
      </div>
    </div>
  </div>
</template>