<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { CREW_RULE, CREW_STATUS_MEANINGS, StatusLegend, crewHeadline, crewRoleTotals, crewRows, useReadinessStore } from '@/entities/readiness'
import { PageFrame } from '@/widgets/page-frame'
import CrewCards from './CrewCards.vue'
import CrewRoleTotals from './CrewRoleTotals.vue'
import CrewTable from './CrewTable.vue'

/** Personel = trip crew readiness per division, measured against vehicle ready to fly. */
const { data, scopeContext } = storeToRefs(useReadinessStore())

const rows = computed(() => crewRows(data.value, scopeContext.value))
const totals = computed(() => crewRoleTotals(rows.value).filter((total) => total.needed || total.ready))
const headline = computed(() => crewHeadline(rows.value, scopeContext.value.label))
</script>

<template>
  <PageFrame title="Awak">
    <template #title>Awak kendaraan</template>

    <section class="mt-6" aria-label="Ringkasan" data-personel-page>
      <p class="headline max-w-[60ch] md:text-2xl" data-personel-headline>{{ headline.sentence }}</p>
      <p class="mt-1 max-w-[72ch] text-ui-text">{{ headline.detail }}</p>
      <p class="scope-label mt-1">Cakupan: awak siap di {{ rows.length }} divisi, {{ scopeContext.label }}. {{ CREW_RULE }}</p>

      <div class="mt-8 grid grid-cols-1 items-start gap-8 xl:grid-cols-5">
        <CrewRoleTotals class="xl:col-span-4" :totals="totals" />
        <StatusLegend :meanings="CREW_STATUS_MEANINGS" />
      </div>
    </section>

    <section class="mt-16" aria-labelledby="crew-unit-title">
      <h2 id="crew-unit-title" class="h-section">Per divisi</h2>
      <p class="scope-label mt-1">Angka = awak siap. Tanda peringatan bila kurang dari jumlah kendaraan siap berangkat; “–” = jabatan tidak berlaku.</p>
      <CrewTable class="mt-4 hidden md:block" :rows="rows" />
      <CrewCards class="mt-4 md:hidden" :rows="rows" />
    </section>
  </PageFrame>
</template>
