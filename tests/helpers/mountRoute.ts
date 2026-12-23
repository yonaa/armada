import { flushPromises, mount } from '@vue/test-utils'
import { vi } from 'vitest'
import App from '@/app/App.vue'
import { navigate } from '@/shared/lib/useHashRoute'

/** Mounts the whole app on a hash route (shell, page, detail panel), map stubbed. */
export async function mountRoute(path: string, waitFor = '[data-page-frame], [data-drawer]') {
  navigate(path)

  const wrapper = mount(App, { attachTo: document.body, global: { stubs: { MapPanel: true } } })

  await vi.waitFor(async () => {
    await flushPromises()

    if (!document.querySelector(waitFor)) {
      throw new Error(`${waitFor} not rendered`)
    }
  }, { timeout: 5000 }) // lazy pages can take over 1 s to load on a slow CI runner

  return wrapper
}

export async function chooseOption(trigger: string, label: string) {
  ;(document.querySelector(`${trigger} [data-dd]`) as HTMLButtonElement).click()
  await flushPromises()

  const option = [...document.querySelectorAll('[role=option]')].find((element) => element.textContent?.trim().startsWith(label)) as HTMLButtonElement
  option.click()
  await flushPromises()
}

export const text = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? ''

export const count = (selector: string) => document.querySelectorAll(selector).length

export function click(selector: string) {
  ;(document.querySelector(selector) as HTMLElement).click()

  return flushPromises()
}
