<script setup>
import { ref } from 'vue'
import { useGameStore } from '../store/game'

const game = useGameStore()
const userInput = ref('')

const emit = defineEmits(['send'])

const handleSend = () => {
  if (!userInput.value.trim() || game.isProcessing) return
  const content = userInput.value
  userInput.value = ''
  
  // 重置输入框高度
  const textarea = document.querySelector('textarea.resize-none')
  if (textarea) {
    textarea.style.height = 'auto'
  }
  
  emit('send', content)
}

const handleInput = (e) => {
  e.target.style.height = 'auto'
  e.target.style.height = e.target.scrollHeight + 'px'
}
</script>

<template>
  <div class="mt-6 flex items-end space-x-4 max-w-4xl mx-auto w-full transition-all duration-300">
    <div class="flex-1 relative min-w-0">
      <textarea
        v-model="userInput"
        @keyup.enter.exact.prevent="handleSend"
        :disabled="game.isProcessing"
        placeholder="输入你的行动..."
        rows="1"
        class="w-full rounded-2xl border border-[#f9f4dc]/20 px-8 py-4 focus:outline-none focus:ring-2 focus:ring-[#2dd4bf]/30 transition-all disabled:opacity-50 bg-black/40 text-[#f9f4dc] font-long-cang text-xl resize-none overflow-hidden"
        @input="handleInput"
      ></textarea>
    </div>
    <button 
      @click="handleSend" 
      :disabled="game.isProcessing" 
      class="rounded-full bg-[#2dd4bf] text-black px-10 py-4 font-bold shadow-lg shadow-[#2dd4bf]/20 transition-all hover:brightness-110 active:scale-95 disabled:grayscale font-ma-shan text-xl tracking-widest h-[62px]"
    >
      发送
    </button>
  </div>
</template>