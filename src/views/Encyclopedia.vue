<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDatabaseStore, Entry } from '../store/database'

const db = useDatabaseStore()
const emit = defineEmits(['close'])

const activeTab = ref<Entry['type'] | 'all'>('all')
const searchQuery = ref('')

const tabs: { label: string, value: Entry['type'] | 'all' }[] = [
  { label: '全部', value: 'all' },
  { label: '物品', value: 'item' },
  { label: '装备', value: 'equipment' },
  { label: '人物', value: 'npc' },
  { label: '势力', value: 'faction' },
  { label: '地点', value: 'location' },
  { label: '世界设定', value: 'lore' }
]

const isEditing = ref(false)
const editingEntry = ref<Partial<Entry> | null>(null)

const startEdit = (entry: Entry) => {
  editingEntry.value = { ...entry }
  isEditing.value = true
}

const startAdd = () => {
  editingEntry.value = {
    id: crypto.randomUUID(),
    name: '',
    description: '',
    type: activeTab.value === 'all' ? 'lore' : activeTab.value,
    keys: [],
    priority: 10,
    enabled: true
  }
  isEditing.value = true
}

const saveEntry = () => {
  if (!editingEntry.value || !editingEntry.value.id) return
  
  const entry = editingEntry.value as Entry
  const exists = db.entries.find(e => e.id === entry.id)
  
  if (exists) {
    db.updateEntry(entry.id, entry)
  } else {
    db.addEntry(entry)
  }
  
  isEditing.value = false
  editingEntry.value = null
}

const deleteEntry = (id: string) => {
  if (confirm('确定要删除这条记录吗？')) {
    db.deleteEntry(id)
  }
}

const filteredEntries = computed(() => {
  return db.entries.filter(entry => {
    const matchesTab = activeTab.value === 'all' || entry.type === activeTab.value
    const matchesSearch = entry.name.includes(searchQuery.value) || entry.description.includes(searchQuery.value)
    return matchesTab && matchesSearch
  })
})

const exportData = () => {
  const data = db.exportData()
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `encyclopedia_export_${new Date().getTime()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const fileInput = ref<HTMLInputElement | null>(null)
const triggerImport = () => fileInput.value?.click()

const handleImport = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      if (db.importData(content)) {
        alert('导入成功！')
      } else {
        alert('导入失败，请检查文件格式。')
      }
    }
    reader.readAsText(file)
  }
}

const getAssetUrl = (path: string) => {
  return new URL(`../assets/${path}`, import.meta.url).href
}
</script>

<template>
  <div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-8 font-['Ma_Shan_Zheng']">
    <div class="relative w-full max-w-6xl h-full bg-[#1a1a1a] border border-[#f9f4dc]/20 flex flex-col shadow-2xl overflow-hidden">
      <!-- 装饰背景 -->
      <div class="absolute inset-0 opacity-5 pointer-events-none" :style="{ backgroundImage: `url(${getAssetUrl('picture/主界面背景图.jpeg')})` }" style="background-size: cover;"></div>

      <!-- 头部 -->
      <div class="relative z-10 p-8 border-b border-[#f9f4dc]/10 flex justify-between items-center">
        <div>
          <h2 class="text-4xl tracking-[0.5em] text-[#f9f4dc]">万象百科</h2>
          <p class="text-[#f9f4dc]/40 font-['Long_Cang'] mt-2 tracking-widest">记录尘世间所见所闻</p>
        </div>
        <div class="flex space-x-4">
          <button @click="exportData" class="px-6 py-2 border border-[#2dd4bf]/30 text-[#2dd4bf] hover:bg-[#2dd4bf]/10 transition-all">导出数据</button>
          <button @click="triggerImport" class="px-6 py-2 border border-[#f9f4dc]/30 text-[#f9f4dc] hover:bg-[#f9f4dc]/10 transition-all">导入数据</button>
          <input type="file" ref="fileInput" class="hidden" accept=".json" @change="handleImport" />
          <button @click="emit('close')" class="px-6 py-2 bg-red-900/20 text-red-400 border border-red-900/30 hover:bg-red-900/40 transition-all">关闭</button>
        </div>
      </div>

      <!-- 搜索与筛选 -->
      <div class="relative z-10 p-6 bg-black/20 flex flex-col md:flex-row gap-6 items-center border-b border-[#f9f4dc]/5">
        <div class="flex flex-wrap gap-2">
          <button 
            v-for="tab in tabs" 
            :key="tab.value"
            @click="activeTab = tab.value"
            :class="['px-6 py-1 border transition-all text-xl', activeTab === tab.value ? 'bg-[#f9f4dc] text-black border-[#f9f4dc]' : 'border-[#f9f4dc]/20 text-[#f9f4dc]/60 hover:border-[#f9f4dc]/40']"
          >
            {{ tab.label }}
          </button>
        </div>
        <div class="flex-1 w-full">
          <input 
            v-model="searchQuery"
            type="text"
            placeholder="搜索名称或描述..."
            class="w-full bg-transparent border-b border-[#f9f4dc]/30 focus:border-[#2dd4bf] outline-none text-2xl py-1 transition-colors font-['Long_Cang']"
          />
        </div>
      </div>

      <!-- 内容列表 -->
      <div class="relative z-10 flex-1 overflow-y-auto p-8">
        <div v-if="filteredEntries.length === 0" class="h-full flex flex-col items-center justify-center text-[#f9f4dc]/20">
          <div class="text-8xl mb-4">空</div>
          <p class="text-2xl tracking-widest">尚未在此类目下有所发现</p>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div 
            v-for="entry in filteredEntries" 
            :key="entry.id"
            class="group p-6 bg-white/5 border border-[#f9f4dc]/10 hover:border-[#2dd4bf]/50 transition-all relative overflow-hidden"
          >
            <div class="absolute top-0 right-0 px-3 py-1 bg-[#f9f4dc]/10 text-[#f9f4dc]/40 text-sm">{{ entry.type }}</div>
            <h3 class="text-2xl text-[#f9f4dc] mb-3 group-hover:text-[#2dd4bf] transition-colors">{{ entry.name }}</h3>
            <p class="text-[#f9f4dc]/60 font-['Long_Cang'] text-lg leading-relaxed">{{ entry.description }}</p>
            <div class="mt-4 pt-4 border-t border-[#f9f4dc]/5 text-xs text-[#f9f4dc]/30">
              发现于: {{ new Date(entry.discoveredAt).toLocaleString() }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 自定义滚动条 */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(249, 244, 220, 0.1);
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(249, 244, 220, 0.2);
}
</style>