<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { ChevronRight, RefreshCw } from 'lucide-vue-next'
import { useReadinessStore } from '@/entities/readiness'
import { ScopeFilter } from '@/features/filter-scope'
import { AppButton } from '@/shared/ui'

/** Scrolling page with breadcrumb, title, optional region filter and the shared loading / error states. */
withDefaults(defineProps<{ title: string; hasScopeFilter?: boolean }>(), { hasScopeFilter: true })

const readinessStore = useReadinessStore()
const { isLoading, errorMessage, library } = storeToRefs(readinessStore)

onMounted(() => {
  if (!library.value) {
    readinessStore.fetchLibrary()
  }
})
</script>

<template>
  <main class="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden" data-page-frame>
    <div class="px-4 pb-16 pt-3 md:px-6">
      <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div class="min-w-0">
          <nav aria-label="Breadcrumb" class="flex items-center gap-1.5 text-xs text-ui-text">
            <a href="#/" class="hover:text-ui-hi">Beranda</a>
            <ChevronRight :size="14" class="text-ui-dimmed" />
            <span class="text-ui-primary-ink" aria-current="page">{{ title }}</span>
          </nav>
          <h1 class="mt-1 text-xl font-semibold text-ui-hi"><slot name="title">{{ title }}</slot></h1>
        </div>
        <ScopeFilter v-if="hasScopeFilter" />
      </div>

      <div v-if="errorMessage" class="py-16 text-center" role="alert">
        <p class="text-ui-hi">{{ errorMessage }}</p>
        <AppButton class="mt-4" @click="readinessStore.fetchLibrary()"><RefreshCw :size="16" /> Coba lagi</AppButton>
      </div>
      <p v-else-if="isLoading && !library" class="py-16 text-center text-ui-muted" role="status">Memuat data…</p>
      <slot v-else-if="library" />
    </div>
  </main>
</template>
