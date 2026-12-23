import { describe, expect, it } from 'vitest'
import { crewHeadline, crewRoleTotals, crewRows, crewStatus, generateLibrary, resolveScope, worstStatus } from '@/entities/readiness'

const library = generateLibrary()
const rows = crewRows(library, resolveScope(library, 'all'))

describe('crew selectors', () => {
  it('crew status follows the stated rule', () => {
    expect(crewStatus(5, 5)).toBe('siap')
    expect(crewStatus(3, 5)).toBe('terbatas')
    expect(crewStatus(2, 5)).toBe('tidak-siap')
    expect(crewStatus(1, 0)).toBe('siap')
  })

  it('worst status wins', () => {
    expect(worstStatus(['siap', 'terbatas', 'siap'])).toBe('terbatas')
    expect(worstStatus(['terbatas', 'tidak-siap'])).toBe('tidak-siap')
    expect(worstStatus([])).toBe('siap')
  })

  it('needed crew equals the ready vehicle of each division; inapplicable roles stay empty', () => {
    const busRow = rows.find((row) => row.unit.id === 'divisi-101')!
    const ready = library.assets.filter((asset) => asset.unitId === 'divisi-101' && asset.status === 'siap').length

    expect(busRow.vehicleReady).toBe(ready)
    expect(busRow.cells.filter((cell) => cell.ready !== null).map((cell) => cell.role)).toEqual(['pengemudi', 'pendamping', 'layanan'])
    expect(busRow.cells.every((cell) => cell.needed === ready)).toBe(true)
  })

  it('role totals count only divisions where the role applies', () => {
    const engineer = crewRoleTotals(rows).find((total) => total.role === 'juru-mesin')!

    expect(engineer.unitsApplicable).toBe(rows.filter((row) => row.cells.find((cell) => cell.role === 'juru-mesin')!.ready !== null).length)
    expect(engineer.unitsShort).toBeLessThanOrEqual(engineer.unitsApplicable)
  })

  it('headline counts covered divisions and names the largest gap', () => {
    const headline = crewHeadline(rows, 'semua wilayah')
    const covered = rows.filter((row) => row.status === 'siap').length

    expect(headline.sentence).toBe(`${covered} dari 14 divisi di semua wilayah punya awak cukup untuk semua kendaraan yang siap berangkat.`)
    expect(headline.detail).toMatch(/^Kekurangan terbesar: .+ di Divisi \d+, \d+ siap untuk \d+ kendaraan\.$/)
    expect(crewHeadline([], 'Depo X').sentence).toBe('Tidak ada divisi di Depo X.')
  })
})
