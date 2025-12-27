import { Karma } from '../store/player'

export const INNATE_KARMA_POOL: Karma[] = [
  { id: 'k1', name: '天生神力', description: '力道+5', effect: '初始力道额外增加5点', modifiers: { strength: 5 } },
  { id: 'k2', name: '铜皮铁骨', description: '根骨+5', effect: '初始根骨额外增加5点', modifiers: { constitution: 5 } },
  { id: 'k3', name: '通灵之体', description: '灵性+5', effect: '初始灵性额外增加5点', modifiers: { spirituality: 5 } },
  { id: 'k4', name: '慧眼识珠', description: '神识+5', effect: '初始神识额外增加5点', modifiers: { perception: 5 } },
  { id: 'k5', name: '鸿运当头', description: '气运+5', effect: '初始气运额外增加5点', modifiers: { luck: 5 } },
  { id: 'k6', name: '貌若天仙', description: '魅力+5', effect: '初始魅力额外增加5点', modifiers: { charisma: 5 } },
  { id: 'k7', name: '剑心通明', description: '剑法悟性极高', effect: '剑类武器伤害提升10%' },
  { id: 'k8', name: '药香世家', description: '精通炼丹', effect: '丹药恢复效果提升20%' },
  { id: 'k9', name: '阵法奇才', description: '精通阵法', effect: '阵法类技能消耗降低15%' },
  { id: 'k10', name: '天道宠儿', description: '受上天眷顾', effect: '奇遇触发概率提升' },
  { id: 'k11', name: '杀伐果断', description: '攻击性极强', effect: '暴击率提升5%' },
  { id: 'k12', name: '不动如山', description: '防御稳固', effect: '受到的伤害降低5%' }
]

export const ACQUIRED_KARMA_POOL: Karma[] = [
  // 后天因果预留
]