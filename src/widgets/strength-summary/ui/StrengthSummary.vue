<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useReadinessStore } from '@/entities/readiness'
import { useSessionStore } from '@/entities/session'
import { AppButton } from '@/shared/ui'
import KpiCard from './KpiCard.vue'
import StrengthTable from './StrengthTable.vue'

/** Cards and tables I–V come from the same scoped asset list, so the numbers always match. */
const { categories, scopeContext } = storeToRefs(useReadinessStore())
const { isOperator } = storeToRefs(useSessionStore())
const isShowingTables = ref(false)
</script>

<template>
  <section class="mt-16" aria-labelledby="strength-title" data-strength-section>
    <h2 id="strength-title" class="h-section">Kekuatan per jenis armada</h2>
    <p class="scope-label mt-1">Cakupan: semua armada di {{ scopeContext.label }}, dihitung dari data tiap alat.</p>

    <div class="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-3 xl:grid-cols-5">
      <KpiCard v-for="summary in categories" :key="summary.category" :summary="summary" />
    </div>

    <AppButton v-if="isOperator" class="mt-6" :aria-expanded="isShowingTables" data-strength-toggle @click="isShowingTables = !isShowingTables">
      {{ isShowingTables ? 'Sembunyikan rincian per jenis' : 'Lihat rincian per jenis' }}
    </AppButton>

    <div v-if="!isOperator || isShowingTables" class="mb-16 mt-8 grid grid-cols-1 items-start gap-6 sm:grid-cols-3 xl:grid-cols-5">
      <StrengthTable v-for="summary in categories" :key="summary.category" :summary="summary" />
    </div>
  </section>
</template>
