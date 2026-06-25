/**
 * troops.ts — 兵种数据定义
 * 所有数值均为 [PLACEHOLDER]，待 playtest 校准
 */

export const TROOPS: Record<string, TroopDef> = {
  infantry: {
    id: 'infantry',
    name: '步兵',
    desc: '近战单位，攻低血厚',
    cost: { gold: 30, food: 20 },
    baseStats: { hp: 100, damage: 20, speed: 60, range: 10 },
    strength: '抗揍，适合吸引火力',
    weakness: '移速慢，远程劣势',
  },
  archers: {
    id: 'archers',
    name: '弓箭手',
    desc: '远程单位，可隔墙攻击',
    cost: { gold: 50, food: 15 },
    baseStats: { hp: 60, damage: 35, speed: 50, range: 150 },
    strength: '远程输出，可打塔',
    weakness: '血量低，近战容易被秒',
  },
  cavalry: {
    id: 'cavalry',
    name: '骑兵',
    desc: '高速冲击，优先打建筑',
    cost: { gold: 80, food: 40 },
    baseStats: { hp: 150, damage: 40, speed: 120, range: 10 },
    strength: '移速最快，绕后偷袭',
    weakness: '训练费贵',
  },
  general: {
    id: 'general',
    name: '将领',
    desc: '精英单位，全属性优秀',
    cost: { gold: 200, food: 80 },
    baseStats: { hp: 300, damage: 80, speed: 80, range: 20 },
    strength: '综合最强，关键时刻突破',
    weakness: '成本极高，不可滥用',
  },
}

export interface TroopDef {
  id: string
  name: string
  desc: string
  cost: { gold: number; food: number }
  baseStats: { hp: number; damage: number; speed: number; range: number }
  strength: string
  weakness: string
}
