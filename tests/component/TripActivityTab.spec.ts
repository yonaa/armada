import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { generateLibrary, useReadinessStore } from '@/entities/readiness'
import TripActivityTab from '@/pages/fleet/ui/TripActivityTab.vue'

function mountTab() {
  setActivePinia(createPinia())
  useReadinessStore().library = generateLibrary()

  return mount(TripActivityTab, { attachTo: document.body })
}

describe('TripActivityTab', () => {
  it('lists achievement per division, lowest first, with icon + word status', () => {
    const wrapper = mountTab()
    const rows = wrapper.findAll('[data-activity-unit]')

    expect(rows).toHaveLength(14)
    expect(rows[0].attributes('data-activity-status')).toBe('dibatalkan')
    expect(rows[0].get('[data-status]').text()).toBe('Dibatalkan')
    expect(rows[0].get('[data-achievement]').text()).toBe('0%')
    expect(wrapper.findAll('[data-activity-status=sesuai]').every((row) => row.get('[data-status]').text() === 'Sesuai rencana')).toBe(true)
  })

  it('cancelled trips page by 20 and filter by reason', async () => {
    const wrapper = mountTab()

    expect(wrapper.findAll('[data-cancelled-trip]')).toHaveLength(20)
    expect(wrapper.find('[data-cancelled-more]').exists()).toBe(true)

    await wrapper.get('[data-cancel-reason] [data-chip=izin]').trigger('click')
    const permit = wrapper.findAll('[data-cancelled-trip]')

    expect(permit.length).toBeGreaterThan(0)
    expect(permit.every((row) => row.text().includes('Alasan: Izin berangkat'))).toBe(true)
  })

  it('a cancelled trip links to its vehicle', async () => {
    const wrapper = mountTab()

    await wrapper.get('[data-cancelled-trip] [data-entity^="asset:"]').trigger('click')
    expect(useReadinessStore().selected?.kind).toBe('asset')
  })
})
