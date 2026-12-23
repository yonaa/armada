import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useReadinessStore } from '@/entities/readiness'

describe('readiness store daily report', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  async function loadedStore() {
    const readinessStore = useReadinessStore()
    await readinessStore.fetchLibrary()

    return readinessStore
  }

  it('applies changed statuses, stamps the report time and counts only real changes', async () => {
    const readinessStore = await loadedStore()
    const [ready, down] = [
      readinessStore.data.assets.find((asset) => asset.depotId === 'depot-pdg' && asset.status === 'siap')!,
      readinessStore.data.assets.find((asset) => asset.depotId === 'depot-pdg' && asset.status === 'tidak-siap')!,
    ]
    const overallBefore = readinessStore.overall.ready

    readinessStore.submitReport('depot-pdg', [
      { assetId: ready.id, status: 'tidak-siap', reason: 'kerusakan' },
      { assetId: down.id, status: 'siap', reason: null },
      { assetId: 'missing', status: 'siap', reason: null },
    ])

    expect(ready.status).toBe('tidak-siap')
    expect(ready.reason).toBe('kerusakan')
    expect(ready.notReadySince).toBe(readinessStore.now)
    expect(down.reason).toBeNull()
    expect(down.notReadySince).toBeNull()
    expect(readinessStore.findDepot('depot-pdg')!.lastReportAt).toBe(readinessStore.now)
    expect(readinessStore.lastReport?.changedCount).toBe(2)
    expect(readinessStore.overall.ready).toBe(overallBefore)
    expect(readinessStore.freshness.staleDepots.map((depot) => depot.id)).not.toContain('depot-pdg')
  })

  it('undo restores assets and the previous report time', async () => {
    const readinessStore = await loadedStore()
    const asset = readinessStore.data.assets.find((candidate) => candidate.depotId === 'depot-pdg' && candidate.status === 'siap')!
    const previousReportAt = readinessStore.findDepot('depot-pdg')!.lastReportAt

    readinessStore.submitReport('depot-pdg', [{ assetId: asset.id, status: 'tidak-siap', reason: 'perawatan' }])
    readinessStore.undoLastReport()

    expect(asset.status).toBe('siap')
    expect(asset.reason).toBeNull()
    expect(readinessStore.findDepot('depot-pdg')!.lastReportAt).toBe(previousReportAt)
    expect(readinessStore.lastReport).toBeNull()
  })
})
