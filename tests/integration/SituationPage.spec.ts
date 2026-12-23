import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { click, count, mountRoute, text } from '../helpers/mountRoute'

describe('Situasi page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('shows a board per region, the action list and the week of changes', async () => {
    const wrapper = await mountRoute('situasi', '[data-situation-headline]')

    expect(text('[data-situation-headline]')).toBe('10 hal perlu tindakan di semua wilayah, 2 laporan depo belum masuk.')
    expect(count('[data-region-board]')).toBe(3)
    expect(document.querySelector('[data-action-list]')).not.toBeNull()
    expect(count('[data-event]')).toBeGreaterThan(0)

    wrapper.unmount()
  })

  it('tapping a region name narrows the page to that region', async () => {
    const wrapper = await mountRoute('situasi', '[data-region-board]')

    await click('[data-region-board="wilayah-timur"] [data-entity="region:wilayah-timur"]')

    expect(count('[data-region-board]')).toBe(1)
    expect(text('[data-situation-headline]')).toContain('Wilayah Timur')

    wrapper.unmount()
  })

  it('tapping an event opens the asset detail', async () => {
    const wrapper = await mountRoute('situasi', '[data-event]')

    await click('[data-event] [data-entity^="asset:"]')
    await vi.waitFor(() => expect(text('[data-detail-panel]')).toContain('Tidak siap sejak'))

    wrapper.unmount()
  })
})
