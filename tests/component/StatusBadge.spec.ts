import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { StatusBadge, type BadgeStatus } from '@/shared/ui'

describe('StatusBadge', () => {
  const cases: [BadgeStatus, string][] = [
    ['siap', 'Siap'],
    ['terbatas', 'Terbatas'],
    ['tidak-siap', 'Tidak siap'],
    ['tidak-ada-data', 'Tidak ada data'],
  ]

  it.each(cases)('shows an icon and the word for %s, never colour alone', (status, word) => {
    const wrapper = mount(StatusBadge, { props: { status } })

    expect(wrapper.text()).toBe(word)
    expect(wrapper.find('svg').exists()).toBe(true)
    expect(wrapper.attributes('data-status')).toBe(status)
  })

  it('uses a different icon per status', () => {
    const markup = cases.map(([status]) => mount(StatusBadge, { props: { status } }).find('svg').html())

    expect(new Set(markup).size).toBe(cases.length)
  })

  it('accepts a custom word', () => {
    const wrapper = mount(StatusBadge, { props: { status: 'tidak-ada-data', label: 'Tidak terpasang' } })

    expect(wrapper.text()).toBe('Tidak terpasang')
  })
})
