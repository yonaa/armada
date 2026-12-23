import { describe, expect, it } from 'vitest'
import { facilityHeadline, facilityKindTotals, facilityRows, generateLibrary, resolveScope } from '@/entities/readiness'

const library = generateLibrary()
const rows = facilityRows(library, resolveScope(library, 'all'))

describe('facility selectors', () => {
  it('gives every depot its four facilities, broken depots first', () => {
    expect(rows).toHaveLength(12)
    expect(rows.every((row) => row.facilities.length === 4)).toBe(true)
    expect(rows[0].status).toBe('tidak-siap')
    expect(rows.at(-1)!.status).toBe('siap')
  })

  it('kind totals add up to the facility count', () => {
    const totals = facilityKindTotals(rows)

    expect(totals.reduce((sum, total) => sum + total.siap + total.terbatas + total.tidakSiap, 0)).toBe(library.facilities.length)
    expect(totals.every((total) => total.total === 12)).toBe(true)
  })

  it('headline counts normal facilities and names the broken ones', () => {
    const normal = library.facilities.filter((facility) => facility.status === 'siap').length
    const headline = facilityHeadline(rows, 'semua wilayah')

    expect(headline.sentence).toBe(`${normal} dari 48 fasilitas operasi di semua wilayah berfungsi normal.`)
    expect(headline.detail).toMatch(/^Tidak berfungsi: .+Depo /)
  })

  it('a single-depot scope covers only that depot', () => {
    expect(facilityRows(library, resolveScope(library, 'depot-smg')).map((row) => row.depot.id)).toEqual(['depot-smg'])
  })
})
