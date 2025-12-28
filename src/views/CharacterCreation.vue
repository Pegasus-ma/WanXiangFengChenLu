<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePlayerStore, Karma, InventoryItem } from '../store/player'
import { BACKGROUND_POOL } from '../data/backgrounds'

// 引入拆分后的组件
import KarmaTooltip from '../components/KarmaTooltip.vue'
import ItemCreationModal from '../components/ItemCreationModal.vue'
import DaoEmbryoPicker from '../components/DaoEmbryoPicker.vue'
import CreationStep1 from '../components/角色创建页/CreationStep1.vue'
import CreationStep2 from '../components/角色创建页/CreationStep2.vue'
import CreationStep3 from '../components/角色创建页/CreationStep3.vue'
import CreationStep4 from '../components/角色创建页/CreationStep4.vue'

const player = usePlayerStore()
const emit = defineEmits(['finish', 'back-to-menu'])

const currentPage = ref(1)
const totalPages = 4

// 悬浮提示状态
const tooltip = ref({ show: false, x: 0, y: 0, content: '', title: '' })

const showTooltip = (e: MouseEvent, karma: Karma) => {
  tooltip.value = {
    show: true,
    x: e.clientX + 15,
    y: e.clientY + 15,
    title: karma.name,
    content: karma.effect
  }
}

const hideTooltip = () => {
  tooltip.value.show = false
}

// 物品创建弹窗状态
const showItemModal = ref(false)
const isEditingExisting = ref(false)
const editingIndex = ref(-1)
const editingItem = ref<InventoryItem>({
  id: '', name: '', type: '其他', attributes: '', effect: '', count: 1, description: ''
})

const openItemModal = (item?: InventoryItem, index?: number) => {
  if (item && typeof index === 'number') {
    editingItem.value = { ...item }
    editingIndex.value = index
    isEditingExisting.value = true
  } else {
    editingItem.value = {
      id: 'custom_' + Date.now(), name: '', type: '其他', attributes: '', effect: '', count: 1, description: ''
    }
    isEditingExisting.value = false
  }
  showItemModal.value = true
}

const saveCustomItem = () => {
  if (editingItem.value.name.trim()) {
    if (isEditingExisting.value) {
      player.customBackground.initialItems[editingIndex.value] = { ...editingItem.value }
    } else {
      player.customBackground.initialItems.push({ ...editingItem.value })
    }
    showItemModal.value = false
  } else {
    alert('请输入物品名称')
  }
}

const removeCustomItem = (index: number) => {
  player.customBackground.initialItems.splice(index, 1)
}

// 校验逻辑
const isPage1Valid = computed(() => player.name.trim() !== '' && player.age > 0 && player.gender !== '')
const isPage2Valid = computed(() => player.background || player.customBackground.description.trim() !== '')
const isPage3Valid = computed(() => player.birthPlace !== '')

const canGoNext = computed(() => {
  if (currentPage.value === 1) return isPage1Valid.value
  if (currentPage.value === 2) return isPage2Valid.value
  if (currentPage.value === 3) return isPage3Valid.value
  return true
})

const nextPage = () => {
  if (canGoNext.value && currentPage.value < totalPages) {
    currentPage.value++
    hideTooltip()
    showDaoEmbryoPicker.value = false
  }
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    hideTooltip()
    showDaoEmbryoPicker.value = false
  } else {
    emit('back-to-menu')
  }
}

const birthPlaces = ['青州', '冀州', '幽州', '并州', '徐州', '扬州', '荆州', '豫州', '梁州']
const daoEmbryos = [
  { id: 'd1', name: '混沌道胎', preferredAttributes: ['全属性'], anomalies: ['混沌之气'], description: '万物之始，包罗万象。拥有此胎者，修行之路无瓶颈，可演化诸天万法。' },
  { id: 'd2', name: '九阳神体', preferredAttributes: ['力道', '根骨'], anomalies: ['大日凌空'], description: '至阳至刚，焚山煮海。体内蕴含九阳真火，举手投足间皆有莫大威力。' },
  { id: 'd3', name: '空灵净体', preferredAttributes: ['灵性', '魅力'], anomalies: ['百花齐放'], description: '不染尘埃，亲近自然。天生与天地灵气契合，施展法术圆润自如，气质超凡脱俗。' },
  { id: 'd4', name: '天演神识', preferredAttributes: ['神识', '气运'], anomalies: ['星辰入梦'], description: '推演万法，洞察先机。神识强大无比，可轻易看穿他人破绽，受上天眷顾。' }
]

const showDaoEmbryoPicker = ref(false)
const attributeNames = { strength: '力道', constitution: '根骨', spirituality: '灵性', perception: '神识', luck: '气运', charisma: '魅力' }
const INITIAL_ATTR_VALUE = 5
const MAX_TOTAL_POINTS = 50

const totalAllocatedPoints = computed(() => {
  const attrs = ['strength', 'constitution', 'spirituality', 'perception', 'luck', 'charisma'] as const
  return attrs.reduce((sum, attr) => sum + (player.attributes[attr] - INITIAL_ATTR_VALUE), 0)
})

const karmaModifiers = computed(() => {
  const mods: Record<string, number> = { strength: 0, constitution: 0, spirituality: 0, perception: 0, luck: 0, charisma: 0 }
  player.selectedKarmas.forEach(karma => {
    if (karma.modifiers) {
      Object.entries(karma.modifiers).forEach(([key, val]) => { mods[key] += (val as number) })
    }
  })
  return mods
})

const finalAttributes = computed(() => {
  const attrs = { ...player.attributes }
  Object.keys(attributeNames).forEach(key => {
    const k = key as keyof typeof attributeNames
    if (player.background?.modifiers[k]) attrs[k] += player.background.modifiers[k]!
    if (!player.background && player.customBackground.modifiers[k]) attrs[k] += player.customBackground.modifiers[k]
    if (karmaModifiers.value[k]) attrs[k] += karmaModifiers.value[k]
  })
  return attrs
})

const finalItems = computed(() => player.background ? player.background.initialItems : player.customBackground.initialItems)

const getAssetUrl = (path: string) => new URL(`../assets/${path}`, import.meta.url).href

onMounted(() => {
  if (player.availableKarmas.length === 0) player.refreshKarmas()
})
</script>

<template>
  <div class="relative w-full h-full bg-black text-[#f9f4dc] font-['Ma_Shan_Zheng'] overflow-hidden flex items-center justify-center">
    <div class="absolute inset-0 opacity-20 pointer-events-none" :style="{ backgroundImage: `url(${getAssetUrl('picture/主界面背景图.jpeg')})` }" style="background-size: cover; background-position: center; filter: grayscale(1) contrast(1.2);"></div>
    
    <div class="relative z-10 w-full max-w-6xl h-[90vh] bg-[#1a1a1a]/95 border-4 border-[#f9f4dc]/20 backdrop-blur-md rounded-lg p-1 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.8)]">
      <div class="absolute inset-2 border border-[#f9f4dc]/10 pointer-events-none"></div>
      <div class="absolute -top-2 -left-2 w-12 h-12 border-t-4 border-l-4 border-[#f9f4dc]/40"></div>
      <div class="absolute -top-2 -right-2 w-12 h-12 border-t-4 border-r-4 border-[#f9f4dc]/40"></div>
      <div class="absolute -bottom-2 -left-2 w-12 h-12 border-b-4 border-l-4 border-[#f9f4dc]/40"></div>
      <div class="absolute -bottom-2 -right-2 w-12 h-12 border-b-4 border-r-4 border-[#f9f4dc]/40"></div>

      <div class="flex-1 flex flex-col p-6 pt-12 overflow-hidden">
        <div class="text-center mb-6">
          <h2 class="text-5xl tracking-[0.3em] mb-1">重塑因果</h2>
          <div class="h-[2px] w-32 bg-gradient-to-r from-transparent via-[#f9f4dc]/50 to-transparent mx-auto"></div>
          <p class="mt-1 text-[#f9f4dc]/60 font-['Long_Cang'] tracking-widest">第 {{ currentPage }} 步 / 共 {{ totalPages }} 步</p>
        </div>

        <div class="flex-1 overflow-y-auto px-4 custom-scrollbar">
          <transition name="fade-slide" mode="out-in">
            <CreationStep1 v-if="currentPage === 1" :key="1" :attribute-names="attributeNames" :karma-modifiers="karmaModifiers" :total-allocated-points="totalAllocatedPoints" :MAX_TOTAL_POINTS="MAX_TOTAL_POINTS" @show-dao-picker="showDaoEmbryoPicker = true" @show-tooltip="showTooltip" @hide-tooltip="hideTooltip" />
            <CreationStep2 v-else-if="currentPage === 2" :key="2" :attribute-names="attributeNames" @open-item-modal="openItemModal" @remove-item="removeCustomItem" />
            <CreationStep3 v-else-if="currentPage === 3" :key="3" :birth-places="birthPlaces" />
            <CreationStep4 v-else-if="currentPage === 4" :key="4" :attribute-names="attributeNames" :final-attributes="finalAttributes" :final-items="finalItems" @show-tooltip="showTooltip" @hide-tooltip="hideTooltip" />
          </transition>
        </div>

        <div class="mt-auto pt-4 flex justify-between items-center">
          <button @click="prevPage" class="text-2xl px-12 py-3 border border-[#f9f4dc]/30 hover:bg-[#f9f4dc]/10 transition-all tracking-widest">{{ currentPage === 1 ? '退回主界面' : '上一步' }}</button>
          <button v-if="currentPage < totalPages" @click="nextPage" :disabled="!canGoNext" :class="['text-2xl px-12 py-3 border transition-all tracking-widest', canGoNext ? 'border-[#2dd4bf] text-[#2dd4bf] hover:bg-[#2dd4bf]/10' : 'border-gray-700 text-gray-700 cursor-not-allowed']">下一步</button>
          <button v-else @click="emit('finish')" class="text-2xl px-12 py-3 bg-[#2dd4bf] text-black hover:brightness-110 transition-all tracking-widest font-bold">开启征途</button>
        </div>
      </div>
    </div>

    <ItemCreationModal :show="showItemModal" :item="editingItem" :is-editing="isEditingExisting" @save="saveCustomItem" @close="showItemModal = false" />
    <DaoEmbryoPicker :show="showDaoEmbryoPicker" :dao-embryos="daoEmbryos" @select="(dao) => { player.daoEmbryo = dao; showDaoEmbryoPicker = false }" @close="showDaoEmbryoPicker = false" />
    <KarmaTooltip v-bind="tooltip" />
  </div>
</template>

<style scoped>
.fade-slide-enter-active, .fade-slide-leave-active { transition: all 0.4s ease; }
.fade-slide-enter-from { opacity: 0; transform: translateX(30px); }
.fade-slide-leave-to { opacity: 0; transform: translateX(-30px); }
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(249, 244, 220, 0.1); }
</style>