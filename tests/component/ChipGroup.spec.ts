import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { ChipGroup } from '@/shared/ui'

const options = [
  { value: 'a', label: 'Satu', count: 3 },
  { value: 'b', label: 'Dua', count: 0 },
]

describe('ChipGroup', () => {
  it('marks the current option as checked and shows counts', () => {
    const wrapper = mount(ChipGroup, { props: { options, label: 'Saring', modelValue: 'a' } })

    expect(wrapper.get('[data-chip=a]').attributes('aria-checked')).toBe('true')
    expect(wrapper.get('[data-chip=b]').attributes('aria-checked')).toBe('false')
    expect(wrapper.get('[data-chip=a]').text()).toBe('Satu 3')
  })

  it('emits the chosen value', async () => {
    const wrapper = mount(ChipGroup, { props: { options, label: 'Saring', modelValue: 'a' } })

    await wrapper.get('[data-chip=b]').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['b']])
  })
})
