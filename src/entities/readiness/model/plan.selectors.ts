/**
 * Rencana kerja: upcoming scheduled maintenance and the repair queue, both derived from asset dates.
 */
import { daysBetween, formatShortDate } from '@/shared/lib/date'
import { CATEGORIES, REASON_LABELS } from './library.data'
import type { Asset, AssetCategory, Depot, NotReadyReason, ReadinessLibrary } from './readiness.model'
import type { ScopeContext } from './readiness.selectors'

const DAY = 86_400_000

export const PLAN_WINDOWS = [30, 60, 90] as const

export type PlanWindow = (typeof PLAN_WINDOWS)[number]

export interface MaintenanceItem {
  asset: Asset
  depot: Depot
  categoryName: string
  daysUntil: number
}

export interface MaintenanceWeek {
  index: number
  label: string
  items: MaintenanceItem[]
}

function scopedAssets(library: ReadinessLibrary, context: ScopeContext) {
  return library.assets.filter((asset) => context.depotIds.has(asset.depotId))
}

/** Maintenance due within the window, grouped into weeks counted from today. */
export function maintenanceSchedule(library: ReadinessLibrary, context: ScopeContext, now: string, windowDays: number): MaintenanceWeek[] {
  const items = scopedAssets(library, context)
    .map((asset) => ({
      asset,
      depot: library.depots.find((depot) => depot.id === asset.depotId)!,
      categoryName: CATEGORIES.find((category) => category.category === asset.category)!.name,
      daysUntil: Math.ceil((Date.parse(asset.nextMaintenanceAt) - Date.parse(now)) / DAY),
    }))
    .filter((item) => item.daysUntil <= windowDays)
    .sort((first, second) => first.daysUntil - second.daysUntil || first.asset.registration.localeCompare(second.asset.registration))

  const weeks = new Map<number, MaintenanceItem[]>()

  for (const item of items) {
    const index = Math.max(0, Math.floor(item.daysUntil / 7))
    weeks.set(index, [...(weeks.get(index) ?? []), item])
  }

  return [...weeks.entries()].map(([index, weekItems]) => {
    const start = new Date(Date.parse(now) + index * 7 * DAY).toISOString()
    const end = new Date(Date.parse(now) + (index * 7 + 6) * DAY).toISOString()

    return { index, label: `Pekan ke-${index + 1} · ${formatShortDate(start)} – ${formatShortDate(end)}`, items: weekItems }
  })
}

export interface RepairReasonGroup {
  reason: NotReadyReason
  label: string
  count: number
  longestDays: number
  byCategory: { category: AssetCategory; name: string; count: number }[]
}

/** Not-ready assets per reason, biggest group first, with the categories they sit in. */
export function repairQueue(library: ReadinessLibrary, context: ScopeContext, now: string): RepairReasonGroup[] {
  const waiting = scopedAssets(library, context).filter((asset) => asset.status !== 'siap' && asset.reason)

  return (Object.keys(REASON_LABELS) as NotReadyReason[])
    .map((reason) => {
      const assets = waiting.filter((asset) => asset.reason === reason)

      return {
        reason,
        label: REASON_LABELS[reason],
        count: assets.length,
        longestDays: Math.max(0, ...assets.map((asset) => (asset.notReadySince ? daysBetween(asset.notReadySince, now) : 0))),
        byCategory: CATEGORIES.map(({ category, name }) => ({ category, name, count: assets.filter((asset) => asset.category === category).length })).filter(
          (entry) => entry.count,
        ),
      }
    })
    .filter((group) => group.count)
    .sort((first, second) => second.count - first.count)
}

export function planHeadline(weeks: MaintenanceWeek[], queue: RepairReasonGroup[], windowDays: number, scopeLabel: string) {
  const due = weeks.reduce((sum, week) => sum + week.items.length, 0)
  const waiting = queue.reduce((sum, group) => sum + group.count, 0)

  return {
    sentence: `${due} alat di ${scopeLabel} dijadwalkan perawatan dalam ${windowDays} hari ke depan.`,
    detail: waiting
      ? `${waiting} alat lain sedang tidak siap: ${queue.map((group) => `${group.count} ${group.label}`).join(', ')}.`
      : 'Tidak ada alat yang menunggu perbaikan.',
  }
}
