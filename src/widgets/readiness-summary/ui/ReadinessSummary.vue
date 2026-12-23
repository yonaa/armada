<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { GlossaryTerm } from '@/entities/glossary'
import { StatusLegend, useReadinessStore } from '@/entities/readiness'
import { useSessionStore } from '@/entities/session'
import { ScopeFilter } from '@/features/filter-scope'
import ActionList from './ActionList.vue'
import FreshnessNote from './FreshnessNote.vue'

/** One plain sentence first, then what to act on. Pimpinan reads the region; Operator Depo reads their own depot. */
const { overall, scopeContext, actions, vehicleSummary } = storeToRefs(useReadinessStore())
const { isOperator } = storeToRefs(useSessionStore())

const headline = computed(() => {
  const { ready, total, readyPercent } = overall.value

  if (isOperator.value) {
    return `${scopeContext.value.label} hari ini: ${ready} dari ${total} armada siap dipakai (${readyPercent}%).`
  }

  return `${ready} dari ${total} armada di ${scopeContext.value.label} siap dipakai (${readyPercent}%).`
})

const detail = computed(() =>
  isOperator.value
    ? `${actions.value.length} hal perlu ditindaklanjuti. ${vehicleSummary.value.sentence}`
    : `${vehicleSummary.value.sentence} Sisanya alat pendukung.`,
)
</script>

<template>
  <section class="mt-6" aria-labelledby="summary-title" data-summary>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 id="summary-title" class="text-base font-semibold text-ui-hi">Ringkasan kesiapan <GlossaryTerm code="Armada">armada</GlossaryTerm></h2>
      <ScopeFilter />
    </div>
    <p class="headline mt-3 max-w-[60ch] md:text-2xl" data-headline>{{ headline }}</p>
    <p class="mt-1 max-w-[72ch] text-ui-text" data-headline-detail>{{ detail }}</p>

    <div class="mt-8 grid grid-cols-1 items-start gap-8 xl:grid-cols-5">
      <ActionList class="xl:col-span-3" />
      <FreshnessNote />
      <StatusLegend />
    </div>
  </section>
</template>
