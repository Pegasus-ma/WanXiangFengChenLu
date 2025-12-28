<script setup>
import { ref } from 'vue'

const props = defineProps({
  selectedNpcId: [Number, String],
  showCard: Boolean
})

defineEmits(['select-npc'])

// 模拟NPC数据 (已从 MainGame 迁移)
const npcs = ref([
  {
    id: 1,
    name: '神秘乞丐',
    relation: '中立',
    title: '风尘奇人',
    sect: '散修',
    level: '筑基后期',
    appearance: '破旧的麻布衣衫遮不住他精悍的身躯，双目如电，似能洞察人心。',
    recentBehavior: '正在清风镇街角闭目养神，偶尔打量过往的行人。',
    description: '衣衫褴褛，眼神却深邃如潭，似乎在寻找着什么。',
    personality: '孤傲、古怪',
    hobbies: '烈酒、古籍',
    goals: '寻找失落的宗门秘宝',
    attributes: { strength: 12, constitution: 15, spirituality: 20, perception: 25, luck: 10, charisma: 5 }
  },
  {
    id: 2,
    name: '林家小姐',
    relation: '友好',
    title: '清风镇明珠',
    sect: '林家堡',
    level: '练气五层',
    appearance: '身着淡粉色罗裙，腰系翠玉，肤如凝脂，举手投足间尽显大家闺秀之气。',
    recentBehavior: '在客栈二楼凭窗远眺，眉宇间带着一丝淡淡的忧愁。',
    description: '林家家主的掌上明珠，天资聪颖，心地善良。',
    personality: '温柔、坚韧',
    hobbies: '刺绣、音律',
    goals: '摆脱家族联姻的命运',
    attributes: { strength: 5, constitution: 8, spirituality: 15, perception: 12, luck: 18, charisma: 25 }
  },
  {
    id: 3,
    name: '黑衣剑客',
    relation: '敌对',
    title: '冷面杀手',
    sect: '影杀阁',
    level: '金丹初期',
    appearance: '全身笼罩在黑袍之中，只露出一双冰冷无情的眼睛，背负一柄漆黑长剑。',
    recentBehavior: '潜伏在阴影之中，似乎在等待某个目标的出现。',
    description: '浑身散发着冰冷的杀气，手中的长剑从未离身。',
    personality: '冷酷、沉默',
    hobbies: '磨剑、杀戮',
    goals: '完成影杀阁下达的绝密任务',
    attributes: { strength: 28, constitution: 22, spirituality: 18, perception: 30, luck: 5, charisma: 8 }
  },
])
</script>

<template>
  <div class="h-[30%] flex flex-col min-h-0">
    <h3 class="text-sm font-bold text-[#f9f4dc]/60 mb-3 px-1 flex justify-between font-long-cang tracking-widest">
      <span>周围人物</span>
      <span>{{ npcs.length }}</span>
    </h3>
    <div class="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-[#f9f4dc]/20">
      <div v-for="npc in npcs" :key="npc.id" 
        @click="$emit('select-npc', npc, $event)"
        class="flex items-center p-3 rounded border transition-all hover:scale-[1.02] cursor-pointer"
        :class="[selectedNpcId === npc.id && showCard ? 'bg-[#f9f4dc]/10 border-[#2dd4bf] shadow-[0_0_10px_rgba(45,212,191,0.2)]' : 'border-[#f9f4dc]/10 bg-white/5']"
      >
        <div class="flex-1 min-w-0">
          <div class="text-sm font-bold truncate text-[#f9f4dc]">{{ npc.name }}</div>
          <div class="text-[10px] text-[#f9f4dc]/40 flex items-center font-long-cang">
            <span :class="npc.relation === '友好' ? 'text-green-400' : (npc.relation === '敌对' ? 'text-red-400' : 'text-blue-400')">●</span>
            <span class="ml-1">{{ npc.relation }}</span>
          </div>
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