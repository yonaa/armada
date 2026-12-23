import { describe, expect, it } from 'vitest'
import { DEMO_NOW, accountRows, generateLibrary, reportCompliance, resolveScope } from '@/entities/readiness'

const library = generateLibrary()

describe('admin selectors', () => {
  it('accounts are role-based (no personal names): one operator per depot, one pimpinan per region', () => {
    expect(library.accounts.filter((account) => account.role === 'operator')).toHaveLength(library.depots.length)
    expect(library.accounts.filter((account) => account.role === 'pimpinan')).toHaveLength(library.regions.length + 1)
    expect(library.accounts.every((account) => /^(admin|pimpinan|operator)\.[a-z-]+$/.test(account.username))).toBe(true)
  })

  it('all-region scope lists every account, admins first', () => {
    const rows = accountRows(library, resolveScope(library, 'all'), DEMO_NOW)

    expect(rows).toHaveLength(library.accounts.length)
    expect(rows[0].account.role).toBe('admin')
  })

  it('a region scope lists its pimpinan and operators only; a depot scope only its operator', () => {
    const region = accountRows(library, resolveScope(library, 'wilayah-timur'), DEMO_NOW)

    expect(region.map((row) => row.account.username)).toEqual(['pimpinan.wilayah-timur', 'operator.amb', 'operator.jyp', 'operator.kpg', 'operator.srg'])
    expect(accountRows(library, resolveScope(library, 'depot-smg'), DEMO_NOW).map((row) => row.account.username)).toEqual(['operator.smg'])
  })

  it('compliance lists the oldest report first and links each depot to its operator', () => {
    const rows = reportCompliance(library, resolveScope(library, 'all'), DEMO_NOW)

    expect(rows[0].depot.code).toBe('PDG')
    expect(rows.filter((row) => row.isStale).map((row) => row.depot.code)).toEqual(['PDG', 'SRG'])
    expect(rows.find((row) => row.depot.code === 'SRG')!.operator!.isActive).toBe(false)
  })
})
