import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { generateLibrary, useReadinessStore } from '@/entities/readiness'
import TripPlanTab from '@/pages/fleet/ui/TripPlanTab.vue'

function mountTab() {
  setActivePinia(createPinia())
  useReadinessStore().library = generateLibrary()

  return mount(TripPlanTab, { attachTo: document.body })
}

describe('TripPlanTab', () => {
  it('shows week and service bars and a card per division, short ones first with icon + word', () => {
    const wrapper = mountTab()
    const cards = wrapper.findAll('[data-plan-unit]')

    expect(wrapper.findAll('[data-plan-week]')).toHaveLength(4)
    expect(wrapper.findAll('[data-plan-service]').length).toBeGreaterThan(3)
    expect(cards).toHaveLength(14)
    expect(cards[0].attributes('data-plan-check')).not.toBe('cukup')
    expect(cards.at(-1)!.get('[data-status]').text()).toBe('Cukup')
  })

  it('tapping a service keeps only divisions that run it; tapping again clears it', async () => {
    const wrapper = mountTab()

    await wrapper.get('[data-plan-service=carter]').trigger('click')
    expect(wrapper.findAll('[data-plan-unit]').map((card) => card.attributes('data-plan-unit')).sort()).toEqual(['divisi-101', 'divisi-104', 'divisi-105', 'divisi-106', 'divisi-108', 'divisi-109'])

    await wrapper.get('[data-plan-service=carter]').trigger('click')
    expect(wrapper.findAll('[data-plan-unit]')).toHaveLength(14)
  })

  it('tapping a week narrows the totals to that week', async () => {
    const wrapper = mountTab()
    const before = wrapper.get('[data-trip-plan-headline]').text()

    await wrapper.get('[data-plan-week]').trigger('click')
    await flushPromises()

    expect(wrapper.get('[data-plan-week]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('[data-trip-plan-headline]').text()).not.toBe(before)
  })

  it('division and depot names open their detail', async () => {
    const wrapper = mountTab()

    await wrapper.get('[data-plan-unit="divisi-114"] [data-entity="unit:divisi-114"]').trigger('click')
    expect(useReadinessStore().selected).toEqual({ kind: 'unit', id: 'divisi-114' })
  })
})
