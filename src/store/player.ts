import { defineStore } from 'pinia'
import { storage } from '../utils/storage'
import { INNATE_KARMA_POOL } from '../data/karmas'
import { BACKGROUND_POOL } from '../data/backgrounds'

const PLAYER_STORAGE_SLOT = 'player_state'

export interface InventoryItem {
  id: string
  name: string
  type: '消耗品' | '装备' | '材料' | '任务物品' | '其他'
  attributes: string // 物品属性描述
  effect: string     // 物品效果描述
  count: number
  description: string
}

export interface PlayerAttributes {
  strength: number      // 力道
  constitution: number  // 根骨
  spirituality: number  // 灵性
  perception: number    // 神识
  luck: number          // 气运
  charisma: number      // 魅力
}

export interface Karma {
  id: string
  name: string
  description: string
  effect: string
  modifiers?: Partial<PlayerAttributes>
}

export interface DaoEmbryo {
  id: string
  name: string
  preferredAttributes: string[]
  anomalies: string[]
  description: string
}

export interface Background {
  id: string
  name: string
  description: string
  modifiers: Partial<PlayerAttributes>
  initialItems: InventoryItem[]
}

export interface PlayerState {
  // 基础信息
  name: string
  age: number
  gender: string
  
  // 出身信息
  background: Background | null
  customBackground: {
    description: string
    modifiers: PlayerAttributes
    initialItems: InventoryItem[]
  }
  
  // 出身地点
  birthPlace: string
  
  // 战斗属性
  hp: number
  maxHp: number
  mp: number
  maxMp: number
  level: number
  exp: number
  attributes: PlayerAttributes
  
  // 道胎
  daoEmbryo: DaoEmbryo | null
  
  // 先天因果
  selectedKarmas: Karma[]
  availableKarmas: Karma[]
  
  // 物品与装备
  inventory: InventoryItem[]
  equipment: {
    weapon: string | null
    armor: string | null
  }
}

export const usePlayerStore = defineStore('player', {
  state: (): PlayerState => ({
    name: '',
    age: 18,
    gender: '',
    background: null,
    customBackground: {
      description: '',
      modifiers: { strength: 0, constitution: 0, spirituality: 0, perception: 0, luck: 0, charisma: 0 },
      initialItems: []
    },
    birthPlace: '',
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    level: 1,
    exp: 0,
    attributes: {
      strength: 5,
      constitution: 5,
      spirituality: 5,
      perception: 5,
      luck: 5,
      charisma: 5
    },
    daoEmbryo: null,
    selectedKarmas: [],
    availableKarmas: [],
    inventory: [
      { 
        id: 'potion_01', 
        name: '初级生命药水', 
        type: '消耗品',
        attributes: '生命恢复',
        effect: '恢复20点生命值',
        count: 3, 
        description: '常见的红色药水，散发着淡淡的草药味。' 
      }
    ],
    equipment: {
      weapon: null,
      armor: null
    }
  }),
  
  getters: {
    isAlive: (state) => state.hp > 0,
    hpPercentage: (state) => (state.hp / state.maxHp) * 100,
    finalBackgroundName: (state) => state.background ? state.background.name : '自定义',
    finalBackgroundDescription: (state) => state.background ? state.background.description : state.customBackground.description
  },
  
  actions: {
    async init() {
      const saved = await storage.load(PLAYER_STORAGE_SLOT as any) as unknown as { data: PlayerState } | null
      if (saved && saved.data) {
        this.$patch(saved.data)
      }
      
      this.$subscribe((_mutation, state) => {
        storage.save(PLAYER_STORAGE_SLOT as any, state)
      })
    },
    updateHp(amount: number) {
      this.hp = Math.max(0, Math.min(this.maxHp, this.hp + amount))
    },
    addItem(item: InventoryItem) {
      const existingItem = this.inventory.find(i => i.id === item.id)
      if (existingItem) {
        existingItem.count += (item.count || 1)
      } else {
        this.inventory.push({ ...item, count: item.count || 1 })
      }
    },
    removeItem(itemId: string, count = 1) {
      const index = this.inventory.findIndex(i => i.id === itemId)
      if (index !== -1) {
        this.inventory[index].count -= count
        if (this.inventory[index].count <= 0) {
          this.inventory.splice(index, 1)
        }
      }
    },
    resetPlayer() {
      this.name = ''
      this.age = 18
      this.gender = ''
      this.background = null
      this.customBackground = {
        description: '',
        modifiers: { strength: 0, constitution: 0, spirituality: 0, perception: 0, luck: 0, charisma: 0 },
        initialItems: []
      }
      this.birthPlace = ''
      this.hp = 100
      this.maxHp = 100
      this.mp = 50
      this.maxMp = 50
      this.level = 1
      this.exp = 0
      this.attributes = {
        strength: 5,
        constitution: 5,
        spirituality: 5,
        perception: 5,
        luck: 5,
        charisma: 5
      }
      this.daoEmbryo = null
      this.selectedKarmas = []
      this.refreshKarmas()
    },
    randomizeAttributes(totalPoints: number = 50) {
      const attrs = ['strength', 'constitution', 'spirituality', 'perception', 'luck', 'charisma'] as const;
      attrs.forEach(attr => this.attributes[attr] = 5);
      
      for (let i = 0; i < totalPoints; i++) {
        const randomIndex = Math.floor(Math.random() * attrs.length);
        this.attributes[attrs[randomIndex]]++;
      }
    },
    refreshKarmas() {
      // 过滤掉已选中的
      const selectedIds = new Set(this.selectedKarmas.map(k => k.id))
      const pool = INNATE_KARMA_POOL.filter(k => !selectedIds.has(k.id))
      
      // 随机抽取补齐到6个
      const needed = 6 - this.selectedKarmas.length
      const shuffled = [...pool].sort(() => 0.5 - Math.random())
      const newKarmas = shuffled.slice(0, needed)
      
      this.availableKarmas = [...this.selectedKarmas, ...newKarmas]
    },
    toggleKarma(karma: Karma) {
      const index = this.selectedKarmas.findIndex(k => k.id === karma.id)
      if (index !== -1) {
        this.selectedKarmas.splice(index, 1)
      } else if (this.selectedKarmas.length < 2) {
        this.selectedKarmas.push(karma)
      }
    }
  }
})
