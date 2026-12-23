import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useGlossaryStore = defineStore('glossary', () => {
  const isKamusOpen = ref(false)
  const highlightedCode = ref<string | null>(null)

  function openKamus(code: string | null = null) {
    highlightedCode.value = code
    isKamusOpen.value = true
  }

  function closeKamus() {
    isKamusOpen.value = false
  }

  return { isKamusOpen, highlightedCode, openKamus, closeKamus }
})
