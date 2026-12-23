/**
 * Situasi: one board per region plus what changed in the last days.
 */
import { formatDate, hoursBetween } from '@/shared/lib/date'
import { CATEGORIES, REASON_LABELS } from './library.data'
import type { AssetCategory, Depot, Region, EntityReference, ReadinessLibrary, ReadinessStatus } from './readiness.model'
import { actionItems, countReady, isReportStale, statusFromCount, type ReadyCount, type ScopeContext } from './readiness.selectors'

export interface RegionBoard {
  region: Region
  overall: ReadyCount
  status: ReadinessStatus
  categories: { category: AssetCategory; name: string; count: ReadyCount; status: ReadinessStatus }[]
  staleDepots: Depot[]
  actionCount: number
}

export function regionBoards(library: ReadinessLibrary, context: ScopeContext, now: string): RegionBoard[] {
  const actions = actionItems(library, context, now)

  return library.regions
    .filter((region) => context.regionIds.has(region.id))
    .map((region) => {
      const depots = library.depots.filter((depot) => depot.regionId === region.id && context.depotIds.has(depot.id))
      const depotIds = new Set(depots.map((depot) => depot.id))
      const assets = library.assets.filter((asset) => depotIds.has(asset.depotId))
      const overall = countReady(assets)

      return {
        region,
        overall,
        status: statusFromCount(overall.ready, overall.total),
        categories: CATEGORIES.map(({ category, name }) => {
          const count = countReady(assets.filter((asset) => asset.category === category))

          return { category, name, count, status: statusFromCount(count.ready, count.total) }
        }).filter((entry) => entry.count.total),
        staleDepots: depots.filter((depot) => isReportStale(depot, now)),
        actionCount: actions.filter((item) => item.regionId === region.id).length,
      }
    })
}

export interface SituationEvent {
  id: string
  at: string
  status: ReadinessStatus
  title: string
  detail: string
  target: EntityReference
}

export interface SituationDay {
  label: string
  events: SituationEvent[]
}

/** Assets that went down within the last `days`, newest first, grouped by day. Report freshness lives on the boards. */
export function recentEvents(library: ReadinessLibrary, context: ScopeContext, now: string, days = 7): SituationDay[] {
  const isRecent = (at: string) => hoursBetween(at, now) < days * 24 && Date.parse(at) <= Date.parse(now)
  const depotById = new Map(library.depots.map((depot) => [depot.id, depot]))

  const downEvents = library.assets
    .filter((asset) => context.depotIds.has(asset.depotId) && asset.status !== 'siap' && asset.notReadySince && isRecent(asset.notReadySince))
    .map((asset) => ({
      id: `down-${asset.id}`,
      at: asset.notReadySince!,
      status: 'tidak-siap' as const,
      title: `${asset.registration} (${asset.label}) tidak siap`,
      detail: `${depotById.get(asset.depotId)!.name}: ${asset.reason ? REASON_LABELS[asset.reason] : 'rusak'}.`,
      target: { kind: 'asset' as const, id: asset.id },
    }))

  return groupByDay(downEvents)
}

/** Newest first, one group per calendar day. */
export function groupByDay<T extends SituationEvent>(events: T[]): { label: string; events: T[] }[] {
  const sorted = [...events].sort((first, second) => second.at.localeCompare(first.at) || first.title.localeCompare(second.title, 'id'))
  const byDay = new Map<string, T[]>()

  for (const event of sorted) {
    const label = formatDate(event.at)
    byDay.set(label, [...(byDay.get(label) ?? []), event])
  }

  return [...byDay.entries()].map(([label, dayEvents]) => ({ label, events: dayEvents }))
}

export const RECORD_WINDOWS = [30, 90, 180] as const

export type RecordKind = 'tidak-siap' | 'perawatan' | 'laporan'

export const RECORD_KIND_LABELS: Record<RecordKind, string> = {
  'tidak-siap': 'Menjadi tidak siap',
  perawatan: 'Perawatan selesai',
  laporan: 'Laporan masuk',
}

export interface RecordEvent extends SituationEvent {
  kind: RecordKind
  category: AssetCategory | null
}

/**
 * Rekaman: everything the library can date within the window, newest first:
 * assets that went down, periodic maintenance finished, and the latest daily report of each depot.
 */
export function readinessRecord(library: ReadinessLibrary, context: ScopeContext, now: string, days: number): RecordEvent[] {
  const isInWindow = (at: string) => hoursBetween(at, now) < days * 24 && Date.parse(at) <= Date.parse(now)
  const depotById = new Map(library.depots.map((depot) => [depot.id, depot]))
  const assets = library.assets.filter((asset) => context.depotIds.has(asset.depotId))

  const down = assets
    .filter((asset) => asset.status !== 'siap' && asset.notReadySince && isInWindow(asset.notReadySince))
    .map((asset): RecordEvent => ({
      id: `down-${asset.id}`,
      at: asset.notReadySince!,
      status: 'tidak-siap',
      kind: 'tidak-siap',
      category: asset.category,
      title: `${asset.registration} (${asset.label}) tidak siap`,
      detail: `${depotById.get(asset.depotId)!.name}: ${asset.reason ? REASON_LABELS[asset.reason] : 'rusak'}.`,
      target: { kind: 'asset', id: asset.id },
    }))

  const maintained = assets
    .filter((asset) => isInWindow(asset.lastMaintenanceAt))
    .map((asset): RecordEvent => ({
      id: `perawatan-${asset.id}`,
      at: asset.lastMaintenanceAt,
      status: 'siap',
      kind: 'perawatan',
      category: asset.category,
      title: `${asset.registration} (${asset.label}) selesai perawatan berkala`,
      detail: `${depotById.get(asset.depotId)!.name}. Perawatan berikutnya ${formatDate(asset.nextMaintenanceAt)}.`,
      target: { kind: 'asset', id: asset.id },
    }))

  const reports = library.depots
    .filter((depot) => context.depotIds.has(depot.id) && isInWindow(depot.lastReportAt))
    .map((depot): RecordEvent => ({
      id: `laporan-${depot.id}`,
      at: depot.lastReportAt,
      status: isReportStale(depot, now) ? 'tidak-ada-data' : 'siap',
      kind: 'laporan',
      category: null,
      title: `Laporan harian ${depot.name} masuk`,
      detail: isReportStale(depot, now) ? 'Laporan terakhir; laporan berikutnya belum masuk.' : 'Laporan terbaru depo ini.',
      target: { kind: 'depot', id: depot.id },
    }))

  return [...down, ...maintained, ...reports].sort((first, second) => second.at.localeCompare(first.at) || first.title.localeCompare(second.title, 'id'))
}

/** One sentence for the Situasi headline, shared by the page and the drawer tab. */
export function situationHeadline(actionCount: number, staleCount: number, scopeLabel: string) {
  return `${actionCount} hal perlu tindakan di ${scopeLabel}${staleCount ? `, ${staleCount} laporan depo belum masuk` : ''}.`
}
