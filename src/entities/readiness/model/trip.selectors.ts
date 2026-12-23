/**
 * Planned and completed trips per division, from the trip plans in the library.
 */
import { formatShortDate, formatNumber, startOfWeek } from '@/shared/lib/date'
import { percent } from '@/shared/lib/utils'
import { CANCEL_REASONS, SERVICE_TYPES, TRIPS_PER_VEHICLE_PER_WEEK, TRIPS_PER_CREW_PER_WEEK } from './library.data'
import { crewRows } from './crew.selectors'
import type { Asset, Depot, CancelReason, CancelledTrip, TripPlan, ServiceType, ReadinessLibrary, Unit } from './readiness.model'
import type { ScopeContext } from './readiness.selectors'

const DAY = 86_400_000

/** A division is on plan when it flew at least this share of its planned trips. */
export const ACHIEVEMENT_TARGET_PERCENT = 90

export interface TripWeek {
  weekStart: string
  label: string
}

function tripWeek(weekStart: string): TripWeek {
  return { weekStart, label: `${formatShortDate(weekStart)} – ${formatShortDate(new Date(Date.parse(weekStart) + 6 * DAY).toISOString())}` }
}

/** This week and the next three. */
export function planWeeks(now: string): TripWeek[] {
  return [0, 1, 2, 3].map((offset) => tripWeek(startOfWeek(now, offset)))
}

/** The last four finished weeks, oldest first. */
export function completedWeeks(now: string): TripWeek[] {
  return [-4, -3, -2, -1].map((offset) => tripWeek(startOfWeek(now, offset)))
}

export function formatHours(hours: number) {
  return `${formatNumber(Math.round(hours * 10) / 10)} jam`
}

function scopedUnits(library: ReadinessLibrary, context: ScopeContext) {
  return library.units.filter((unit) => context.depotIds.has(unit.depotId))
}

function plansIn(library: ReadinessLibrary, units: Unit[], weeks: TripWeek[]) {
  const unitIds = new Set(units.map((unit) => unit.id))
  const weekStarts = new Set(weeks.map((week) => week.weekStart))

  return library.tripPlans.filter((plan) => unitIds.has(plan.unitId) && weekStarts.has(plan.weekStart))
}

const serviceLabel = (service: ServiceType) => SERVICE_TYPES.find((entry) => entry.service === service)!.label

export interface ServiceTotal {
  service: ServiceType
  label: string
  trips: number
  hours: number
}

function serviceTotals(plans: TripPlan[]): ServiceTotal[] {
  return SERVICE_TYPES.map(({ service, label }) => {
    const ofService = plans.filter((plan) => plan.service === service)

    return { service, label, trips: ofService.reduce((sum, plan) => sum + plan.trips, 0), hours: ofService.reduce((sum, plan) => sum + plan.hours, 0) }
  })
    .filter((total) => total.trips)
    .sort((first, second) => second.trips - first.trips)
}

export type PlanCheck = 'cukup' | 'kurang-kendaraan' | 'kurang-awak' | 'kurang-keduanya'

export const PLAN_CHECK_LABELS: Record<PlanCheck, string> = {
  cukup: 'Cukup',
  'kurang-kendaraan': 'Kurang kendaraan',
  'kurang-awak': 'Kurang awak',
  'kurang-keduanya': 'Kurang kendaraan dan awak',
}

export interface TripPlanRow {
  unit: Unit
  depot: Depot
  typeLabel: string
  services: ServiceTotal[]
  trips: number
  hours: number
  weekly: { weekStart: string; trips: number }[]
  vehicleNeeded: number
  vehicleReady: number
  crewNeeded: number
  crewReady: number
  check: PlanCheck
}

/**
 * Plan per division over the given weeks. Needed = busiest week ÷ trips one vehicle (or one crew) can fly a week;
 * crews ready = complete crews, i.e. the scarcest applicable crew role from the Personel data.
 */
export function tripPlanRows(library: ReadinessLibrary, context: ScopeContext, weeks: TripWeek[]): TripPlanRow[] {
  const crews = crewRows(library, context)

  return scopedUnits(library, context)
    .map((unit) => {
      const plans = plansIn(library, [unit], weeks)
      const weekly = weeks.map((week) => ({
        weekStart: week.weekStart,
        trips: plans.filter((plan) => plan.weekStart === week.weekStart).reduce((sum, plan) => sum + plan.trips, 0),
      }))
      const crewRow = crews.find((row) => row.unit.id === unit.id)!
      const crewReady = Math.min(...crewRow.cells.filter((cell) => cell.ready !== null).map((cell) => cell.ready!))
      const busiestWeek = Math.max(0, ...weekly.map((week) => week.trips))
      const vehicleNeeded = Math.ceil(busiestWeek / TRIPS_PER_VEHICLE_PER_WEEK)
      const crewNeeded = Math.ceil(busiestWeek / TRIPS_PER_CREW_PER_WEEK)
      const vehicleReady = crewRow.vehicleReady
      const isShortOfVehicle = vehicleReady < vehicleNeeded
      const isShortOfCrew = crewReady < crewNeeded

      return {
        unit,
        depot: crewRow.depot,
        typeLabel: crewRow.typeLabel,
        services: serviceTotals(plans),
        trips: plans.reduce((sum, plan) => sum + plan.trips, 0),
        hours: plans.reduce((sum, plan) => sum + plan.hours, 0),
        weekly,
        vehicleNeeded,
        vehicleReady,
        crewNeeded,
        crewReady,
        check: (isShortOfVehicle && isShortOfCrew ? 'kurang-keduanya' : isShortOfVehicle ? 'kurang-kendaraan' : isShortOfCrew ? 'kurang-awak' : 'cukup') as PlanCheck,
      }
    })
    .sort((first, second) => Number(second.check !== 'cukup') - Number(first.check !== 'cukup') || first.unit.name.localeCompare(second.unit.name))
}

export function planWeekTotals(library: ReadinessLibrary, context: ScopeContext, weeks: TripWeek[]) {
  const units = scopedUnits(library, context)

  return weeks.map((week) => {
    const plans = plansIn(library, units, [week])

    return { ...week, trips: plans.reduce((sum, plan) => sum + plan.trips, 0), hours: plans.reduce((sum, plan) => sum + plan.hours, 0) }
  })
}

export function planServiceTotals(library: ReadinessLibrary, context: ScopeContext, weeks: TripWeek[]) {
  return serviceTotals(plansIn(library, scopedUnits(library, context), weeks))
}

export function tripPlanHeadline(rows: TripPlanRow[], scopeLabel: string) {
  const short = rows.filter((row) => row.check !== 'cukup')

  return {
    sentence: `${formatNumber(rows.reduce((sum, row) => sum + row.trips, 0))} perjalanan, ${formatHours(rows.reduce((sum, row) => sum + row.hours, 0))} di jalan direncanakan di ${scopeLabel}.`,
    detail: short.length
      ? `${short.length} dari ${rows.length} divisi butuh lebih banyak kendaraan atau awak siap dari yang ada: ${short.map((row) => row.unit.name).join(', ')}.`
      : 'Semua divisi punya kendaraan dan awak siap yang cukup untuk rencananya.',
  }
}

export type ActivityStatus = 'sesuai' | 'di-bawah' | 'dibatalkan'

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  sesuai: 'Sesuai rencana',
  'di-bawah': 'Di bawah rencana',
  dibatalkan: 'Dibatalkan',
}

export interface TripActivityRow {
  unit: Unit
  depot: Depot
  typeLabel: string
  plannedTrips: number
  completedTrips: number
  plannedHours: number
  completedHours: number
  cancelled: number
  aborted: number
  achievementPercent: number
  status: ActivityStatus
}

/** Completed = planned minus cancelled and aborted trips; completed hours follow each plan line's hours per trip. */
export function tripActivityRows(library: ReadinessLibrary, context: ScopeContext, weeks: TripWeek[]): TripActivityRow[] {
  return scopedUnits(library, context)
    .map((unit) => {
      const plans = plansIn(library, [unit], weeks)
      const planIds = new Set(plans.map((plan) => plan.id))
      const missed = library.cancelledTrips.filter((trip) => planIds.has(trip.planId))
      const plannedTrips = plans.reduce((sum, plan) => sum + plan.trips, 0)
      const completedHours = plans.reduce((sum, plan) => {
        const missedCount = missed.filter((trip) => trip.planId === plan.id).length

        return sum + (plan.hours / plan.trips) * (plan.trips - missedCount)
      }, 0)
      const completedTrips = plannedTrips - missed.length
      const achievementPercent = percent(completedTrips, plannedTrips)

      return {
        unit,
        depot: library.depots.find((depot) => depot.id === unit.depotId)!,
        typeLabel: library.vehicleTypes.find((type) => type.id === unit.vehicleTypeId)!.label,
        plannedTrips,
        completedTrips,
        plannedHours: plans.reduce((sum, plan) => sum + plan.hours, 0),
        completedHours,
        cancelled: missed.filter((trip) => !trip.isAborted).length,
        aborted: missed.filter((trip) => trip.isAborted).length,
        achievementPercent,
        status: (completedTrips === 0 ? 'dibatalkan' : achievementPercent >= ACHIEVEMENT_TARGET_PERCENT ? 'sesuai' : 'di-bawah') as ActivityStatus,
      }
    })
    .sort((first, second) => first.achievementPercent - second.achievementPercent || first.unit.name.localeCompare(second.unit.name))
}

export function activityWeekTotals(library: ReadinessLibrary, context: ScopeContext, weeks: TripWeek[]) {
  return weeks.map((week) => {
    const rows = tripActivityRows(library, context, [week])

    return { ...week, planned: rows.reduce((sum, row) => sum + row.plannedTrips, 0), completed: rows.reduce((sum, row) => sum + row.completedTrips, 0) }
  })
}

export interface CancelledTripRow {
  trip: CancelledTrip
  unit: Unit
  asset: Asset
  serviceLabel: string
  reasonLabel: string
}

/** Newest first. */
export function cancelledTripRows(library: ReadinessLibrary, context: ScopeContext, weeks: TripWeek[]): CancelledTripRow[] {
  const planById = new Map(plansIn(library, scopedUnits(library, context), weeks).map((plan) => [plan.id, plan]))

  return library.cancelledTrips
    .filter((trip) => planById.has(trip.planId))
    .map((trip) => ({
      trip,
      unit: library.units.find((unit) => unit.id === trip.unitId)!,
      asset: library.assets.find((asset) => asset.id === trip.assetId)!,
      serviceLabel: serviceLabel(planById.get(trip.planId)!.service),
      reasonLabel: CANCEL_REASONS.find((entry) => entry.reason === trip.reason)!.label,
    }))
    .sort((first, second) => second.trip.at.localeCompare(first.trip.at) || first.trip.id.localeCompare(second.trip.id))
}

export function cancelReasonCounts(rows: CancelledTripRow[]): Record<CancelReason, number> {
  return Object.fromEntries(CANCEL_REASONS.map(({ reason }) => [reason, rows.filter((row) => row.trip.reason === reason).length])) as Record<CancelReason, number>
}

export function tripActivityHeadline(rows: TripActivityRow[], cancelled: CancelledTripRow[], scopeLabel: string) {
  const planned = rows.reduce((sum, row) => sum + row.plannedTrips, 0)
  const completed = rows.reduce((sum, row) => sum + row.completedTrips, 0)
  const counts = cancelReasonCounts(cancelled)
  const topReason = CANCEL_REASONS.filter(({ reason }) => counts[reason]).sort((first, second) => counts[second.reason] - counts[first.reason])[0]

  return {
    sentence: `${formatNumber(completed)} dari ${formatNumber(planned)} perjalanan terencana di ${scopeLabel} terlaksana (${percent(completed, planned)}%).`,
    detail: cancelled.length
      ? `${cancelled.length} perjalanan batal atau berhenti di jalan, terbanyak karena ${topReason.label.toLowerCase()} (${counts[topReason.reason]}).`
      : 'Tidak ada perjalanan yang batal.',
  }
}
