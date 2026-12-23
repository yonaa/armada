<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { CATEGORIES, EntityLink, assetRows, filterAssetRows, useReadinessStore, type AssetCategory, type AssetFilter } from '@/entities/readiness'
import { formatShortDate } from '@/shared/lib/date'
import { ChipGroup, StatusBadge } from '@/shared/ui'

/** Every asset of one category. Defaults to the ones needing attention; each name opens its detail. */
const props = defineProps<{ category: AssetCategory }>()

const { data, scopeContext, now } = storeToRefs(useReadinessStore())
const definition = computed(() => CATEGORIES.find((candidate) => candidate.category === props.category)!)
const rows = computed(() => assetRows(data.value, scopeContext.value, props.category, now.value))
const filter = ref<AssetFilter>('perlu-perhatian')
const visibleRows = computed(() => filterAssetRows(rows.value, filter.value))

const filterOptions = computed(() =>
  (['perlu-perhatian', 'siap', 'semua'] as const).map((value) => ({
    value,
    label: { 'perlu-perhatian': 'Perlu perhatian', siap: 'Siap', semua: 'Semua' }[value],
    count: filterAssetRows(rows.value, value).length,
  })),
)

/** Support equipment stays at its depot and belongs to no division. */
const isVehicle = computed(() => props.category !== 'alat')
</script>

<template>
  <section class="mt-16" aria-labelledby="register-title" data-asset-register>
    <h2 id="register-title" class="h-section">Daftar {{ definition.noun }}</h2>
    <p class="scope-label mt-1">Cakupan: {{ rows.length }} {{ definition.noun }} di {{ scopeContext.label }}. Ketuk nomor registrasi untuk rincian.</p>
    <ChipGroup v-model="filter" class="mt-4" :options="filterOptions" label="Saring status" />

    <p v-if="!visibleRows.length" class="mt-6 text-ui-text" data-register-empty>Tidak ada {{ definition.noun }} dengan status ini.</p>

    <div v-else class="scroll-x mt-4 hidden md:block">
      <table class="tbl">
        <thead>
          <tr>
            <th>Registrasi</th>
            <th>Jenis</th>
            <th v-if="isVehicle">Divisi</th>
            <th>Depo</th>
            <th v-if="isVehicle">Posisi</th>
            <th>Status</th>
            <th>Keterangan</th>
            <th>Perawatan berikutnya</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in visibleRows" :key="row.asset.id" data-register-row>
            <td><EntityLink kind="asset" :id="row.asset.id" class="num font-semibold text-ui-hi">{{ row.asset.registration }}</EntityLink></td>
            <td>{{ row.asset.label }}</td>
            <td v-if="isVehicle">
              <EntityLink v-if="row.unit" kind="unit" :id="row.unit.id">{{ row.unit.name }}</EntityLink>
            </td>
            <td><EntityLink kind="depot" :id="row.depot.id">{{ row.depot.name }}</EntityLink></td>
            <td v-if="isVehicle">
              <EntityLink v-if="row.position.id !== row.depot.id" kind="depot" :id="row.position.id">{{ row.position.name }}</EntityLink>
              <span v-else class="text-ui-muted">di depo</span>
            </td>
            <td><StatusBadge :status="row.status" /></td>
            <td>{{ row.note }}</td>
            <td class="num whitespace-nowrap">{{ formatShortDate(row.asset.nextMaintenanceAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="mt-4 md:hidden">
      <li v-for="row in visibleRows" :key="row.asset.id" class="border-b border-ui-border py-3" data-register-card>
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <EntityLink kind="asset" :id="row.asset.id" class="num font-semibold text-ui-hi">{{ row.asset.registration }}</EntityLink>
            <p class="text-ui-text">
              {{ row.asset.label }}
              <template v-if="row.unit"> · <EntityLink kind="unit" :id="row.unit.id">{{ row.unit.name }}</EntityLink></template>
            </p>
          </div>
          <StatusBadge :status="row.status" />
        </div>
        <p class="mt-1 text-xs text-ui-text">
          <EntityLink kind="depot" :id="row.depot.id">{{ row.depot.name }}</EntityLink>
          <template v-if="row.note"> · {{ row.note }}</template>
        </p>
      </li>
    </ul>
  </section>
</template>
