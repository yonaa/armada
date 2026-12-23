import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { chooseOption, click, count, mountRoute, text } from '../helpers/mountRoute'

const mountPage = () => mountRoute('', '[data-headline]')

async function openTab(label: string, waitFor: string) {
  const tab = [...document.querySelectorAll('[role=tab]')].find((element) => element.textContent?.trim() === label) as HTMLButtonElement
  tab.click()
  await vi.waitFor(() => expect(document.querySelector(waitFor)).not.toBeNull())
}

describe('Armada page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders the headline, action list, tables and strength cards from the library', async () => {
    const wrapper = await mountPage()

    expect(text('[data-headline]')).toMatch(/^\d+ dari 215 armada di semua wilayah siap dipakai \(\d+%\)\.$/)
    expect(document.querySelectorAll('[data-action-item]').length).toBe(5)
    expect(document.querySelectorAll('[data-group-row]').length).toBe(3)
    expect(document.querySelectorAll('[data-kpi]').length).toBe(5)
    expect(document.querySelectorAll('[data-strength]').length).toBe(5)
    expect(['bus', 'truk', 'kapal', 'pesawat'].reduce((sum, category) => sum + Number(text(`[data-kpi=${category}] [data-kpi-total]`)), 0)).toBe(Number(text('[data-grand-total]')))
    expect(document.querySelector('[data-stale-warning]')).not.toBeNull()

    wrapper.unmount()
  })

  it('the region filter changes every total on the page', async () => {
    const wrapper = await mountPage()
    const before = text('[data-grand-total]')

    await chooseOption('[data-scope-filter]', 'Wilayah Timur')

    const after = text('[data-group-total]')
    expect(after).not.toBe(before)
    expect(document.querySelectorAll('[data-group-row]').length).toBe(1)
    expect(after).toBe('24')
    expect(text('[data-vehicle-headline]')).toContain('Wilayah Timur')

    wrapper.unmount()
  })

  it('switching to Operator Depo changes the headline and detail level', async () => {
    const wrapper = await mountPage()

    expect(document.querySelector('[data-crew-toggle]')).not.toBeNull()

    await chooseOption('[data-role-switch]', 'Operator Depo')

    expect(text('[data-headline]')).toMatch(/^Depo Semarang hari ini: \d+ dari \d+ armada siap dipakai/)
    expect(text('[data-headline-detail]')).toMatch(/hal perlu ditindaklanjuti/)
    expect(document.querySelector('[data-crew-toggle]')).toBeNull()
    expect(document.querySelectorAll('[data-strength]').length).toBe(0)
    expect(document.querySelector('[data-strength-toggle]')).not.toBeNull()

    wrapper.unmount()
  })

  it('tapping a division name opens its detail', async () => {
    const wrapper = await mountPage()

    ;(document.querySelector('[data-unit-row="divisi-111"] [data-entity="unit:divisi-111"]') as HTMLButtonElement).click()
    await vi.waitFor(() => expect(text('[data-detail-title]')).toBe('Divisi 111'))

    expect(document.querySelectorAll('[data-unit-asset]').length).toBe(10)

    wrapper.unmount()
  })

  it('no tab shows a placeholder any more', async () => {
    const wrapper = await mountPage()

    for (const [label, selector] of [
      ['Rencana keberangkatan', '[data-trip-plan]'],
      ['Realisasi keberangkatan', '[data-trip-activity]'],
      ['Rekaman', '[data-record]'],
      ['Situasi', '[data-situation-tab]'],
    ]) {
      await openTab(label, selector)
      expect(document.body.textContent).not.toContain('sedang disiapkan')
    }

    wrapper.unmount()
  })

  it('Rencana keberangkatan: flags short divisions and a division name opens its detail', async () => {
    const wrapper = await mountPage()
    await openTab('Rencana keberangkatan', '[data-plan-unit]')

    expect(text('[data-trip-plan-headline]')).toMatch(/^\d[\d.]* perjalanan, [\d.,]+ jam di jalan direncanakan di semua wilayah\.$/)
    expect(count('[data-plan-unit]')).toBe(14)
    expect(document.querySelector('[data-plan-unit="divisi-114"]')!.getAttribute('data-plan-check')).toBe('kurang-kendaraan')

    await click('[data-plan-unit="divisi-114"] [data-entity="unit:divisi-114"]')
    await vi.waitFor(() => expect(text('[data-detail-title]')).toBe('Divisi 114'))

    wrapper.unmount()
  })

  it('Realisasi keberangkatan: switching to Operator Depo narrows it to the divisions of that depot', async () => {
    const wrapper = await mountPage()
    await openTab('Realisasi keberangkatan', '[data-activity-unit]')

    expect(count('[data-activity-unit]')).toBe(14)
    expect(text('[data-trip-activity-headline]')).toBe('498 dari 571 perjalanan terencana di semua wilayah terlaksana (87%).')

    await chooseOption('[data-role-switch]', 'Operator Depo')
    expect(count('[data-activity-unit]')).toBe(2)
    expect(text('[data-trip-activity-headline]')).toContain('Depo Semarang')

    wrapper.unmount()
  })

  it('Rekaman: window and filters change the history', async () => {
    const wrapper = await mountPage()
    await openTab('Rekaman', '[data-record-event]')

    const monthHeadline = text('[data-record-headline]')
    await chooseOption('[data-record-window]', '180 hari')
    expect(text('[data-record-headline]')).not.toBe(monthHeadline)
    expect(document.querySelector('[data-record-more]')).not.toBeNull()

    await click('[data-record-kind] [data-chip=laporan]')
    expect(count('[data-record-event]')).toBe(12)
    expect(count('[data-record-event-kind=perawatan]')).toBe(0)

    wrapper.unmount()
  })

  it('Situasi: region boards, actions and a link to the full page', async () => {
    const wrapper = await mountPage()
    await openTab('Situasi', '[data-region-board]')

    expect(count('[data-region-board]')).toBe(3)
    expect(document.querySelector('[data-action-list]')).not.toBeNull()
    expect(document.querySelector('[data-situation-link]')!.getAttribute('href')).toBe('#/situasi')

    wrapper.unmount()
  })
})
