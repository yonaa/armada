/**
 * Builds the fictional readiness library from the definitions in library.data.ts.
 * Seeded, so the same seed always produces the same library (tests and screenshots stay stable).
 */
import { startOfWeek } from '@/shared/lib/date'
import {
  VEHICLE_TYPES,
  DEPOT_DEFINITIONS,
  REGIONS,
  CREW_ROLES,
  CREW_ROLES_BY_CATEGORY,
  DEMO_NOW,
  FACILITY_KINDS,
  HOURS_PER_TRIP,
  GROUND_ASSET_DEFINITIONS,
  LIBRARY_SEED,
  SERVICES_BY_VEHICLE_TYPE,
  UNIT_DEFINITIONS,
} from './library.data'
import type {
  Account,
  Asset,
  Depot,
  CancelledTrip,
  CancelReason,
  CrewCount,
  Facility,
  TripPlan,
  NotReadyReason,
  ReadinessLibrary,
  Unit,
} from './readiness.model'

const HOUR = 3_600_000

const DAY = 24 * HOUR

/** mulberry32: small deterministic PRNG returning numbers in [0, 1). */
export function createRandom(seed: number) {
  let state = seed >>> 0

  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = state
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

function isoDaysBefore(anchor: number, days: number) {
  return new Date(anchor - days * DAY).toISOString()
}

/** Moves a city centre by 2–9 km in each axis so no pin sits on the centre or a known site. */
function offsetPosition(random: () => number, latitude: number, longitude: number) {
  const offset = () => {
    const distance = 0.02 + random() * 0.06

    return Math.round((random() < 0.5 ? -distance : distance) * 1000) / 1000
  }

  return { latitude: latitude + offset(), longitude: longitude + offset() }
}

/** Weeks of flying data around DEMO_NOW: 4 finished weeks (realisasi) and this week plus 3 ahead (rencana). */
export const TRIP_WEEK_OFFSETS = [-4, -3, -2, -1, 0, 1, 2, 3]

/**
 * Trip plans per division, week and service, plus the trips that were cancelled in finished weeks.
 * Uses its own random stream so the rest of the library stays exactly as it was.
 */
function generateTrips(seed: number, units: Unit[], assets: Asset[]) {
  const random = createRandom(seed ^ 0x5eed)
  const tripPlans: TripPlan[] = []
  const cancelledTrips: CancelledTrip[] = []

  for (const unit of units) {
    const category = VEHICLE_TYPES.find((type) => type.id === unit.vehicleTypeId)!.category
    const services = SERVICES_BY_VEHICLE_TYPE[unit.vehicleTypeId]
    const vehicle = assets.filter((asset) => asset.unitId === unit.id)

    for (const weekOffset of TRIP_WEEK_OFFSETS) {
      const weekStart = startOfWeek(DEMO_NOW, weekOffset)
      const weeklyTrips = Math.round(unit.strength * (0.8 + random() * 0.5))
      const shares = services.length === 1 ? [1] : [0.65, 0.35]
      const lines = services.map((service, index) => ({ service, trips: Math.max(1, Math.round(weeklyTrips * shares[index])), hoursEach: HOURS_PER_TRIP[category] }))

      if (random() < 0.5) {
        lines.push({ service: 'uji-coba', trips: 1 + Math.floor(random() * 2), hoursEach: 1 })
      }

      for (const line of lines) {
        const plan: TripPlan = {
          id: `rencana-${unit.id}-${weekOffset + 4}-${line.service}`,
          unitId: unit.id,
          weekStart,
          service: line.service,
          trips: line.trips,
          hours: line.trips * line.hoursEach,
        }

        tripPlans.push(plan)

        if (weekOffset >= 0) {
          continue
        }

        const cancelChance = unit.readinessRate === 0 ? 1 : 0.03 + (1 - unit.readinessRate) * 0.15

        for (let trip = 1; trip <= line.trips; trip++) {
          if (random() >= cancelChance) {
            continue
          }

          const roll = random()
          const reason: CancelReason = unit.readinessRate === 0 || roll < 0.4 ? 'kerusakan' : roll < 0.7 ? 'cuaca' : roll < 0.85 ? 'izin' : 'awak'

          cancelledTrips.push({
            id: `${plan.id}-${trip}`,
            planId: plan.id,
            unitId: unit.id,
            assetId: vehicle[Math.floor(random() * vehicle.length)].id,
            at: new Date(Date.parse(weekStart) + Math.floor(random() * 5) * DAY + (7 + Math.floor(random() * 8)) * HOUR).toISOString(),
            reason,
            isAborted: reason !== 'izin' && random() < 0.25,
          })
        }
      }
    }
  }

  return { tripPlans, cancelledTrips }
}

export function generateLibrary(seed = LIBRARY_SEED): ReadinessLibrary {
  const random = createRandom(seed)
  const anchor = Date.parse(DEMO_NOW)

  const pickReason = (): NotReadyReason => {
    const roll = random()

    if (roll < 0.5) {
      return 'perawatan'
    }

    return roll < 0.8 ? 'suku-cadang' : 'kerusakan'
  }

  const maintenanceDates = () => {
    const lastDaysAgo = 5 + Math.floor(random() * 150)

    return {
      lastMaintenanceAt: isoDaysBefore(anchor, lastDaysAgo),
      nextMaintenanceAt: isoDaysBefore(anchor, lastDaysAgo - 180),
    }
  }

  const depots: Depot[] = DEPOT_DEFINITIONS.map((definition) => ({
    id: `depot-${definition.code.toLowerCase()}`,
    code: definition.code,
    name: definition.name,
    regionId: definition.regionId,
    city: definition.city,
    depotClass: definition.depotClass,
    ...offsetPosition(random, definition.cityLatitude, definition.cityLongitude),
    lastReportAt: new Date(anchor - definition.reportHoursAgo * HOUR).toISOString(),
  }))

  const depotByCode = new Map(depots.map((depot) => [depot.code, depot]))

  const units: Unit[] = UNIT_DEFINITIONS.map((definition) => ({
    id: `divisi-${definition.number}`,
    name: `Divisi ${definition.number}`,
    depotId: depotByCode.get(definition.depotCode)!.id,
    vehicleTypeId: definition.vehicleTypeId,
    strength: definition.strength,
    readinessRate: definition.readinessRate,
  }))

  const assets: Asset[] = []

  for (const unit of units) {
    const vehicleType = VEHICLE_TYPES.find((type) => type.id === unit.vehicleTypeId)!
    const homeDepot = depots.find((depot) => depot.id === unit.depotId)!
    const sameRegionDepots = depots.filter((depot) => depot.regionId === homeDepot.regionId && depot.id !== homeDepot.id)

    for (let index = 1; index <= unit.strength; index++) {
      const isReady = random() < unit.readinessRate
      const isAway = random() < 0.18
      const positionDepot = isAway ? sameRegionDepots[Math.floor(random() * sameRegionDepots.length)] : homeDepot

      assets.push({
        id: `${unit.id}-${index}`,
        registration: `${vehicleType.designation}-${unit.name.slice(-3)}${String(index).padStart(2, '0')}`,
        category: vehicleType.category,
        subCategory: vehicleType.label,
        label: vehicleType.label,
        unitId: unit.id,
        depotId: homeDepot.id,
        positionDepotId: positionDepot.id,
        status: isReady ? 'siap' : 'tidak-siap',
        reason: isReady ? null : pickReason(),
        notReadySince: isReady ? null : isoDaysBefore(anchor, 1 + Math.floor(random() * 40)),
        ...maintenanceDates(),
      })
    }
  }

  for (const definition of GROUND_ASSET_DEFINITIONS) {
    const depot = depotByCode.get(definition.depotCode)!

    for (let index = 1; index <= definition.count; index++) {
      const isReady = random() < definition.readinessRate

      assets.push({
        id: `${definition.prefix.toLowerCase()}-${depot.code.toLowerCase()}-${index}`,
        registration: `${definition.prefix}-${depot.code}${String(index).padStart(2, '0')}`,
        category: definition.category,
        subCategory: definition.subCategory,
        label: definition.subCategory,
        unitId: null,
        depotId: depot.id,
        positionDepotId: depot.id,
        status: isReady ? 'siap' : 'tidak-siap',
        reason: isReady ? null : pickReason(),
        notReadySince: isReady ? null : isoDaysBefore(anchor, 1 + Math.floor(random() * 30)),
        ...maintenanceDates(),
      })
    }
  }

  const crew: CrewCount[] = units.flatMap((unit) => {
    const category = VEHICLE_TYPES.find((type) => type.id === unit.vehicleTypeId)!.category
    const applicable = CREW_ROLES_BY_CATEGORY[category]

    return CREW_ROLES.map(({ role: crewRole }) => ({
      unitId: unit.id,
      role: crewRole,
      ready: applicable.includes(crewRole) ? Math.max(1, Math.round(unit.strength * (0.45 + random() * 0.65))) : null,
    }))
  })

  const facilities: Facility[] = depots.flatMap((depot) =>
    FACILITY_KINDS.map(({ kind, label }) => {
      const roll = random()
      const status = roll < 0.08 ? 'tidak-siap' : roll < 0.2 ? 'terbatas' : 'siap'
      const notes = { siap: `${label} berfungsi normal`, terbatas: `${label} berfungsi sebagian`, 'tidak-siap': `${label} tidak berfungsi` }

      return { id: `${depot.id}-${kind}`, depotId: depot.id, kind, status, note: notes[status] }
    }),
  )

  const loginAt = (maxHours: number) => new Date(anchor - Math.floor(1 + random() * maxHours) * HOUR).toISOString()

  const accounts: Account[] = [
    { id: 'akun-admin-1', username: 'admin.pusat', role: 'admin', scopeId: 'all', lastLoginAt: loginAt(6), isActive: true },
    { id: 'akun-admin-2', username: 'admin.cadangan', role: 'admin', scopeId: 'all', lastLoginAt: loginAt(400), isActive: true },
    { id: 'akun-pimpinan-pusat', username: 'pimpinan.pusat', role: 'pimpinan', scopeId: 'all', lastLoginAt: loginAt(24), isActive: true },
    ...REGIONS.map((region): Account => ({
      id: `akun-pimpinan-${region.id}`,
      username: `pimpinan.${region.id}`,
      role: 'pimpinan',
      scopeId: region.id,
      lastLoginAt: loginAt(72),
      isActive: true,
    })),
    ...depots.map((depot): Account => ({
      id: `akun-operator-${depot.code.toLowerCase()}`,
      username: `operator.${depot.code.toLowerCase()}`,
      role: 'operator',
      scopeId: depot.id,
      lastLoginAt: new Date(Date.parse(depot.lastReportAt) - HOUR / 2).toISOString(),
      isActive: depot.code !== 'SRG',
    })),
  ]

  const { tripPlans, cancelledTrips } = generateTrips(seed, units, assets)

  return {
    generatedAt: DEMO_NOW,
    regions: REGIONS,
    depots,
    vehicleTypes: VEHICLE_TYPES,
    units,
    assets,
    crew,
    facilities,
    accounts,
    tripPlans,
    cancelledTrips,
  }
}
