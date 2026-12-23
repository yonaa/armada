/**
 * Personel: crew ready per division and role, against the vehicle that are ready to fly.
 */
import { CREW_ROLES } from './library.data'
import type { Depot, CrewRole, ReadinessLibrary, ReadinessStatus, Unit } from './readiness.model'
import type { ScopeContext } from './readiness.selectors'

/** Status words for crew, shown in the legend instead of the asset meanings. */
export const CREW_STATUS_MEANINGS = {
  siap: 'Awak siap sama dengan atau lebih dari kendaraan siap berangkat',
  terbatas: 'Awak siap setengah atau lebih dari kendaraan siap, tetapi kurang',
  'tidak-siap': 'Awak siap kurang dari setengah kendaraan siap',
  'tidak-ada-data': 'Jabatan tidak berlaku untuk jenis kendaraan ini',
}

/** Demo rule: one ready crew member per role for every ready vehicle. Stated on screen so users can check it. */
export const CREW_RULE = 'Awak cukup bila jumlah awak siap per jabatan sama dengan atau lebih dari jumlah kendaraan siap berangkat.'

const SEVERITY: Record<ReadinessStatus, number> = { siap: 0, 'tidak-ada-data': 1, terbatas: 2, 'tidak-siap': 3 }

export function worstStatus(statuses: ReadinessStatus[]): ReadinessStatus {
  return statuses.reduce<ReadinessStatus>((worst, status) => (SEVERITY[status] > SEVERITY[worst] ? status : worst), 'siap')
}

export function crewStatus(ready: number, needed: number): ReadinessStatus {
  if (ready >= needed) {
    return 'siap'
  }

  return ready * 2 >= needed ? 'terbatas' : 'tidak-siap'
}

export interface CrewCell {
  role: CrewRole
  label: string
  glossaryCode: string
  ready: number | null
  needed: number
  status: ReadinessStatus
}

export interface CrewUnitRow {
  unit: Unit
  depot: Depot
  typeLabel: string
  vehicleReady: number
  cells: CrewCell[]
  status: ReadinessStatus
  shortfalls: CrewCell[]
}

export function crewRows(library: ReadinessLibrary, context: ScopeContext): CrewUnitRow[] {
  return library.units
    .filter((unit) => context.depotIds.has(unit.depotId))
    .map((unit) => {
      const vehicleReady = library.assets.filter((asset) => asset.unitId === unit.id && asset.status === 'siap').length

      const cells = CREW_ROLES.map(({ role, label, glossaryCode }) => {
        const ready = library.crew.find((entry) => entry.unitId === unit.id && entry.role === role)?.ready ?? null

        return { role, label, glossaryCode, ready, needed: vehicleReady, status: ready === null ? 'tidak-ada-data' : crewStatus(ready, vehicleReady) } as CrewCell
      })

      const applicable = cells.filter((cell) => cell.ready !== null)

      return {
        unit,
        depot: library.depots.find((depot) => depot.id === unit.depotId)!,
        typeLabel: library.vehicleTypes.find((type) => type.id === unit.vehicleTypeId)!.label,
        vehicleReady,
        cells,
        status: worstStatus(applicable.map((cell) => cell.status)),
        shortfalls: applicable.filter((cell) => cell.status !== 'siap'),
      }
    })
}

export interface CrewRoleTotal {
  role: CrewRole
  label: string
  glossaryCode: string
  ready: number
  needed: number
  unitsShort: number
  unitsApplicable: number
}

/** Per role, summed over the divisions where the role applies. */
export function crewRoleTotals(rows: CrewUnitRow[]): CrewRoleTotal[] {
  return CREW_ROLES.map(({ role, label, glossaryCode }) => {
    const cells = rows.map((row) => row.cells.find((cell) => cell.role === role)!).filter((cell) => cell.ready !== null)

    return {
      role,
      label,
      glossaryCode,
      ready: cells.reduce((sum, cell) => sum + cell.ready!, 0),
      needed: cells.reduce((sum, cell) => sum + cell.needed, 0),
      unitsShort: cells.filter((cell) => cell.status !== 'siap').length,
      unitsApplicable: cells.length,
    }
  })
}

export function crewHeadline(rows: CrewUnitRow[], scopeLabel: string) {
  if (!rows.length) {
    return { sentence: `Tidak ada divisi di ${scopeLabel}.`, detail: '' }
  }

  const covered = rows.filter((row) => row.status === 'siap').length
  const gaps = rows.flatMap((row) => row.shortfalls.map((cell) => ({ row, cell, gap: cell.needed - cell.ready! })))
  const largest = gaps.sort((first, second) => second.gap - first.gap)[0]

  return {
    sentence: `${covered} dari ${rows.length} divisi di ${scopeLabel} punya awak cukup untuk semua kendaraan yang siap berangkat.`,
    detail: largest
      ? `Kekurangan terbesar: ${largest.cell.label.toLowerCase()} di ${largest.row.unit.name}, ${largest.cell.ready} siap untuk ${largest.cell.needed} kendaraan.`
      : 'Tidak ada kekurangan awak.',
  }
}
