import { readonly, ref } from 'vue'

export type Theme = 'dark' | 'light'

/** Same key as the small script in index.html, which sets the theme before the first paint. */
export const THEME_KEY = 'armada-theme'

const theme = ref<Theme>(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function setTheme(nextTheme: Theme) {
  theme.value = nextTheme
  document.documentElement.dataset.theme = nextTheme

  try {
    localStorage.setItem(THEME_KEY, nextTheme)
  } catch {
    // storage blocked: the choice lasts until the page is closed
  }
}

export function useTheme() {
  return { theme: readonly(theme), toggleTheme: () => setTheme(theme.value === 'dark' ? 'light' : 'dark') }
}
