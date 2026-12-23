import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { CREW_STATUS_MEANINGS, StatusLegend } from '@/entities/readiness'

describe('StatusLegend', () => {
  it('explains the four statuses with the asset rule by default', () => {
    const wrapper = mount(StatusLegend)

    expect(wrapper.findAll('[data-status]')).toHaveLength(4)
    expect(wrapper.text()).toContain('50% atau lebih siap dipakai')
  })

  it('uses page-specific meanings when given', () => {
    const wrapper = mount(StatusLegend, { props: { meanings: CREW_STATUS_MEANINGS } })

    expect(wrapper.text()).toContain(CREW_STATUS_MEANINGS.terbatas)
    expect(wrapper.text()).not.toContain('50% atau lebih siap dipakai')
  })
})
