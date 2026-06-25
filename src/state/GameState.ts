import Phaser from 'phaser'

/**
 * GameState — 游戏经济与数据核心
 * 设计原则：
 * - gold 主要用于建设和升级
 * - food 用于训练兵种
 * - gem（付费资源）用于加速和特殊购买
 * - 所有数值均为 PLACEHOLDER，待 playtest 校准
 */
export class GameState extends Phaser.Events.EventEmitter {
  // 资源
  gold: number = 500        // [PLACEHOLDER · 初始金币，待 balance]
  food: number = 300       // [PLACEHOLDER · 初始粮草，待 balance]
  gems: number = 50        // 付费资源，不设初始上限

  // 玩家数据
  townHallLevel: number = 1  // 主城等级 [PLACEHOLDER · 影响建筑上限]
  attackWins: number = 0
  attackLosses: number = 0

  // 势力标识（0=魏 1=蜀 2=吴）
  faction: number

  // 兵种等级解锁（初始各1）
  troopLevels: Record<string, number> = {
    infantry: 1,   // 步兵
    archers: 1,    // 弓箭手
    cavalry: 1,    // 骑兵
    general: 1,    // 将领（精英单位）
  }

  constructor(faction: number = 0) {
    super()
    this.faction = faction
  }

  // ==================== 资源操作 ====================

  /** 增加金币，成功返回true */
  addGold(amount: number): boolean {
    this.gold += amount
    this.emit('update')
    return true
  }

  /** 消耗金币，成功返回true，失败返回false */
  spendGold(amount: number): boolean {
    if (this.gold < amount) return false
    this.gold -= amount
    this.emit('update')
    return true
  }

  addFood(amount: number): boolean {
    this.food += amount
    this.emit('update')
    return true
  }

  spendFood(amount: number): boolean {
    if (this.food < amount) return false
    this.food -= amount
    this.emit('update')
    return true
  }

  addGems(amount: number): boolean {
    this.gems += amount
    this.emit('update')
    return true
  }

  spendGems(amount: number): boolean {
    if (this.gems < amount) return false
    this.gems -= amount
    this.emit('update')
    return true
  }

  // ==================== 战斗经济 ====================

  /** 进攻胜利奖励 [PLACEHOLDER · 待 balance 校准] */
  winBattle(nodeLevel: number): void {
    const goldReward = Math.floor(80 * Math.pow(1.4, nodeLevel - 1))   // [PLACEHOLDER]
    const foodReward = Math.floor(40 * Math.pow(1.3, nodeLevel - 1))   // [PLACEHOLDER]
    this.addGold(goldReward)
    this.addFood(foodReward)
    this.attackWins++
    // 解锁下个节点（map logic 由 WorldMapScene 处理）
    this.emit('battle_won', { goldReward, foodReward, nodeLevel })
  }

  loseBattle(): void {
    this.attackLosses++
    // [设计TODO]: 进攻失败惩罚？目前无惩罚，待决定
    this.emit('battle_lost')
  }

  // ==================== 建设经济 ====================

  /** 获取建筑升级消耗 [PLACEHOLDER · 待 balance] */
  getUpgradeCost(buildingType: string, currentLevel: number): number {
    const base: Record<string, number> = {
      townhall: 200,
      gold_mine: 100,
      food_storage: 100,
      wall: 150,
      tower_arrow: 120,
      tower_cannon: 180,
      army_camp: 80,
    }
    const baseCost = base[buildingType] ?? 100
    return Math.floor(baseCost * Math.pow(1.8, currentLevel))  // [PLACEHOLDER]
  }

  /** 获取兵种训练消耗 [PLACEHOLDER · 待 balance] */
  getTrainCost(troopType: string): { gold: number; food: number } {
    const costs: Record<string, { gold: number; food: number }> = {
      infantry:  { gold: 30, food: 20 },   // [PLACEHOLDER]
      archers:   { gold: 50, food: 15 },   // [PLACEHOLDER]
      cavalry:   { gold: 80, food: 40 },   // [PLACEHOLDER]
      general:   { gold: 200, food: 80 },  // [PLACEHOLDER]
    }
    return costs[troopType] ?? { gold: 50, food: 30 }
  }

  /** 兵种战斗力参数 [PLACEHOLDER · 待 playtest] */
  getTroopStats(troopType: string, level: number): { hp: number; damage: number; speed: number } {
    const stats: Record<string, { baseHp: number; baseDmg: number; baseSpd: number }> = {
      infantry: { baseHp: 100, baseDmg: 20, baseSpd: 60 },
      archers: { baseHp: 60, baseDmg: 35, baseSpd: 50 },
      cavalry: { baseHp: 150, baseDmg: 40, baseSpd: 120 },
      general: { baseHp: 300, baseDmg: 80, baseSpd: 80 },
    }
    const base = stats[troopType] ?? stats.infantry
    const lvMult = 1 + (level - 1) * 0.25  // [PLACEHOLDER · 升级系数]
    return {
      hp: Math.floor(base.baseHp * lvMult),
      damage: Math.floor(base.baseDmg * lvMult),
      speed: Math.floor(base.baseSpd * lvMult),
    }
  }

  onUpdate(): void {
    this.emit('update')
  }
}
