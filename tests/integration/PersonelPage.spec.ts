import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { chooseOption, click, count, mountRoute, text } from '../helpers/mountRoute'

describe('Personel page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('leads with covered divisions and shows one row per division and a block per role', async () => {
    const wrapper = await mountRoute('personel', '[data-personel-headline]')

    expect(text('[data-personel-headline]')).toMatch(/^\d+ dari 14 divisi di semua wilayah punya awak cukup/)
    expect(count('[data-crew-row]')).toBe(14)
    expect(count('[data-crew-role]')).toBe(5)
    expect(count('[data-crew-cell=terbatas]')).toBeGreaterThan(0)

    wrapper.unmount()
  })

  it('the region filter narrows the divisions', async () => {
    const wrapper = await mountRoute('personel', '[data-scope-filter]')

    await chooseOption('[data-scope-filter]', 'Wilayah Timur')

    expect(count('[data-crew-row]')).toBe(4)
    expect(text('[data-personel-headline]')).toContain('dari 4 divisi di Wilayah Timur')

    wrapper.unmount()
  })

  it('tapping a division opens its detail', async () => {
    const wrapper = await mountRoute('personel', '[data-crew-row]')

    await click('[data-crew-row="divisi-107"] [data-entity="unit:divisi-107"]')
    await vi.waitFor(() => expect(text('[data-detail-title]')).toBe('Divisi 107'))

    wrapper.unmount()
  })
})
