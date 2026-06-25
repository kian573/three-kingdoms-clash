/**
 * buildings.ts — 建筑数据定义
 * 所有数值均为 [PLACEHOLDER]，待 playtest 校准
 */

export const BUILDINGS: Record<string, BuildingDef> = {
  townhall: {
    id: 'townhall',
    name: '主城',
    desc: '核心建筑，决定可建造上限',
    baseStats: { hp: 500, damage: 0, range: 0, fireRate: 0 },
    upgradeBonus: '建筑等级上限 +2',
    maxLevel: 10,
  },
  gold_mine: {
    id: 'gold_mine',
    name: '金矿',
    desc: '自动产出金币',
    baseStats: { hp: 150, damage: 0, range: 0, fireRate: 0 },
    upgradeBonus: '产出 +10%/级',  // [PLACEHOLDER]
    maxLevel: 10,
  },
  food_storage: {
    id: 'food_storage',
    name: '粮仓',
    desc: '增加资源存储上限',
    baseStats: { hp: 200, damage: 0, range: 0, fireRate: 0 },
    upgradeBonus: '容量 +20/级',  // [PLACEHOLDER]
    maxLevel: 10,
  },
  wall: {
    id: 'wall',
    name: '城墙',
    desc: '阻挡敌军前进',
    baseStats: { hp: 300, damage: 0, range: 0, fireRate: 0 },
    upgradeBonus: 'HP +15%/级',  // [PLACEHOLDER]
    maxLevel: 10,
  },
  tower_arrow: {
    id: 'tower_arrow',
    name: '箭塔',
    desc: '远程单体攻击',
    baseStats: { hp: 200, damage: 25, range: 200, fireRate: 1000 },  // [PLACEHOLDER]
    upgradeBonus: '伤害 +8/级，攻速 +50ms/级',  // [PLACEHOLDER]
    maxLevel: 10,
  },
  tower_cannon: {
    id: 'tower_cannon',
    name: '投石台',
    desc: '范围攻击，伤害更高',
    baseStats: { hp: 250, damage: 40, range: 180, fireRate: 1500 },  // [PLACEHOLDER]
    upgradeBonus: '伤害 +12/级',  // [PLACEHOLDER]
    maxLevel: 8,
  },
  army_camp: {
    id: 'army_camp',
    name: '军营',
    desc: '增加可部署兵种上限',
    baseStats: { hp: 200, damage: 0, range: 0, fireRate: 0 },
    upgradeBonus: '部署上限 +2',  // [PLACEHOLDER]
    maxLevel: 5,
  },
}

export interface BuildingDef {
  id: string
  name: string
  desc: string
  baseStats: { hp: number; damage: number; range: number; fireRate: number }
  upgradeBonus: string
  maxLevel: number
}
