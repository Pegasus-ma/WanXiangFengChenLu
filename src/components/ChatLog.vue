<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'
import { useGameStore } from '../store/game'

const game = useGameStore()
const scrollContainer = ref(null)
const hoveredMessageId = ref(null)
const contextMenu = ref({ show: false, x: 0, y: 0, messageId: null })
const showEditModal = ref(false)
const editingMessage = ref({ id: null, content: '' })

const closeContextMenu = () => {
  contextMenu.value.show = false
}

const openContextMenu = (e, messageId) => {
  e.preventDefault()
  contextMenu.value = {
    show: true,
    x: e.clientX,
    y: e.clientY,
    messageId
  }
  window.addEventListener('click', closeContextMenu, { once: true })
}

const openEditModal = () => {
  const msg = game.messages.find(m => m.id === contextMenu.value.messageId)
  if (msg) {
    editingMessage.value = { id: msg.id, content: msg.content }
    showEditModal.value = true
  }
  closeContextMenu()
}

const saveEdit = () => {
  game.updateMessage(editingMessage.value.id, editingMessage.value.content)
  showEditModal.value = false
}

const scrollToBottom = async () => {
  await nextTick()
  if (scrollContainer.value) {
    scrollContainer.value.scrollTop = scrollContainer.value.scrollHeight
  }
}

watch(() => game.messages.length, () => {
  scrollToBottom()
})

onMounted(() => {
  scrollToBottom()
})

// 暴露给父组件的方法
defineExpose({
  scrollToBottom
})
</script>

<template>
  <div 
    ref="scrollContainer" 
    class="flex-1 rounded-xl p-8 overflow-y-auto scrollbar-thin scrollbar-thumb-[#f9f4dc]/10 transition-colors duration-500 border border-[#f9f4dc]/5 bg-black/20 relative"
  >
    <div class="space-y-8 max-w-2xl mx-auto">
      <div v-for="(msg, index) in game.messages" :key="msg.id || index"
        class="relative group/msg"
        @mouseenter="hoveredMessageId = msg.id"
        @mouseleave="hoveredMessageId = null"
        @contextmenu.prevent="openContextMenu($event, msg.id)"
      >
        <!-- 选中高亮框 -->
        <div v-if="hoveredMessageId === msg.id" class="absolute -inset-4 bg-[#f9f4dc]/5 border border-[#f9f4dc]/10 rounded-xl pointer-events-none animate-fade-in"></div>
        
        <div :class="[
          'text-lg leading-relaxed animate-fade-in font-long-cang relative z-10',
          msg.role === 'user' ? 'flex justify-start' : 'text-[#f9f4dc]/90'
        ]">
          <div v-if="msg.role === 'user'" class="max-w-[80%] px-6 py-3 rounded-2xl rounded-tl-none bg-[#2dd4bf]/10 border border-[#2dd4bf]/30 text-[#2dd4bf] font-bold shadow-[0_4px_15px_rgba(45,212,191,0.1)]">
            {{ msg.content }}
          </div>
          <div v-else>
            <span class="mr-3 opacity-30">❯</span>{{ msg.content }}
          </div>
        </div>
      </div>
      <div v-if="game.isProcessing" class="text-[#2dd4bf] animate-pulse flex items-center font-long-cang text-xl">
        <span class="mr-3">✨</span> AI 正在编织命运...
      </div>
    </div>

    <!-- 右键菜单 (已迁移至组件内) -->
    <div v-if="contextMenu.show"
      class="fixed z-[10000] bg-[#1a1a1a] border border-[#f9f4dc]/20 shadow-2xl py-2 rounded-lg min-w-[120px] font-long-cang"
      :style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }"
    >
      <button @click="openEditModal" class="w-full text-left px-4 py-2 hover:bg-[#2dd4bf]/20 text-[#2dd4bf] transition-colors flex items-center">
        <span class="mr-2">📝</span> 修改记录
      </button>
      <button class="w-full text-left px-4 py-2 hover:bg-[#2dd4bf]/20 text-[#2dd4bf]/50 cursor-not-allowed transition-colors flex items-center">
        <span class="mr-2">⏳</span> 回溯记录 (未开放)
      </button>
    </div>

    <!-- 编辑弹窗 (已迁移至组件内) -->
    <div v-if="showEditModal" class="fixed inset-0 z-[20000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-[#1a1a1a] border border-[#f9f4dc]/20 p-6 rounded-xl w-full max-w-lg shadow-2xl animate-pop-in">
        <h3 class="text-xl font-bold text-[#2dd4bf] mb-4 font-long-cang tracking-widest">修改命运记录</h3>
        <textarea
          v-model="editingMessage.content"
          rows="4"
          class="w-full bg-black/40 border border-[#f9f4dc]/10 rounded-lg p-4 text-[#f9f4dc] font-long-cang text-lg focus:outline-none focus:ring-1 focus:ring-[#2dd4bf]/50 resize-none mb-6"
        ></textarea>
        <div class="flex justify-end space-x-4">
          <button @click="showEditModal = false" class="px-6 py-2 rounded-lg border border-[#f9f4dc]/10 text-[#f9f4dc]/40 hover:bg-white/5 transition-all font-long-cang">取消</button>
          <button @click="saveEdit" class="px-8 py-2 rounded-lg bg-[#2dd4bf] text-black font-bold hover:brightness-110 transition-all font-long-cang">保存修改</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.scrollbar-thin::-webkit-scrollbar { width: 4px; }
.scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
.scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(249, 244, 220, 0.1); border-radius: 10px; }
</style>