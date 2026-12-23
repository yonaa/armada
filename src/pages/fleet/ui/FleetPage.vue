<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { ChevronRight, RefreshCw } from 'lucide-vue-next'
import { GlossaryTerm } from '@/entities/glossary'
import { useReadinessStore } from '@/entities/readiness'
import { RoleSwitch } from '@/features/switch-role'
import { VehicleReadinessSection } from '@/widgets/vehicle-readiness'
import { DataDrawer } from '@/widgets/data-drawer'
import { MapPanel } from '@/widgets/map-panel'
import { ReadinessSummary } from '@/widgets/readiness-summary'
import { StrengthSummary } from '@/widgets/strength-summary'
import { AppButton } from '@/shared/ui'

const TripPlanTab = defineAsyncComponent(() => import('./TripPlanTab.vue'))
const TripActivityTab = defineAsyncComponent(() => import('./TripActivityTab.vue'))
const ReadinessRecordTab = defineAsyncComponent(() => import('./ReadinessRecordTab.vue'))
const SituationTab = defineAsyncComponent(() => import('./SituationTab.vue'))

const readinessStore = useReadinessStore()
const { isLoading, errorMessage, library } = storeToRefs(readinessStore)

const tabs = ['Kesiapan armada', 'Rencana keberangkatan', 'Realisasi keberangkatan', 'Rekaman', 'Situasi']
const activeTab = ref(tabs[0])

onMounted(() => {
  if (!library.value) {
    readinessStore.fetchLibrary()
  }
})
</script>

<template>
  <DataDrawer v-model:tab="activeTab" :tabs="tabs">
    <template #header>
      <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-4 pb-2 pt-3 md:px-6">
        <div class="min-w-0">
          <nav aria-label="Breadcrumb" class="flex items-center gap-1.5 text-xs text-ui-text">
            <a href="#/" class="hover:text-ui-hi">Beranda</a>
            <ChevronRight :size="14" class="text-ui-dimmed" />
            <span class="text-ui-primary-ink" aria-current="page">Kesiapan armada</span>
          </nav>
          <h1 class="mt-1 text-xl font-semibold text-ui-hi">Kesiapan <GlossaryTerm code="Armada">semua armada</GlossaryTerm></h1>
        </div>
        <RoleSwitch />
      </div>
    </template>

    <template #map="{ height }">
      <MapPanel :height="height" />
    </template>

    <div v-if="errorMessage" class="py-16 text-center" role="alert">
      <p class="text-ui-hi">{{ errorMessage }}</p>
      <AppButton class="mt-4" @click="readinessStore.fetchLibrary()"><RefreshCw :size="16" /> Coba lagi</AppButton>
    </div>
    <p v-else-if="isLoading && !library" class="py-16 text-center text-ui-muted" role="status">Memuat data kesiapan…</p>
    <template v-else-if="library">
      <template v-if="activeTab === tabs[0]">
        <ReadinessSummary />
        <VehicleReadinessSection />
        <StrengthSummary />
      </template>
      <TripPlanTab v-else-if="activeTab === tabs[1]" />
      <TripActivityTab v-else-if="activeTab === tabs[2]" />
      <ReadinessRecordTab v-else-if="activeTab === tabs[3]" />
      <SituationTab v-else />
    </template>
  </DataDrawer>
</template>
