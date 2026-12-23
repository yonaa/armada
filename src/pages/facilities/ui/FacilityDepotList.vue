<script setup lang="ts">
import { computed, ref } from 'vue'
import { EntityLink, FACILITY_KINDS, type FacilityDepotRow } from '@/entities/readiness'
import { ChipGroup, StatusBadge } from '@/shared/ui'

/** Depots × facilities. Starts on depots needing attention; depot and region names are tappable. */
const props = defineProps<{ rows: FacilityDepotRow[] }>()

const filter = ref<'perlu-perhatian' | 'semua'>('perlu-perhatian')
const needing = computed(() => props.rows.filter((row) => row.status !== 'siap'))
const visibleRows = computed(() => (filter.value === 'semua' ? props.rows : needing.value))

const options = computed(() => [
  { value: 'perlu-perhatian' as const, label: 'Perlu perhatian', count: needing.value.length },
  { value: 'semua' as const, label: 'Semua', count: props.rows.length },
])
</script>

<template>
  <section class="mt-16" aria-labelledby="facility-base-title">
    <h2 id="facility-base-title" class="h-section">Per depo</h2>
    <p class="scope-label mt-1">Depo dengan fasilitas mati di atas. Ketuk nama depo untuk rinciannya.</p>
    <ChipGroup v-model="filter" class="mt-4" :options="options" label="Saring depo" />

    <p v-if="!visibleRows.length" class="mt-6 text-ui-text">Semua fasilitas berfungsi normal.</p>

    <div v-else class="scroll-x mt-4 hidden md:block">
      <table class="tbl">
        <thead>
          <tr>
            <th>Depo</th>
            <th>Wilayah</th>
            <th v-for="kind in FACILITY_KINDS" :key="kind.kind">{{ kind.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in visibleRows" :key="row.depot.id" :data-facility-row="row.depot.id">
            <td><EntityLink kind="depot" :id="row.depot.id" class="font-semibold text-ui-hi">{{ row.depot.name }}</EntityLink></td>
            <td><EntityLink kind="region" :id="row.region.id">{{ row.region.shortName }}</EntityLink></td>
            <td v-for="facility in row.facilities" :key="facility.id"><StatusBadge :status="facility.status" :title="facility.note" /></td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="mt-4 md:hidden">
      <li v-for="row in visibleRows" :key="row.depot.id" class="border-b border-ui-border py-3" data-facility-card>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <EntityLink kind="depot" :id="row.depot.id" class="font-semibold text-ui-hi">{{ row.depot.name }}</EntityLink>
            <p class="text-xs"><EntityLink kind="region" :id="row.region.id">{{ row.region.shortName }}</EntityLink></p>
          </div>
          <StatusBadge :status="row.status" />
        </div>
        <ul class="mt-1">
          <li v-for="facility in row.facilities" :key="facility.id" class="flex items-center justify-between gap-2 border-t border-ui-border py-1">
            <span class="min-w-0">{{ FACILITY_KINDS.find((kind) => kind.kind === facility.kind)?.label }}</span>
            <StatusBadge :status="facility.status" />
          </li>
        </ul>
      </li>
    </ul>
  </section>
</template>
