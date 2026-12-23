import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { chooseOption, click, count, mountRoute, text } from '../helpers/mountRoute'

describe('Operator page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts on the user own depot and lists its assets', async () => {
    const wrapper = await mountRoute('operator', '[data-report-form]')

    expect(text('[data-report-depot] [data-dd]')).toContain('Depo Semarang')
    expect(count('[data-report-row]')).toBe(20)
    expect(text('[data-report-changes]')).toMatch(/^Belum ada perubahan/)

    wrapper.unmount()
  })

  it('sending a changed status updates the data, then undo restores it', async () => {
    const wrapper = await mountRoute('operator', '[data-report-form]')
    const row = document.querySelector('[data-report-row] [data-chip=siap][aria-checked=false]')!.closest('[data-report-row]')!
    const rowId = row.getAttribute('data-report-row')

    await click(`[data-report-row="${rowId}"] [data-chip=siap]`)
    expect(text('[data-report-changes]')).toBe('1 perubahan belum dikirim.')

    await click('[data-report-submit]')
    expect(text('[data-report-sent]')).toMatch(/Laporan terkirim 09\.00 WIB, 1 alat diperbarui\./)
    expect(document.querySelector(`[data-report-row="${rowId}"] [data-chip=siap]`)?.getAttribute('aria-checked')).toBe('true')
    expect(document.querySelector('[data-changed]')).toBeNull()

    await click('[data-report-undo]')
    expect(document.querySelector(`[data-report-row="${rowId}"] [data-chip=siap]`)?.getAttribute('aria-checked')).toBe('false')

    wrapper.unmount()
  })

  it('a late depot shows the stale warning and its report clears it', async () => {
    const wrapper = await mountRoute('operator', '[data-report-form]')

    await chooseOption('[data-report-depot]', 'Depo Padang')
    expect(text('[data-last-report]')).toContain('Sudah lebih dari 24 jam')

    await click('[data-report-submit]')
    expect(text('[data-last-report]')).not.toContain('Sudah lebih dari 24 jam')

    wrapper.unmount()
  })
})
