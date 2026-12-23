<script setup lang="ts">
import { computed, defineAsyncComponent, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useReadinessStore } from '@/entities/readiness'
import { AppShell } from '@/widgets/app-shell'
import { EntityDetailPanel } from '@/widgets/entity-detail'
import { TITLE, VERSION, navigationLabel } from '@/shared/config'
import { useHashRoute } from '@/shared/lib/useHashRoute'
import { ROUTES } from './routes'

const LazyEntityDetailPanel = defineAsyncComponent(EntityDetailPanel)

const { selected } = storeToRefs(useReadinessStore())
const currentPath = useHashRoute()
const route = computed(() => ROUTES[currentPath.value] ?? ROUTES[''])

watchEffect(() => {
  document.title = `${TITLE} ${VERSION} – ${navigationLabel(currentPath.value)}`
})
</script>

<template>
  <AppShell>
    <component :is="route.component" :key="currentPath" v-bind="route.props" />
  </AppShell>
  <LazyEntityDetailPanel v-if="selected" />
</template>
