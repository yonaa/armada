import { describe, expect, it } from 'vitest'
import {
  DEMO_NOW,
  TRIPS_PER_VEHICLE_PER_WEEK,
  cancelReasonCounts,
  cancelledTripRows,
  crewRows,
  tripActivityHeadline,
  tripActivityRows,
  tripPlanRows,
  completedWeeks,
  generateLibrary,
  planServiceTotals,
  planWeekTotals,
  planWeeks,
  resolveScope,
} from '@/entities/readiness'
import { startOfWeek } from '@/shared/lib/date'

const library = generateLibrary()
const everywhere = resolveScope(library, 'all')
const ahead = planWeeks(DEMO_NOW)
const past = completedWeeks(DEMO_NOW)

describe('trip selectors', () => {
  it('weeks start on Monday 00.00 WIB: this week and three ahead, four finished weeks behind', () => {
    expect(startOfWeek(DEMO_NOW)).toBe('2026-12-13T17:00:00.000Z')
    expect(ahead.map((week) => week.label)[0]).toBe('14 Des 2026 – 20 Des 2026')
    expect(past.map((week) => week.label).at(-1)).toBe('7 Des 2026 – 13 Des 2026')
    expect(past).toHaveLength(4)
  })

  it('plan rows: one per division; week and service totals add up to the rows', () => {
    const rows = tripPlanRows(library, everywhere, ahead)
    const trips = rows.reduce((sum, row) => sum + row.trips, 0)

    expect(rows).toHaveLength(library.units.length)
    expect(planWeekTotals(library, everywhere, ahead).reduce((sum, week) => sum + week.trips, 0)).toBe(trips)
    expect(planServiceTotals(library, everywhere, ahead).reduce((sum, service) => sum + service.trips, 0)).toBe(trips)
  })

  it('plan check compares the busiest week with ready vehicle and complete crews from the Personel data', () => {
    const rows = tripPlanRows(library, everywhere, ahead)
    const crews = crewRows(library, everywhere)

    for (const row of rows) {
      expect(row.vehicleNeeded).toBe(Math.ceil(Math.max(...row.weekly.map((week) => week.trips)) / TRIPS_PER_VEHICLE_PER_WEEK))
      expect(row.vehicleReady).toBe(crews.find((crew) => crew.unit.id === row.unit.id)!.vehicleReady)
    }

    expect(rows.find((row) => row.unit.id === 'divisi-114')!.check).not.toBe('cukup')
    expect(rows.find((row) => row.unit.id === 'divisi-111')!.check).not.toBe('cukup')
    expect(rows.filter((row) => row.check !== 'cukup').map((row) => row.unit.id)).toEqual(rows.slice(0, rows.filter((row) => row.check !== 'cukup').length).map((row) => row.unit.id))
  })

  it('activity: completed = planned minus cancelled, lowest achievement first; a division with nothing completed is cancelled', () => {
    const rows = tripActivityRows(library, everywhere, past)
    const cancelled = cancelledTripRows(library, everywhere, past)

    expect(rows.reduce((sum, row) => sum + row.plannedTrips - row.completedTrips, 0)).toBe(cancelled.length)
    expect(rows.map((row) => row.achievementPercent)).toEqual([...rows.map((row) => row.achievementPercent)].sort((first, second) => first - second))
    expect(rows[0]).toMatchObject({ unit: { id: 'divisi-114' }, completedTrips: 0, status: 'dibatalkan' })
    expect(rows.every((row) => row.status !== 'sesuai' || row.achievementPercent >= 90)).toBe(true)
    expect(tripActivityHeadline(rows, cancelled, 'semua wilayah').sentence).toBe('498 dari 571 perjalanan terencana di semua wilayah terlaksana (87%).')
  })

  it('cancelled trips are newest first, counted per reason and limited to the scope', () => {
    const cancelled = cancelledTripRows(library, everywhere, past)
    const counts = cancelReasonCounts(cancelled)
    const east = cancelledTripRows(library, resolveScope(library, 'wilayah-timur'), past)

    expect(cancelled.map((row) => row.trip.at)).toEqual([...cancelled.map((row) => row.trip.at)].sort().reverse())
    expect(Object.values(counts).reduce((sum, count) => sum + count, 0)).toBe(cancelled.length)
    expect(east.length).toBeLessThan(cancelled.length)
    expect(east.every((row) => library.depots.find((depot) => depot.id === row.unit.depotId)!.regionId === 'wilayah-timur')).toBe(true)
  })
})
