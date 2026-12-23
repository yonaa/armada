import { describe, expect, it } from 'vitest'
import { DEMO_NOW, assetRows, categoryByDepot, filterAssetRows, generateLibrary, resolveScope } from '@/entities/readiness'

const library = generateLibrary()
const everywhere = resolveScope(library, 'all')

describe('category selectors', () => {
  it('depot breakdown adds up to the category total and lists the weakest depot first', () => {
    const rows = categoryByDepot(library, everywhere, 'bus', DEMO_NOW)
    const total = rows.reduce((sum, row) => sum + row.count.total, 0)

    expect(total).toBe(library.assets.filter((asset) => asset.category === 'bus').length)
    expect(rows.map((row) => row.count.readyPercent)).toEqual([...rows.map((row) => row.count.readyPercent)].sort((first, second) => first - second))
  })

  it('depot breakdown only covers depots in the chosen scope', () => {
    const rows = categoryByDepot(library, resolveScope(library, 'wilayah-timur'), 'alat', DEMO_NOW)

    expect(rows.every((row) => row.region.id === 'wilayah-timur')).toBe(true)
  })

  it('asset register puts the longest-down assets first and explains why', () => {
    const rows = assetRows(library, everywhere, 'alat', DEMO_NOW)
    const notReady = rows.filter((row) => row.status !== 'siap')

    expect(rows.slice(0, notReady.length).every((row) => row.status !== 'siap')).toBe(true)
    expect(notReady[0].daysDown).toBeGreaterThanOrEqual(notReady.at(-1)!.daysDown)
    expect(notReady.every((row) => /sejak \d+ hari$/.test(row.note))).toBe(true)
  })

  it('filters split the register without losing rows', () => {
    const rows = assetRows(library, everywhere, 'bus', DEMO_NOW)

    expect(filterAssetRows(rows, 'siap').length + filterAssetRows(rows, 'perlu-perhatian').length).toBe(rows.length)
    expect(filterAssetRows(rows, 'semua')).toHaveLength(42)
  })
})
