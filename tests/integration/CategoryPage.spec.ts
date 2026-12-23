import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { chooseOption, click, count, mountRoute, text } from '../helpers/mountRoute'

describe('Bus page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('shows the headline, per-type table, per-depot rows, divisions and the register', async () => {
    const wrapper = await mountRoute('bus', '[data-category-headline]')

    expect(text('[data-category-headline]')).toMatch(/^\d+ dari 42 bus siap berangkat \(\d+%\)\.$/)
    expect(text('[data-strength=bus] [data-strength-total]')).toBe('42')
    expect(count('[data-depot-row]')).toBe(4)
    expect(document.querySelector('[data-vehicle-section]')).not.toBeNull()
    expect(document.querySelector('[data-nav="bus"]')?.getAttribute('aria-current')).toBe('page')

    wrapper.unmount()
  })

  it('register starts on assets needing attention and the chips switch the list', async () => {
    const wrapper = await mountRoute('bus', '[data-asset-register]')
    const needing = count('[data-register-row]')

    expect(needing).toBeGreaterThan(0)
    expect(text('[data-chip=perlu-perhatian]')).toBe(`Perlu perhatian ${needing}`)

    await click('[data-chip=semua]')
    expect(count('[data-register-row]')).toBe(42)

    wrapper.unmount()
  })

  it('the region filter narrows every block', async () => {
    const wrapper = await mountRoute('bus', '[data-scope-filter]')

    await chooseOption('[data-scope-filter]', 'Wilayah Tengah')

    expect(count('[data-depot-row]')).toBe(2)
    expect(text('[data-category-headline]')).not.toContain('124')

    wrapper.unmount()
  })

  it('tapping a registration opens the asset detail', async () => {
    const wrapper = await mountRoute('bus', '[data-register-row]')

    await click('[data-register-row] [data-entity^="asset:"]')
    await vi.waitFor(() => expect(text('[data-detail-title]')).toMatch(/^.+ · [A-Z]{2}-\d+$/))

    wrapper.unmount()
  })
})

describe.each([
  { path: 'truk', noun: 'truk', total: 45, verb: 'siap berangkat' },
  { path: 'kapal', noun: 'kapal', total: 28, verb: 'siap berlayar' },
  { path: 'pesawat', noun: 'pesawat', total: 9, verb: 'siap terbang' },
  { path: 'alat', noun: 'alat pendukung', total: 91, verb: 'siap dipakai' },
])('$path page', ({ path, noun, total, verb }) => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('totals agree across headline, per-type table, per-depot rows and register', async () => {
    const wrapper = await mountRoute(path, '[data-category-headline]')

    expect(text('[data-category-headline]')).toMatch(new RegExp(`^\\d+ dari ${total} ${noun} ${verb} \\(\\d+%\\)\\.$`))
    expect(text(`[data-strength=${path}] [data-strength-total]`)).toBe(String(total))

    const depotTotal = [...document.querySelectorAll('[data-depot-row] .num')].reduce((sum, cell) => sum + Number(cell.textContent!.split('/')[1]), 0)
    expect(depotTotal).toBe(total)

    await click('[data-chip=semua]')
    expect(count('[data-register-row]')).toBe(total)

    wrapper.unmount()
  })

  it('tapping a depot name opens the depot detail', async () => {
    const wrapper = await mountRoute(path, '[data-depot-row]')

    await click('[data-depot-row] [data-entity^="depot:"]')
    await vi.waitFor(() => expect(text('[data-detail-title]')).toMatch(/^Depo /))

    wrapper.unmount()
  })
})
