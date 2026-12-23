/**
 * Every number, total, sentence and pin on screen is derived here from the library. Nothing is typed in.
 */
import { describeAge, formatDateTime, formatNumber, hoursBetween } from '@/shared/lib/date'
import { percent } from '@/shared/lib/utils'
import { CATEGORIES, CREW_ROLES, READY_FLOOR_PERCENT, REASON_LABELS, STALE_AFTER_HOURS } from './library.data'
import type {
  ActionItem,
  Asset,
  AssetCategory,
  Depot,
  Region,
  CrewRole,
  ReadinessLibrary,
  ReadinessStatus,
  Scope,
  Unit,
} from './readiness.model'

export const ALL_SCOPE = 'all'

export interface ReadyCount {
  total: number
  ready: number
  notReady: number
  readyPercent: number
}

export function countReady(assets: Pick<Asset, 'status'>[]): ReadyCount {
  const ready = assets.filter((asset) => asset.status === 'siap').length

  return { total: assets.length, ready, notReady: assets.length - ready, readyPercent: percent(ready, assets.length) }
}

/** Ready share → status word. Floor (50%) is stated in the legend so users can check it. */
export function statusFromCount(ready: number, total: number): ReadinessStatus {
  if (!total) {
    return 'tidak-ada-data'
  }

  if (ready === 0) {
    return 'tidak-siap'
  }

  return percent(ready, total) < READY_FLOOR_PERCENT ? 'terbatas' : 'siap'
}

export function isReportStale(depot: Depot, now: string) {
  return hoursBetween(depot.lastReportAt, now) > STALE_AFTER_HOURS
}

export interface ScopeContext {
  scope: Scope
  label: string
  regionIds: Set<string>
  depotIds: Set<string>
}

export function resolveScope(library: ReadinessLibrary, scope: Scope): ScopeContext {
  const depot = library.depots.find((candidate) => candidate.id === scope)

  if (depot) {
    return { scope, label: depot.name, regionIds: new Set([depot.regionId]), depotIds: new Set([depot.id]) }
  }

  const region = library.regions.find((candidate) => candidate.id === scope)

  if (region) {
    const depotIds = library.depots.filter((candidate) => candidate.regionId === region.id).map((candidate) => candidate.id)

    return { scope, label: region.name, regionIds: new Set([region.id]), depotIds: new Set(depotIds) }
  }

  return {
    scope: ALL_SCOPE,
    label: 'semua wilayah',
    regionIds: new Set(library.regions.map((candidate) => candidate.id)),
    depotIds: new Set(library.depots.map((candidate) => candidate.id)),
  }
}

export function scopedAssets(library: ReadinessLibrary, context: ScopeContext) {
  return library.assets.filter((asset) => context.depotIds.has(asset.depotId))
}

export interface VehicleRow {
  unit: Unit
  depot: Depot
  typeLabel: string
  count: ReadyCount
  status: ReadinessStatus
  positions: { depot: Depot; count: number; notReady: number }[]
  crew: Record<CrewRole, number | null>
  isStale: boolean
}

export interface VehicleGroup {
  region: Region
  rows: VehicleRow[]
  count: ReadyCount
  crew: Record<CrewRole, number>
}

function sumCrew(rows: VehicleRow[]) {
  return Object.fromEntries(
    CREW_ROLES.map(({ role }) => [role, rows.reduce((total, row) => total + (row.crew[role] ?? 0), 0)]),
  ) as Record<CrewRole, number>
}

/** All vehicles, or only the divisions of one category. */
export function vehicleGroups(library: ReadinessLibrary, context: ScopeContext, now: string, category?: AssetCategory): VehicleGroup[] {
  const depotById = new Map(library.depots.map((depot) => [depot.id, depot]))

  return library.regions
    .filter((region) => context.regionIds.has(region.id))
    .map((region) => {
      const rows = library.units
        .filter((unit) => !category || library.vehicleTypes.find((type) => type.id === unit.vehicleTypeId)!.category === category)
        .filter((unit) => context.depotIds.has(unit.depotId) && depotById.get(unit.depotId)!.regionId === region.id)
        .map((unit): VehicleRow => {
          const depot = depotById.get(unit.depotId)!
          const assets = library.assets.filter((asset) => asset.unitId === unit.id)
          const count = countReady(assets)
          const positionIds = [...new Set(assets.map((asset) => asset.positionDepotId))]

          const positions = positionIds.map((positionId) => {
            const here = assets.filter((asset) => asset.positionDepotId === positionId)

            return { depot: depotById.get(positionId)!, count: here.length, notReady: countReady(here).notReady }
          })

          const crew = Object.fromEntries(
            CREW_ROLES.map(({ role }) => [role, library.crew.find((entry) => entry.unitId === unit.id && entry.role === role)?.ready ?? null]),
          ) as Record<CrewRole, number | null>

          return {
            unit,
            depot,
            typeLabel: library.vehicleTypes.find((type) => type.id === unit.vehicleTypeId)!.label,
            count,
            status: statusFromCount(count.ready, count.total),
            positions,
            crew,
            isStale: isReportStale(depot, now),
          }
        })

      const ready = rows.reduce((total, row) => total + row.count.ready, 0)
      const total = rows.reduce((sum, row) => sum + row.count.total, 0)

      return {
        region,
        rows,
        count: { total, ready, notReady: total - ready, readyPercent: percent(ready, total) },
        crew: sumCrew(rows),
      }
    })
    .filter((group) => group.rows.length)
}

export interface StrengthRow {
  label: string
  count: ReadyCount
  status: ReadinessStatus
}

export interface CategorySummary {
  category: AssetCategory
  number: string
  name: string
  icon: string
  noun: string
  readyVerb: string
  count: ReadyCount
  rows: StrengthRow[]
  sentence: string
}

/** KPI cards and strength tables I–V come from the same asset list, so they always agree. */
export function categorySummaries(library: ReadinessLibrary, context: ScopeContext): CategorySummary[] {
  const assets = scopedAssets(library, context)

  return CATEGORIES.map((definition) => {
    const inCategory = assets.filter((asset) => asset.category === definition.category)
    const labels = [...new Set(library.assets.filter((asset) => asset.category === definition.category).map((asset) => asset.subCategory))]

    const rows = labels
      .map((label) => {
        const count = countReady(inCategory.filter((asset) => asset.subCategory === label))

        return { label, count, status: statusFromCount(count.ready, count.total) }
      })
      .filter((row) => row.count.total)

    const count = countReady(inCategory)

    return {
      ...definition,
      count,
      rows,
      sentence: count.total
        ? `${formatNumber(count.ready)} dari ${formatNumber(count.total)} ${definition.noun} ${definition.readyVerb} (${count.readyPercent}%).`
        : `Tidak ada ${definition.noun} di ${context.label}.`,
    }
  })
}

function reasonSummary(assets: Asset[]) {
  const counts = new Map<string, number>()

  for (const asset of assets) {
    if (asset.reason) {
      counts.set(asset.reason, (counts.get(asset.reason) ?? 0) + 1)
    }
  }

  return [...counts.entries()]
    .sort((first, second) => second[1] - first[1])
    .map(([reason, count]) => `${count} ${REASON_LABELS[reason]}`)
    .join(', ')
}

export function unitReasonSummary(library: ReadinessLibrary, unitId: string) {
  return reasonSummary(library.assets.filter((asset) => asset.unitId === unitId && asset.status !== 'siap'))
}

/** Ranked "Perlu tindakan" list: broken first, then missing reports, then shortfalls. */
export function actionItems(library: ReadinessLibrary, context: ScopeContext, now: string): ActionItem[] {
  const items: ActionItem[] = []
  const depotById = new Map(library.depots.map((depot) => [depot.id, depot]))

  for (const depot of library.depots.filter((candidate) => context.depotIds.has(candidate.id))) {
    if (isReportStale(depot, now)) {
      items.push({
        id: `report-${depot.id}`,
        status: 'tidak-ada-data',
        title: `Laporan ${depot.name} belum masuk`,
        detail: `Laporan terakhir ${formatDateTime(depot.lastReportAt)} (${describeAge(hoursBetween(depot.lastReportAt, now))}). Angka untuk depo ini bisa sudah berubah.`,
        target: { kind: 'depot', id: depot.id },
        depotId: depot.id,
        regionId: depot.regionId,
        rank: 1,
      })
    }

    for (const facility of library.facilities.filter((candidate) => candidate.depotId === depot.id && candidate.status === 'tidak-siap')) {
      items.push({
        id: `facility-${facility.id}`,
        status: 'tidak-siap',
        title: `${facility.note}, ${depot.name}`,
        detail: 'Fasilitas operasi depo perlu diperbaiki sebelum dipakai.',
        target: { kind: 'depot', id: depot.id },
        depotId: depot.id,
        regionId: depot.regionId,
        rank: 1,
      })
    }
  }

  for (const group of vehicleGroups(library, context, now)) {
    for (const row of group.rows) {
      if (row.status === 'siap') {
        continue
      }

      items.push({
        id: `unit-${row.unit.id}`,
        status: row.status,
        title: `${row.unit.name} (${row.typeLabel}), ${row.depot.name}`,
        detail: `${row.count.ready} dari ${row.count.total} kendaraan siap berangkat. Tidak siap: ${unitReasonSummary(library, row.unit.id)}.`,
        target: { kind: 'unit', id: row.unit.id },
        depotId: row.depot.id,
        regionId: depotById.get(row.depot.id)!.regionId,
        rank: row.status === 'tidak-siap' ? 0 : 2,
      })
    }
  }

  return items.sort((first, second) => first.rank - second.rank || first.title.localeCompare(second.title, 'id'))
}

export function vehicleHeadline(groups: VehicleGroup[], scopeLabel: string) {
  const rows = groups.flatMap((group) => group.rows)
  const ready = rows.reduce((total, row) => total + row.count.ready, 0)
  const total = rows.reduce((sum, row) => sum + row.count.total, 0)

  if (!total) {
    return { sentence: `Tidak ada divisi kendaraan di ${scopeLabel}.`, detail: '' }
  }

  const lowest = [...rows].sort((first, second) => first.count.readyPercent - second.count.readyPercent)[0]

  return {
    sentence: `${ready} dari ${total} kendaraan di ${scopeLabel} siap berangkat (${percent(ready, total)}%).`,
    detail: `Terendah: ${lowest.unit.name} (${lowest.typeLabel}), ${lowest.count.ready} dari ${lowest.count.total} siap.`,
  }
}

export interface MapPin {
  id: string
  name: string
  pinClass: string
  latitude: number
  longitude: number
  assetCount: number
  description: string
  target: { kind: 'depot' | 'unit'; id: string }
}

export type MapLayer = 'depo' | 'divisi'

export function mapPins(library: ReadinessLibrary, layer: MapLayer): MapPin[] {
  if (layer === 'divisi') {
    return library.units.map((unit, index) => {
      const depot = library.depots.find((candidate) => candidate.id === unit.depotId)!
      const count = countReady(library.assets.filter((asset) => asset.unitId === unit.id))
      const spread = ((index % 3) - 1) * 0.05

      return {
        id: unit.id,
        name: unit.name,
        pinClass: depot.depotClass,
        latitude: depot.latitude + spread,
        longitude: depot.longitude - spread,
        assetCount: count.total,
        description: `${depot.name} · ${count.ready} dari ${count.total} kendaraan siap`,
        target: { kind: 'unit', id: unit.id },
      }
    })
  }

  return library.depots.map((depot) => {
    const count = countReady(library.assets.filter((asset) => asset.depotId === depot.id))

    return {
      id: depot.id,
      name: depot.name,
      pinClass: depot.depotClass,
      latitude: depot.latitude,
      longitude: depot.longitude,
      assetCount: count.total,
      description: `Dekat ${depot.city} · ${count.ready} dari ${count.total} armada siap`,
      target: { kind: 'depot', id: depot.id },
    }
  })
}
