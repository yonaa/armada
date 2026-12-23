import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { GlossaryTerm, useGlossaryStore } from '@/entities/glossary'

describe('GlossaryTerm', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('opens the meaning on tap, not on hover', async () => {
    const wrapper = mount(GlossaryTerm, { props: { code: 'PU' }, attachTo: document.body })

    expect(document.querySelector('[data-popover]')).toBeNull()

    await wrapper.find('[data-term]').trigger('click')

    const popover = document.querySelector('[data-popover]')!
    expect(popover.textContent).toContain('Pengemudi utama')
    expect(popover.textContent).toContain('nakhoda kapal')

    wrapper.unmount()
  })

  it('opens the Kamus at this term from the popover', async () => {
    const wrapper = mount(GlossaryTerm, { props: { code: 'Depo' }, attachTo: document.body })
    const glossaryStore = useGlossaryStore()

    await wrapper.find('[data-term]').trigger('click')
    const button = [...document.querySelectorAll('[data-popover] button')].find((element) => element.textContent?.includes('Lihat semua istilah')) as HTMLButtonElement
    button.click()

    expect(glossaryStore.isKamusOpen).toBe(true)
    expect(glossaryStore.highlightedCode).toBe('Depo')

    wrapper.unmount()
  })

  it('renders unknown codes as plain text', () => {
    const wrapper = mount(GlossaryTerm, { props: { code: 'XYZ' } })

    expect(wrapper.find('[data-term]').exists()).toBe(false)
    expect(wrapper.text()).toBe('XYZ')
  })
})
