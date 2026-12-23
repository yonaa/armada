import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AppSidebar from '@/widgets/app-shell/ui/AppSidebar.vue'
import { navigate } from '@/shared/lib/useHashRoute'

describe('AppSidebar', () => {
  it('links every item to its hash route with no placeholder items', () => {
    const wrapper = mount(AppSidebar, { props: { isExpanded: true, isDrawerOpen: false } })

    expect(wrapper.findAll('[data-nav]')).toHaveLength(12)
    expect(wrapper.text()).not.toContain('segera')
    expect(wrapper.get('[data-nav="personel"]').attributes('href')).toBe('#/personel')
  })

  it('marks the current page', async () => {
    navigate('situasi')
    const wrapper = mount(AppSidebar, { props: { isExpanded: true, isDrawerOpen: false } })

    expect(wrapper.get('[data-nav="situasi"]').attributes('aria-current')).toBe('page')
    expect(wrapper.get('[data-nav=""]').attributes('aria-current')).toBeUndefined()
  })

  it('tapping an item closes the phone drawer', async () => {
    const wrapper = mount(AppSidebar, { props: { isExpanded: true, isDrawerOpen: true } })

    await wrapper.get('[data-nav="admin"]').trigger('click')

    expect(wrapper.emitted('closeDrawer')).toHaveLength(1)
  })
})
