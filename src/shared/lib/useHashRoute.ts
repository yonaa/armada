import { readonly, ref } from 'vue'

/** Hash routes ("#/kendaraan") work on GitHub Pages without server rewrites. */
function readPath() {
  return location.hash.replace(/^#\/?/, '').split('?')[0]
}

const path = ref(readPath())

window.addEventListener('hashchange', () => {
  path.value = readPath()
})

export function navigate(nextPath: string) {
  location.hash = `/${nextPath}`
  path.value = nextPath
}

export function useHashRoute() {
  return readonly(path)
}
