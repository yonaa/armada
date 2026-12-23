<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  CATEGORIES, EntityLink, actionItems, countReady, resolveScope, statusFromCount, useReadinessStore, type Depot,
} from '@/entities/readiness'
import { describeAge, formatDateTime, hoursBetween } from '@/shared/lib/date'
import { StatusBadge } from '@/shared/ui'
import DetailFacts from './DetailFacts.vue'

const props = defineProps<{ depot: Depot }>()

const readinessStore = useReadinessStore()
const { data, now } = storeToRefs(readinessStore)

const region = computed(() => readinessStore.findRegion(props.depot.regionId)!)
const assets = computed(() => data.value.assets.filter((asset) => asset.depotId === props.depot.id))
const units = computed(() => data.value.units.filter((unit) => unit.depotId === props.depot.id))
const facilities = computed(() => data.value.facilities.filter((facility) => facility.depotId === props.depot.id))
const actions = computed(() => actionItems(data.value, resolveScope(data.value, props.depot.id), now.value))

const categoryRows = computed(() =>
  CATEGORIES.map((category) => ({ ...category, count: countReady(assets.value.filter((asset) => asset.category === category.category)) }))
    .filter((row) => row.count.total),
)

const facts = computed(() => [
  { label: 'Kode', value: props.depot.code },
  { label: 'Dekat kota', value: props.depot.city },
  { label: 'Tipe depo', value: `${props.depot.depotClass} (${{ A: 'utama', B: 'menengah', C: 'kecil' }[props.depot.depotClass]})` },
  { label: 'Laporan terakhir', value: `${formatDateTime(props.depot.lastReportAt)} (${describeAge(hoursBetween(props.depot.lastReportAt, now.value))})` },
])
</script>

<template>
  <div class="space-y-6">
    <p>Bagian dari <EntityLink kind="region" :id="region.id" class="font-semibold">{{ region.name }}</EntityLink> (ketuk untuk menampilkan wilayah ini).</p>
    <DetailFacts :facts="facts" />

    <section>
      <h3 class="font-semibold text-ui-hi">Armada di depo ini</h3>
      <ul class="mt-2">
        <li v-for="row in categoryRows" :key="row.category" class="flex items-center justify-between gap-2 border-t border-ui-border py-2">
          <span>{{ row.name }}: {{ row.count.ready }} dari {{ row.count.total }} siap</span>
          <StatusBadge :status="statusFromCount(row.count.ready, row.count.total)" />
        </li>
      </ul>
    </section>

    <section v-if="units.length">
      <h3 class="font-semibold text-ui-hi">Divisi</h3>
      <ul class="mt-2">
        <li v-for="unit in units" :key="unit.id" class="border-t border-ui-border py-2">
          <EntityLink kind="unit" :id="unit.id">{{ unit.name }}</EntityLink>
        </li>
      </ul>
    </section>

    <section>
      <h3 class="font-semibold text-ui-hi">Fasilitas operasi</h3>
      <ul class="mt-2">
        <li v-for="facility in facilities" :key="facility.id" class="flex items-center justify-between gap-2 border-t border-ui-border py-2">
          <span>{{ facility.note }}</span>
          <StatusBadge :status="facility.status" />
        </li>
      </ul>
    </section>

    <section>
      <h3 class="font-semibold text-ui-hi">Perlu tindakan ({{ actions.length }})</h3>
      <p v-if="!actions.length" class="mt-2 text-ui-text">Tidak ada tindakan untuk depo ini.</p>
      <ul class="mt-2">
        <li v-for="item in actions" :key="item.id" class="border-t border-ui-border py-2">
          <StatusBadge :status="item.status" />
          <p class="mt-1 font-semibold text-ui-hi">{{ item.title }}</p>
          <p class="text-ui-text">{{ item.detail }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>
