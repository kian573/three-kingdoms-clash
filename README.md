# 三国风云 — Three Kingdoms Clash

三国版部落冲突（COC-like）策略塔防游戏，支持 H5 浏览器 + 手机。

## 快速开始

```bash
npm install
npm run dev      # 开发模式（localhost:3000）
npm run build   # 生产构建
```

## 技术栈

- **引擎**: Phaser 3 (HTML5 Canvas)
- **语言**: TypeScript
- **构建**: Vite
- **平台**: H5 (移动端优先) + 网页

## 项目结构

```
src/
├── scenes/          # Phaser 场景
│   ├── BootScene.ts    # 启动 + 资源加载
│   ├── MenuScene.ts    # 主菜单 + 势力选择
│   ├── WorldMapScene.ts # 世界地图 / 主界面
│   ├── BattleScene.ts   # 战斗场景
│   └── BuildScene.ts    # 城建场景
├── state/
│   └── GameState.ts     # 游戏数据核心（资源/经济）
├── data/
│   ├── troops.ts        # 兵种数据
│   └── buildings.ts      # 建筑数据
└── main.ts              # 入口
```

## 核心设计

### Fun Hypothesis
> 玩家在这里同时感受到"攻城略地的爽感"和"建设城池的成就感"，三国题材强化了代入感和收集动力。

### 设计支柱
1. **魏 / 蜀 / 吴 差异化** — 骑/步/弓各有数值倾向，而非换皮
2. **自动战斗 + 手动部署** — 部署决策是唯一操作点，其余自动
3. **渐进解锁** — 地图节点树推进，每关有可见的进度
4. **城建即战力** — 升级主城解锁新能力，建设有即时反馈

### 经济模型 (PLACEHOLDER，待 playtest)
| 资源 | 来源 | 去向 |
|------|------|------|
| 💰 金币 | 金矿 / 战胜奖励 | 建设 / 训练 |
| 🌾 粮草 | 农田 / 战胜奖励 | 训练 |
| 💎 宝石 | 付费 / 成就 | 加速 / 特殊购买 |

### 兵种（初始 4 类）
| 兵种 | 特点 | 定位 |
|------|------|------|
| 步兵 | 血厚攻低 | 肉盾 |
| 弓箭手 | 远程可隔墙 | 输出 |
| 骑兵 | 高速冲击 | 奇袭 |
| 将领 | 全属性优秀 | 精英 |

## 数值标注说明

- `[PLACEHOLDER]` 标注 = 未经验证的假设数值，待 playtest 校准
- 所有 cost / damage / fireRate 均需要实际测试才能确定

## Roadmap

- [ ] Paper prototype 验证核心循环
- [ ] 移动端适配（刘海屏 / 横屏）
- [ ] 关卡编辑器
- [ ] AI 防守逻辑完善
- [ ] 音效与震动反馈
- [ ] 存档系统（localStorage）
- [ ] 服务器对战（远期）
