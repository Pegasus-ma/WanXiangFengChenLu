<script setup>
import { ref } from 'vue'
import StartMenu from './views/StartMenu.vue'
import MainGame from './views/MainGame.vue'
import CharacterCreation from './views/CharacterCreation.vue'
import Encyclopedia from './views/Encyclopedia.vue'
import WorldSettings from './views/WorldSettings.vue'
import { usePlayerStore } from './store/player'
import { useDatabaseStore } from './store/database'
import { useSettingsStore } from './store/settings'
import { onMounted } from 'vue'

const currentView = ref('StartMenu')
const showEncyclopedia = ref(false)
const player = usePlayerStore()
const db = useDatabaseStore()
const settings = useSettingsStore()

onMounted(() => {
  // 初始化各模块持久化
  db.init()
  player.init()
  settings.init()
})

const startGame = () => {
  player.resetPlayer()
  currentView.value = 'CharacterCreation'
}

const startTestMode = () => {
  currentView.value = 'MainGame'
}

const finishCreation = () => {
  currentView.value = 'MainGame'
}

const backToMenu = () => {
  currentView.value = 'StartMenu'
}

const toggleEncyclopedia = () => {
  showEncyclopedia.value = !showEncyclopedia.value
}

const handleLoadGame = () => {
  alert('存档功能开发中...')
}

const handleOpenSettings = () => {
  alert('设置功能开发中...')
}

const handleOpenInventory = () => {
  alert('背包界面开发中...')
}

const handleOpenCharacter = () => {
  alert('人物信息界面开发中...')
}
</script>

<template>
  <div class="h-screen w-screen overflow-hidden bg-black text-white font-sans">
    <transition name="fade" mode="out-in">
      <StartMenu
        v-if="currentView === 'StartMenu'"
        @start-game="startGame"
        @load-game="handleLoadGame"
        @open-encyclopedia="toggleEncyclopedia"
        @open-settings="currentView = 'WorldSettings'"
        @test-mode="startTestMode"
      />
      <WorldSettings
        v-else-if="currentView === 'WorldSettings'"
        @back="backToMenu"
      />
      <CharacterCreation
        v-else-if="currentView === 'CharacterCreation'"
        @finish="finishCreation"
        @back-to-menu="backToMenu"
      />
      <MainGame
        v-else
        @back-to-menu="backToMenu"
        @open-inventory="handleOpenInventory"
        @open-character="handleOpenCharacter"
        @open-archive="handleLoadGame"
        @open-settings="handleOpenSettings"
        @open-database="toggleEncyclopedia"
      />
    </transition>

    <!-- 百科全书弹窗 -->
    <transition name="fade">
      <Encyclopedia v-if="showEncyclopedia" @close="showEncyclopedia = false" />
    </transition>
  </div>
</template>

<style>
html, body, #app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: black;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>