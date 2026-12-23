<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { Search, X } from 'lucide-vue-next'
import { GLOSSARY, useGlossaryStore } from '@/entities/glossary'
import { cn } from '@/shared/lib/utils'

/** Kamus Armada: searchable list of every code used on screen. Opened from the top bar or any glossary popover. */
const glossaryStore = useGlossaryStore()
const { highlightedCode } = storeToRefs(glossaryStore)
const query = ref('')
const searchInput = ref<HTMLInputElement>()

const entries = computed(() => {
  const text = query.value.trim().toLowerCase()

  if (!text) {
    return GLOSSARY
  }

  return GLOSSARY.filter((entry) => `${entry.code} ${entry.term} ${entry.meaning}`.toLowerCase().includes(text))
})

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    glossaryStore.closeKamus()
  }
}

onMounted(async () => {
  document.addEventListener('keydown', handleKeyDown)
  await nextTick()

  if (highlightedCode.value) {
    document.querySelector(`[data-kamus-code="${highlightedCode.value}"]`)?.scrollIntoView({ block: 'center' })
  } else {
    searchInput.value?.focus()
  }
})

onBeforeUnmount(() => document.removeEventListener('keydown', handleKeyDown))
</script>

<template>
  <div class="fixed inset-0 z-[1200] bg-black/50" @click="glossaryStore.closeKamus()" />
  <aside class="fixed inset-y-0 right-0 z-[1210] flex w-full max-w-[420px] flex-col sm:rounded-l-card border-l border-ui-border bg-ui-bg" role="dialog" aria-modal="true" aria-label="Kamus Armada" data-kamus>
    <header class="flex items-center justify-between gap-3 border-b border-ui-border px-4 py-3">
      <div>
        <h2 class="text-xl font-bold text-ui-hi">Kamus Armada</h2>
        <p class="text-xs text-ui-muted">Arti setiap singkatan di layar, dalam bahasa sehari-hari.</p>
      </div>
      <button type="button" class="grid h-10 w-10 place-items-center rounded text-ui-muted hover:bg-ui-elevated hover:text-ui-hi" aria-label="Tutup kamus" @click="glossaryStore.closeKamus()">
        <X :size="18" />
      </button>
    </header>
    <label class="mx-4 mt-3 flex min-h-10 items-center searchbox gap-2 px-3">
      <Search :size="16" class="text-ui-muted" />
      <input ref="searchInput" v-model="query" class="w-full bg-transparent text-base text-ui-hi outline-none placeholder:text-ui-dimmed md:text-sm" placeholder="Cari istilah, mis. SSR" aria-label="Cari istilah" />
    </label>
    <dl class="mt-2 flex-1 overflow-y-auto px-4 pb-6">
      <div
        v-for="entry in entries"
        :key="entry.code"
        :data-kamus-code="entry.code"
        :class="cn('border-b border-ui-border py-3', entry.code === highlightedCode && 'rounded bg-ui-primary/15 px-3')"
      >
        <dt class="font-semibold text-ui-hi">{{ entry.code }} <span class="font-normal text-ui-muted">· {{ entry.term }}</span></dt>
        <dd class="mt-0.5 text-ui-text">{{ entry.meaning }}</dd>
      </div>
      <p v-if="!entries.length" class="py-8 text-center text-ui-muted">Tidak ada istilah yang cocok dengan “{{ query }}”.</p>
    </dl>
  </aside>
</template>
