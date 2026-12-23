import { describe, expect, it } from 'vitest'
import {
  DEPOT_DEFINITIONS,
  DEMO_NOW,
  actionItems,
  vehicleGroups,
  vehicleHeadline,
  categorySummaries,
  generateLibrary,
  resolveScope,
  scopedAssets,
  statusFromCount,
} from '@/entities/readiness'

const library = generateLibrary()

describe('readiness library', () => {
  it('is deterministic for the same seed', () => {
    expect(generateLibrary()).toEqual(library)
  })

  it('links every asset to an existing depot and unit', () => {
    const depotIds = new Set(library.depots.map((depot) => depot.id))
    const unitIds = new Set(library.units.map((unit) => unit.id))

    for (const asset of library.assets) {
      expect(depotIds.has(asset.depotId)).toBe(true)
      expect(asset.unitId === null || unitIds.has(asset.unitId)).toBe(true)
    }
  })

  it('moves every map position at least 2 km off its city centre', () => {
    for (const depot of library.depots) {
      const definition = DEPOT_DEFINITIONS.find((candidate) => candidate.code === depot.code)!

      expect(Math.abs(depot.latitude - definition.cityLatitude)).toBeGreaterThanOrEqual(0.019)
      expect(Math.abs(depot.longitude - definition.cityLongitude)).toBeGreaterThanOrEqual(0.019)
    }
  })
})

describe('computed totals', () => {
  const scopes = ['all', ...library.regions.map((region) => region.id), ...library.depots.map((depot) => depot.id)]

  it.each(scopes)('KPI, strength rows and asset list agree in scope %s', (scope) => {
    const context = resolveScope(library, scope)
    const assets = scopedAssets(library, context)

    for (const category of categorySummaries(library, context)) {
      const inCategory = assets.filter((asset) => asset.category === category.category)

      expect(category.count.total).toBe(inCategory.length)
      expect(category.rows.reduce((sum, row) => sum + row.count.total, 0)).toBe(category.count.total)
      expect(category.count.ready + category.count.notReady).toBe(category.count.total)
    }
  })

  it.each(scopes)('vehicle table subtotals add up to the vehicle KPIs in scope %s', (scope) => {
    const context = resolveScope(library, scope)
    const groups = vehicleGroups(library, context, DEMO_NOW)
    const vehicles = categorySummaries(library, context).filter((category) => category.category !== 'alat')

    for (const group of groups) {
      expect(group.count.total).toBe(group.rows.reduce((sum, row) => sum + row.count.total, 0))
    }

    expect(groups.reduce((sum, group) => sum + group.count.total, 0)).toBe(vehicles.reduce((sum, category) => sum + category.count.total, 0))
  })

  it('region scopes add up to the all-regions totals', () => {
    const all = categorySummaries(library, resolveScope(library, 'all'))

    all.forEach((category, index) => {
      const sum = library.regions
        .map((region) => categorySummaries(library, resolveScope(library, region.id))[index].count.total)
        .reduce((total, value) => total + value, 0)

      expect(sum).toBe(category.count.total)
    })
  })
})

describe('status words', () => {
  it('maps ready share to a status', () => {
    expect(statusFromCount(0, 0)).toBe('tidak-ada-data')
    expect(statusFromCount(0, 4)).toBe('tidak-siap')
    expect(statusFromCount(1, 4)).toBe('terbatas')
    expect(statusFromCount(2, 4)).toBe('siap')
  })

})

describe('perlu tindakan', () => {
  it('ranks broken items first and links each to an entity', () => {
    const items = actionItems(library, resolveScope(library, 'all'), DEMO_NOW)

    expect(items.length).toBeGreaterThan(0)
    expect(items[0].status).toBe('tidak-siap')
    expect(items.map((item) => item.rank)).toEqual([...items.map((item) => item.rank)].sort((first, second) => first - second))
    expect(items.some((item) => item.status === 'tidak-ada-data')).toBe(true)
  })
})

describe('headline', () => {
  it('writes a plain sentence with ready, total and percent', () => {
    const context = resolveScope(library, 'wilayah-timur')
    const headline = vehicleHeadline(vehicleGroups(library, context, DEMO_NOW), context.label)

    expect(headline.sentence).toMatch(/^\d+ dari \d+ kendaraan di Wilayah Timur siap berangkat \(\d+%\)\.$/)
    expect(headline.detail).toMatch(/^Terendah: Divisi \d+/)
  })
})
