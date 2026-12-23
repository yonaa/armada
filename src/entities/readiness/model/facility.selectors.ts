/**
 * Fasilitas operasi: runway, tower, fuel and navigation aids per depot.
 */
import { FACILITY_KINDS } from './library.data'
import type { Depot, Region, Facility, FacilityKind, ReadinessLibrary, ReadinessStatus } from './readiness.model'
import type { ScopeContext } from './readiness.selectors'
import { worstStatus } from './crew.selectors'

const SEVERITY: Record<ReadinessStatus, number> = { 'tidak-siap': 0, terbatas: 1, 'tidak-ada-data': 2, siap: 3 }

export interface FacilityDepotRow {
  depot: Depot
  region: Region
  facilities: Facility[]
  status: ReadinessStatus
}

/** Depots with a broken facility first, then limited, then normal. */
export function facilityRows(library: ReadinessLibrary, context: ScopeContext): FacilityDepotRow[] {
  return library.depots
    .filter((depot) => context.depotIds.has(depot.id))
    .map((depot) => {
      const facilities = FACILITY_KINDS.map(({ kind }) => library.facilities.find((facility) => facility.depotId === depot.id && facility.kind === kind)!)

      return {
        depot,
        region: library.regions.find((region) => region.id === depot.regionId)!,
        facilities,
        status: worstStatus(facilities.map((facility) => facility.status)),
      }
    })
    .sort((first, second) => SEVERITY[first.status] - SEVERITY[second.status] || first.depot.name.localeCompare(second.depot.name, 'id'))
}

export interface FacilityKindTotal {
  kind: FacilityKind
  label: string
  total: number
  siap: number
  terbatas: number
  tidakSiap: number
}

export function facilityKindTotals(rows: FacilityDepotRow[]): FacilityKindTotal[] {
  return FACILITY_KINDS.map(({ kind, label }) => {
    const facilities = rows.map((row) => row.facilities.find((facility) => facility.kind === kind)!)

    return {
      kind,
      label,
      total: facilities.length,
      siap: facilities.filter((facility) => facility.status === 'siap').length,
      terbatas: facilities.filter((facility) => facility.status === 'terbatas').length,
      tidakSiap: facilities.filter((facility) => facility.status === 'tidak-siap').length,
    }
  })
}

export function facilityHeadline(rows: FacilityDepotRow[], scopeLabel: string) {
  const facilities = rows.flatMap((row) => row.facilities.map((facility) => ({ facility, depot: row.depot })))
  const normal = facilities.filter(({ facility }) => facility.status === 'siap').length
  const broken = facilities.filter(({ facility }) => facility.status === 'tidak-siap')
  const limited = facilities.filter(({ facility }) => facility.status === 'terbatas').length

  if (!facilities.length) {
    return { sentence: `Tidak ada fasilitas di ${scopeLabel}.`, detail: '' }
  }

  return {
    sentence: `${normal} dari ${facilities.length} fasilitas operasi di ${scopeLabel} berfungsi normal.`,
    detail: [
      broken.length ? `Tidak berfungsi: ${broken.map(({ facility, depot }) => `${facility.note.replace(' tidak berfungsi', '').toLowerCase()} ${depot.name}`).join(', ')}.` : 'Tidak ada fasilitas yang mati.',
      limited ? `${limited} berfungsi sebagian.` : '',
    ]
      .filter(Boolean)
      .join(' '),
  }
}
