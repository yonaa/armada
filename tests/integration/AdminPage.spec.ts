import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { click, count, mountRoute, text } from '../helpers/mountRoute'

describe('Admin page', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('shows compliance with late depots first, and all accounts', async () => {
    const wrapper = await mountRoute('admin', '[data-admin-headline]')

    expect(text('[data-admin-headline]')).toBe('10 dari 12 depo di semua wilayah melapor tepat waktu; 1 akun nonaktif.')
    expect(document.querySelector('[data-compliance-row]')?.getAttribute('data-compliance-row')).toBe('depot-pdg')
    expect(count('[data-inactive-operator]')).toBe(1)
    expect(count('[data-account]')).toBe(18)

    wrapper.unmount()
  })

  it('role chips filter accounts; activating an account updates headline and compliance', async () => {
    const wrapper = await mountRoute('admin', '[data-accounts]')

    await click('[data-chip=operator]')
    expect(count('[data-account]')).toBe(12)

    await click('[data-account="operator.srg"] [data-toggle-account]')
    expect(text('[data-toggle-message]')).toBe('operator.srg diaktifkan.')
    expect(text('[data-admin-headline]')).toContain('0 akun nonaktif')
    expect(count('[data-inactive-operator]')).toBe(0)

    wrapper.unmount()
  })

  it('sending a reminder marks it as sent', async () => {
    const wrapper = await mountRoute('admin', '[data-remind]')

    await click('[data-compliance-row="depot-pdg"] [data-remind]')
    expect(text('[data-compliance-row="depot-pdg"]')).toContain('Pengingat terkirim')

    wrapper.unmount()
  })
})
