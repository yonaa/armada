import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { click, count, mountRoute, text } from '../helpers/mountRoute'

describe('Fasilitas operasi page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('shows the headline, the four facility kinds and depots needing attention first', async () => {
    const wrapper = await mountRoute('fasilitas', '[data-facility-headline]')

    expect(text('[data-facility-headline]')).toMatch(/^\d+ dari 48 fasilitas operasi di semua wilayah berfungsi normal\.$/)
    expect(count('[data-facility-kind]')).toBe(4)

    const needing = count('[data-facility-row]')
    expect(needing).toBeGreaterThan(0)
    expect(needing).toBeLessThan(12)

    await click('[data-chip=semua]')
    expect(count('[data-facility-row]')).toBe(12)

    wrapper.unmount()
  })

  it('tapping a depot opens its detail with the same facilities', async () => {
    const wrapper = await mountRoute('fasilitas', '[data-facility-row]')

    await click('[data-facility-row] [data-entity^="depot:"]')
    await vi.waitFor(() => expect(text('[data-detail-title]')).toMatch(/^Depo /))
    expect(text('[data-detail-panel]')).toContain('Fasilitas operasi')

    wrapper.unmount()
  })
})
