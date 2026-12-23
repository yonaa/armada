/**
 * Per-category views: depot breakdown and asset register.
 */
import { daysBetween } from '@/shared/lib/date'
import { REASON_LABELS } from './library.data'
import type { Asset, AssetCategory, Depot, Region, ReadinessLibrary, ReadinessStatus, Unit } from './readiness.model'
import { countReady, isReportStale, statusFromCount, type ReadyCount, type ScopeContext } from './readiness.selectors'

export interface DepotBreakdownRow {
  depot: Depot
  region: Region
  count: ReadyCount
  status: ReadinessStatus
  isStale: boolean
}

/** One row per depot that holds this category, weakest first. */
export function categoryByDepot(library: ReadinessLibrary, context: ScopeContext, category: AssetCategory, now: string): DepotBreakdownRow[] {
  return library.depots
    .filter((depot) => context.depotIds.has(depot.id))
    .map((depot) => {
      const count = countReady(library.assets.filter((asset) => asset.category === category && asset.depotId === depot.id))

      return {
        depot,
        region: library.regions.find((region) => region.id === depot.regionId)!,
        count,
        status: statusFromCount(count.ready, count.total),
        isStale: isReportStale(depot, now),
      }
    })
    .filter((row) => row.count.total)
    .sort((first, second) => first.count.readyPercent - second.count.readyPercent || first.depot.name.localeCompare(second.depot.name, 'id'))
}

export interface AssetRow {
  asset: Asset
  status: ReadinessStatus
  depot: Depot
  position: Depot
  unit: Unit | null
  note: string
  daysDown: number
}

export type AssetFilter = 'semua' | 'perlu-perhatian' | 'siap'

export function assetNote(asset: Asset, now: string) {
  if (asset.reason) {
    const since = asset.notReadySince ? ` sejak ${daysBetween(asset.notReadySince, now)} hari` : ''

    return `${REASON_LABELS[asset.reason]}${since}`
  }

  return ''
}

/** Register of every asset in the category; not-ready first, longest down on top. */
export function assetRows(library: ReadinessLibrary, context: ScopeContext, category: AssetCategory, now: string): AssetRow[] {
  const depotById = new Map(library.depots.map((depot) => [depot.id, depot]))

  return library.assets
    .filter((asset) => asset.category === category && context.depotIds.has(asset.depotId))
    .map((asset) => ({
      asset,
      status: asset.status,
      depot: depotById.get(asset.depotId)!,
      position: depotById.get(asset.positionDepotId)!,
      unit: library.units.find((unit) => unit.id === asset.unitId) ?? null,
      note: assetNote(asset, now),
      daysDown: asset.notReadySince ? daysBetween(asset.notReadySince, now) : -1,
    }))
    .sort((first, second) => second.daysDown - first.daysDown || first.asset.registration.localeCompare(second.asset.registration))
}

export function filterAssetRows(rows: AssetRow[], filter: AssetFilter) {
  if (filter === 'siap') {
    return rows.filter((row) => row.status === 'siap')
  }

  return filter === 'perlu-perhatian' ? rows.filter((row) => row.status !== 'siap') : rows
}
