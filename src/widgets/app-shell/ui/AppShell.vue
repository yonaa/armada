<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { Info } from 'lucide-vue-next'
import { KamusPanel } from '@/features/browse-glossary'
import { useGlossaryStore } from '@/entities/glossary'
import { DEMO_NOTICE } from '@/shared/config'
import AppSidebar from './AppSidebar.vue'
import AppTopBar from './AppTopBar.vue'

const LazyKamusPanel = defineAsyncComponent(KamusPanel)

const { isKamusOpen } = storeToRefs(useGlossaryStore())
const isExpanded = ref(true)
const isDrawerOpen = ref(false)
</script>

<template>
  <div class="flex h-dvh">
    <AppSidebar :is-expanded="isExpanded" :is-drawer-open="isDrawerOpen" @toggle="isExpanded = !isExpanded" @close-drawer="isDrawerOpen = false" />
    <div class="flex min-w-0 flex-1 flex-col">
      <AppTopBar @open-menu="isDrawerOpen = true" />
      <p class="flex shrink-0 items-center gap-1.5 border-b border-ui-border bg-ui-elevated px-4 py-1 text-xs text-ui-text md:px-6" data-demo-notice>
        <Info :size="14" class="shrink-0" /> {{ DEMO_NOTICE }}
      </p>
      <slot />
    </div>
    <LazyKamusPanel v-if="isKamusOpen" />
  </div>
</template>
