import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { ReadinessService, useReadinessStore } from '@/entities/readiness'
import { useSessionStore } from '@/entities/session'

describe('readiness store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('owns the loading state while fetching the library', async () => {
    const readinessStore = useReadinessStore()
    const request = readinessStore.fetchLibrary()

    expect(readinessStore.isLoading).toBe(true)

    await request

    expect(readinessStore.isLoading).toBe(false)
    expect(readinessStore.library?.assets.length).toBeGreaterThan(0)
  })

  it('keeps an error message when loading fails', async () => {
    vi.spyOn(ReadinessService, 'getLibrary').mockRejectedValueOnce(new Error('offline'))
    const readinessStore = useReadinessStore()

    await readinessStore.fetchLibrary()

    expect(readinessStore.errorMessage).toMatch(/gagal dimuat/)
    expect(readinessStore.isLoading).toBe(false)
  })

  it('narrows every total when the scope changes', async () => {
    const readinessStore = useReadinessStore()
    await readinessStore.fetchLibrary()
    const allTotal = readinessStore.overall.total

    readinessStore.setScope('wilayah-timur')

    expect(readinessStore.overall.total).toBeLessThan(allTotal)
    expect(readinessStore.vehicle.map((group) => group.region.id)).toEqual(['wilayah-timur'])
    expect(readinessStore.vehicleSummary.sentence).toContain('Wilayah Timur')
  })

  it('treats a tapped region as a filter and other entities as a detail selection', async () => {
    const readinessStore = useReadinessStore()
    await readinessStore.fetchLibrary()

    readinessStore.select({ kind: 'region', id: 'wilayah-barat' })
    expect(readinessStore.scope).toBe('wilayah-barat')
    expect(readinessStore.selected).toBeNull()

    readinessStore.select({ kind: 'depot', id: 'depot-bdg' })
    expect(readinessStore.selected).toEqual({ kind: 'depot', id: 'depot-bdg' })
  })

  it('flags depots whose report is older than 24 hours', async () => {
    const readinessStore = useReadinessStore()
    await readinessStore.fetchLibrary()

    expect(readinessStore.freshness.staleDepots.map((depot) => depot.code).sort()).toEqual(['PDG', 'SRG'])
  })

  it('records a report reminder with a generated id', async () => {
    const readinessStore = useReadinessStore()
    await readinessStore.fetchLibrary()

    readinessStore.sendReminder('depot-pdg')

    expect(readinessStore.hasReminder('depot-pdg')).toBe(true)
    expect(readinessStore.reminders[0].id).toMatch(/^[0-9a-f-]{36}$/)
  })
})

describe('session store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts as Pimpinan and switches to Operator Depo', () => {
    const sessionStore = useSessionStore()

    expect(sessionStore.role).toBe('pimpinan')

    sessionStore.setRole('operator')

    expect(sessionStore.isOperator).toBe(true)
    expect(sessionStore.roleOption.label).toBe('Operator Depo')
  })
})
