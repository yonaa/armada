import { readFileSync } from 'node:fs'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { AppShell } from '@/widgets/app-shell'
import { setTheme, THEME_KEY } from '@/shared/lib/useTheme'

const html = readFileSync('index.html', 'utf8')
const css = readFileSync('src/app/style.css', 'utf8')

function tokens(selector: string) {
  const block = css.slice(css.indexOf(`${selector} {`)).split('}')[0]

  return Object.fromEntries([...block.matchAll(/(--ui-[a-z-]+): (\d+) (\d+) (\d+)/g)].map((match) => [match[1], match.slice(2, 5).map(Number)]))
}

function contrast(first: number[], second: number[]) {
  const [light, dark] = [first, second]
    .map((color) => color.map((channel) => channel / 255).map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)))
    .map(([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue)
    .sort((a, b) => b - a)

  return (light + 0.05) / (dark + 0.05)
}

describe('theme', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const saved = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) })
  })

  afterAll(() => vi.unstubAllGlobals())

  it('starts dark, and the first-paint script reads the same key', () => {
    expect(html).toContain('data-theme="dark"')
    expect(html).toContain(`'${THEME_KEY}'`)
  })

  it('switches from the top bar and remembers the choice', async () => {
    setTheme('dark')
    const wrapper = mount(AppShell)
    const button = wrapper.find('[data-theme-toggle]')

    expect(button.attributes('aria-label')).toBe('Ganti ke mode terang')
    await button.trigger('click')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem(THEME_KEY)).toBe('light')
    expect(button.attributes('aria-label')).toBe('Ganti ke mode gelap')

    await button.trigger('click')
    expect(document.documentElement.dataset.theme).toBe('dark')
    wrapper.unmount()
  })

  it.each([':root', ':root[data-theme="light"]'])('keeps text readable in %s', (selector) => {
    const color = tokens(selector)

    for (const background of ['--ui-bg', '--ui-base', '--ui-bg-elevated']) {
      for (const text of ['--ui-text-highlighted', '--ui-text', '--ui-text-muted', '--ui-primary-ink', '--ui-warning', '--ui-error']) {
        expect(contrast(color[text], color[background]), `${text} on ${background}`).toBeGreaterThanOrEqual(4.3)
      }
    }

    expect(contrast(color['--ui-text-highlighted'], color['--ui-group'])).toBeGreaterThanOrEqual(4.5)
    expect(contrast(color['--ui-on-primary'], color['--ui-primary'])).toBeGreaterThanOrEqual(4.5)
  })
})
