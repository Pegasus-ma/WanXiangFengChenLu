import { defineStore } from 'pinia'

export interface InventoryItem {
  id: string
  name: string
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
}

export interface PlayerState {
  // 基础信息
  name: string
  age: number
  gender: string
  
  // 出身信息
  background: string
  customBackground: string
  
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

// 预设的先天因果池
const KARMA_POOL: Karma[] = [
  { id: 'k1', name: '天生神力', description: '力道+5', effect: '初始力道额外增加5点' },
  { id: 'k2', name: '铜皮铁骨', description: '根骨+5', effect: '初始根骨额外增加5点' },
  { id: 'k3', name: '通灵之体', description: '灵性+5', effect: '初始灵性额外增加5点' },
  { id: 'k4', name: '慧眼识珠', description: '神识+5', effect: '初始神识额外增加5点' },
  { id: 'k5', name: '鸿运当头', description: '气运+5', effect: '初始气运额外增加5点' },
  { id: 'k6', name: '貌若天仙', description: '魅力+5', effect: '初始魅力额外增加5点' },
  { id: 'k7', name: '剑心通明', description: '剑法悟性极高', effect: '剑类武器伤害提升10%' },
  { id: 'k8', name: '药香世家', description: '精通炼丹', effect: '丹药恢复效果提升20%' },
  { id: 'k9', name: '阵法奇才', description: '精通阵法', effect: '阵法类技能消耗降低15%' },
  { id: 'k10', name: '天道宠儿', description: '受上天眷顾', effect: '奇遇触发概率提升' },
  { id: 'k11', name: '杀伐果断', description: '攻击性极强', effect: '暴击率提升5%' },
  { id: 'k12', name: '不动如山', description: '防御稳固', effect: '受到的伤害降低5%' }
]

export const usePlayerStore = defineStore('player', {
  state: (): PlayerState => ({
    name: '',
    age: 18,
    gender: '',
    background: '',
    customBackground: '',
    birthPlace: '',
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    level: 1,
    exp: 0,
    attributes: {
      strength: 0,
      constitution: 0,
      spirituality: 0,
      perception: 0,
      luck: 0,
      charisma: 0
    },
    selectedKarmas: [],
    availableKarmas: [],
    inventory: [
      { id: 'potion_01', name: '初级生命药水', count: 3, description: '恢复20点生命值' }
    ],
    equipment: {
      weapon: null,
      armor: null
    }
  }),
  
  getters: {
    isAlive: (state) => state.hp > 0,
    hpPercentage: (state) => (state.hp / state.maxHp) * 100,
    finalBackground: (state) => state.background === '自定义' ? state.customBackground : state.background
  },
  
  actions: {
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
      this.background = ''
      this.customBackground = ''
      this.birthPlace = ''
      this.hp = 100
      this.maxHp = 100
      this.mp = 50
      this.maxMp = 50
      this.level = 1
      this.exp = 0
      this.attributes = {
        strength: 0,
        constitution: 0,
        spirituality: 0,
        perception: 0,
        luck: 0,
        charisma: 0
      }
      this.selectedKarmas = []
      this.refreshKarmas()
    },
    randomizeAttributes(totalPoints: number = 40) {
      const attrs = ['strength', 'constitution', 'spirituality', 'perception', 'luck', 'charisma'] as const;
      attrs.forEach(attr => this.attributes[attr] = 0);
      
      let remaining = totalPoints;
      for (let i = 0; i < totalPoints; i++) {
        const randomIndex = Math.floor(Math.random() * attrs.length);
        this.attributes[attrs[randomIndex]]++;
      }
    },
    refreshKarmas() {
      // 过滤掉已选中的
      const selectedIds = new Set(this.selectedKarmas.map(k => k.id))
      const pool = KARMA_POOL.filter(k => !selectedIds.has(k.id))
      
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
