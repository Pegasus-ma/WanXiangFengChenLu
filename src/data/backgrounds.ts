import { Background } from '../store/player'

export const BACKGROUND_POOL: Background[] = [
  {
    id: 'bg1',
    name: '名门之后',
    description: '你出生于显赫的修仙世家或名门望族。自幼锦衣玉食，受名师指点，见识广博。',
    modifiers: { charisma: 5, spirituality: 3, strength: -2 },
    initialItems: [
      { id: 'item_gold_01', name: '传家玉佩', type: '其他', attributes: '身份象征', effect: '无', count: 1, description: '象征身份的玉佩，或许能换取不少灵石。' },
      { id: 'potion_02', name: '中级聚灵丹', type: '消耗品', attributes: '灵力恢复', effect: '恢复50点灵力', count: 1, description: '名门特供，恢复大量灵力。' }
    ]
  },
  {
    id: 'bg2',
    name: '寒门学子',
    description: '你出身贫寒，但勤奋好学。凭借过人的毅力和智慧，在艰苦的环境中寻得一线生机。',
    modifiers: { perception: 5, spirituality: 2, luck: 1 },
    initialItems: [
      { id: 'item_book_01', name: '残破古卷', type: '其他', attributes: '知识', effect: '阅读后提升少量悟性', count: 1, description: '记载了一些基础的修行心得。' }
    ]
  },
  {
    id: 'bg3',
    name: '市井小民',
    description: '你在喧闹的市井中长大。见惯了人情冷暖，擅长察言观色，有着极强的生存能力。',
    modifiers: { luck: 4, charisma: 2, constitution: 2 },
    initialItems: [
      { id: 'item_money_01', name: '碎银子', type: '其他', attributes: '货币', effect: '交易使用', count: 10, description: '市井流通的货币。' }
    ]
  },
  {
    id: 'bg4',
    name: '深山隐士',
    description: '你自幼随师父隐居深山。与草木为友，与走兽为伴，体魄强健，心境纯粹。',
    modifiers: { constitution: 5, strength: 3, charisma: -3 },
    initialItems: [
      { id: 'item_herb_01', name: '百年山参', type: '消耗品', attributes: '体质增强', effect: '永久提升1点根骨', count: 1, description: '深山中采得的补品，可增强体质。' }
    ]
  }
]