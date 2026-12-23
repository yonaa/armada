import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { chooseOption, click, count, mountRoute, text } from '../helpers/mountRoute'

describe('Rencana kerja page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('shows the repair queue by reason and the 60-day schedule by week', async () => {
    const wrapper = await mountRoute('rencana-kerja', '[data-plan-headline]')

    expect(text('[data-plan-headline]')).toMatch(/^(\d+) alat di semua wilayah dijadwalkan perawatan dalam 60 hari ke depan\.$/)
    expect(count('[data-repair-reason]')).toBe(3)

    const due = Number(text('[data-plan-headline]').split(' ')[0])
    expect(count('[data-week-item]')).toBe(due)

    wrapper.unmount()
  })

  it('the window dropdown changes the schedule', async () => {
    const wrapper = await mountRoute('rencana-kerja', '[data-plan-window]')
    const before = count('[data-week-item]')

    await chooseOption('[data-plan-window]', '30 hari')

    expect(text('[data-plan-headline]')).toContain('30 hari')
    expect(count('[data-week-item]')).toBeLessThan(before)

    wrapper.unmount()
  })

  it('tapping a scheduled asset opens its detail', async () => {
    const wrapper = await mountRoute('rencana-kerja', '[data-week-item]')

    await click('[data-week-item] [data-entity^="asset:"]')
    await vi.waitFor(() => expect(document.querySelector('[data-detail-title]')).not.toBeNull())
    expect(text('[data-detail-panel]')).toContain('Perawatan berikutnya')

    wrapper.unmount()
  })
})
