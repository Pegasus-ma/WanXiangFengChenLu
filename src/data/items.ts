import { InventoryItem } from '../store/player'

export const ITEM_DATABASE: Record<string, Omit<InventoryItem, 'count'>> = {
  'potion_01': {
    id: 'potion_01',
    name: '初级生命药水',
    type: '消耗品',
    attributes: '生命恢复',
    effect: '恢复20点生命值',
    description: '常见的红色药水，散发着淡淡的草药味。'
  },
  'potion_02': {
    id: 'potion_02',
    name: '中级聚灵丹',
    type: '消耗品',
    attributes: '灵力恢复',
    effect: '恢复50点灵力',
    description: '名门特供，恢复大量灵力。'
  },
  'item_gold_01': {
    id: 'item_gold_01',
    name: '传家玉佩',
    type: '其他',
    attributes: '身份象征',
    effect: '无',
    description: '象征身份的玉佩，或许能换取不少灵石。'
  },
  'item_book_01': {
    id: 'item_book_01',
    name: '残破古卷',
    type: '其他',
    attributes: '知识',
    effect: '阅读后提升少量悟性',
    description: '记载了一些基础的修行心得。'
  },
  'item_money_01': {
    id: 'item_money_01',
    name: '碎银子',
    type: '其他',
    attributes: '货币',
    effect: '交易使用',
    description: '市井流通的货币。'
  },
  'item_herb_01': {
    id: 'item_herb_01',
    name: '百年山参',
    type: '消耗品',
    attributes: '体质增强',
    effect: '永久提升1点根骨',
    description: '深山中采得的补品，可增强体质。'
  }
}