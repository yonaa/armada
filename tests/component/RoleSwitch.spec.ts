import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useReadinessStore } from '@/entities/readiness'
import { useSessionStore } from '@/entities/session'
import { RoleSwitch } from '@/features/switch-role'

async function chooseRole(label: string) {
  const option = [...document.querySelectorAll('[role=option]')].find((element) => element.textContent?.includes(label)) as HTMLButtonElement

  option.click()
  await flushPromises()
}

describe('RoleSwitch', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('shows the current role with a chevron trigger', () => {
    const wrapper = mount(RoleSwitch)

    expect(wrapper.text()).toContain('Pimpinan')
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('switching to Operator Depo narrows the scope to the home depot, and back', async () => {
    const wrapper = mount(RoleSwitch, { attachTo: document.body })
    const sessionStore = useSessionStore()
    const readinessStore = useReadinessStore()

    await wrapper.find('[data-dd]').trigger('click')
    expect(document.querySelectorAll('[role=option]').length).toBe(2)

    await chooseRole('Operator Depo')
    expect(sessionStore.role).toBe('operator')
    expect(readinessStore.scope).toBe(sessionStore.homeDepotId)
    expect(document.querySelector('[data-popover]')).toBeNull()

    await wrapper.find('[data-dd]').trigger('click')
    await chooseRole('Pimpinan')
    expect(readinessStore.scope).toBe('all')

    wrapper.unmount()
  })
})
