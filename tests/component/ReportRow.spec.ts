import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { generateLibrary, type AssetReport } from '@/entities/readiness'
import ReportRow from '@/features/submit-report/ui/ReportRow.vue'

const asset = generateLibrary().assets.find((candidate) => candidate.status === 'siap' && candidate.category === 'alat')!

function mountRow(report: AssetReport) {
  setActivePinia(createPinia())

  return mount(ReportRow, { props: { asset, modelValue: report }, attachTo: document.body })
}

describe('ReportRow', () => {
  it('shows the current status with no reason and no change mark', () => {
    const wrapper = mountRow({ assetId: asset.id, status: 'siap', reason: null })

    expect(wrapper.get('[data-chip=siap]').attributes('aria-checked')).toBe('true')
    expect(wrapper.find('[data-dd]').exists()).toBe(false)
    expect(wrapper.find('[data-changed]').exists()).toBe(false)
  })

  it('choosing Tidak siap asks for a reason (default dalam perawatan)', async () => {
    const wrapper = mountRow({ assetId: asset.id, status: 'siap', reason: null })

    await wrapper.get('[data-chip=tidak-siap]').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[{ assetId: asset.id, status: 'tidak-siap', reason: 'perawatan' }]])
  })

  it('marks a changed row and offers the reason dropdown', async () => {
    const wrapper = mountRow({ assetId: asset.id, status: 'tidak-siap', reason: 'suku-cadang' })
    await flushPromises()

    expect(wrapper.find('[data-changed]').exists()).toBe(true)
    expect(wrapper.get('[data-dd]').text()).toContain('menunggu suku cadang')
  })
})
