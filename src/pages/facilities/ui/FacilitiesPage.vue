<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { StatusLegend, facilityHeadline, facilityKindTotals, facilityRows, useReadinessStore } from '@/entities/readiness'
import { PageFrame } from '@/widgets/page-frame'
import FacilityDepotList from './FacilityDepotList.vue'
import FacilityKindTotals from './FacilityKindTotals.vue'

const { data, scopeContext } = storeToRefs(useReadinessStore())

const rows = computed(() => facilityRows(data.value, scopeContext.value))
const totals = computed(() => facilityKindTotals(rows.value))
const headline = computed(() => facilityHeadline(rows.value, scopeContext.value.label))

const meanings = {
  siap: 'Berfungsi normal',
  terbatas: 'Berfungsi sebagian, operasi dibatasi',
  'tidak-siap': 'Tidak berfungsi, perlu perbaikan',
  'tidak-ada-data': 'Belum dilaporkan',
}
</script>

<template>
  <PageFrame title="Fasilitas operasi">
    <section class="mt-6" aria-label="Ringkasan" data-facilities-page>
      <p class="headline max-w-[60ch] md:text-2xl" data-facility-headline>{{ headline.sentence }}</p>
      <p class="mt-1 max-w-[72ch] text-ui-text" data-facility-detail>{{ headline.detail }}</p>
      <p class="scope-label mt-1">Cakupan: bengkel, bahan bakar, area muat dan ruang tunggu di {{ rows.length }} depo, {{ scopeContext.label }}.</p>

      <div class="mt-8 grid grid-cols-1 items-start gap-8 xl:grid-cols-5">
        <FacilityKindTotals class="xl:col-span-3" :totals="totals" />
        <div class="hidden xl:block" />
        <StatusLegend :meanings="meanings" />
      </div>
    </section>

    <FacilityDepotList :rows="rows" />
  </PageFrame>
</template>
