import * as PIXI from 'pixi.js'
import { describe, expect, it } from 'vitest'
import { MonsterSpawner } from './MonsterSpawner'

describe('MonsterSpawner spawnEntity', () => {
  it('keeps searching after the first eight invalid spawn positions', () => {
    const spawner = new MonsterSpawner(new PIXI.Container())
    let checks = 0

    spawner.setLandPosChecker(() => {
      checks += 1
      return checks > 8
    })

    const monster = spawner.spawnEntity('slime', 'wild', [{ id: 'p1', x: 0, y: 0 }])

    expect(monster).not.toBeNull()
    expect(checks).toBeGreaterThan(8)
    monster?.destroy()
  })
})

describe('MonsterSpawner attack damage', () => {
  // slime 基礎攻擊 1；night 0 = 1 級，night 10 = 5 級（+18% × 4 = 1.72 倍）
  it.each([
    ['siege', 0, 1], ['elite', 0, 2], ['boss', 0, 3],
    ['siege', 10, 1.72], ['elite', 10, 3.44], ['boss', 10, 5.16],
  ] as const)('%s on night %i hits player and building for x%d', (category, night, mult) => {
    const player = { id: 'p1', x: 0, y: 0 }
    const attack = (withBuilding: boolean) => {
      const hits: number[] = []
      const spawner = new MonsterSpawner(new PIXI.Container())
      spawner.setNightCount(night)
      spawner.setHitPlayerCallback((_, dmg) => hits.push(dmg))
      spawner.setHitBuildingCallback((_, dmg) => hits.push(dmg))
      if (withBuilding) spawner.setGetBuildings(() => [{ id: 'b', defId: 'wall', x: 0, y: 0, sizeX: 1, sizeY: 1, hp: 100 }])
      const monster = spawner.spawnEntity('slime', category, [player])!
      monster.attackAnim = () => {}   // Node 沒有 requestAnimationFrame
      monster.moveTo(24, 24)
      spawner.tick(5000, new Map([['p1', player]]))
      return hits
    }
    expect(attack(false)).toEqual([expect.closeTo(mult)])
    expect(attack(true)).toEqual([Math.round(mult)])
  })
})
