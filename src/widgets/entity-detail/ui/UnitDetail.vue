<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { CREW_ROLES, EntityLink, REASON_LABELS, countReady, statusFromCount, unitReasonSummary, useReadinessStore, type Unit } from '@/entities/readiness'
import { daysBetween } from '@/shared/lib/date'
import { StatusBadge } from '@/shared/ui'
import DetailFacts from './DetailFacts.vue'

const props = defineProps<{ unit: Unit }>()

const readinessStore = useReadinessStore()
const { data, now } = storeToRefs(readinessStore)

const depot = computed(() => readinessStore.findDepot(props.unit.depotId)!)
const typeLabel = computed(() => data.value.vehicleTypes.find((type) => type.id === props.unit.vehicleTypeId)!.label)
const assets = computed(() => data.value.assets.filter((asset) => asset.unitId === props.unit.id))
const count = computed(() => countReady(assets.value))
const reasons = computed(() => unitReasonSummary(data.value, props.unit.id))

const crew = computed(() =>
  CREW_ROLES.map((crewRole) => ({
    label: crewRole.label,
    value: data.value.crew.find((entry) => entry.unitId === props.unit.id && entry.role === crewRole.role)?.ready ?? null,
  })).filter((entry) => entry.value !== null),
)

const facts = computed(() => [
  { label: 'Jenis kendaraan', value: typeLabel.value },
  { label: 'Siap berangkat', value: `${count.value.ready} dari ${count.value.total} (${count.value.readyPercent}%)` },
  { label: 'Tidak siap', value: reasons.value || 'tidak ada' },
  ...crew.value.map((entry) => ({ label: `${entry.label} siap`, value: String(entry.value) })),
])
</script>

<template>
  <div class="space-y-6">
    <p class="flex flex-wrap items-center gap-2">
      <StatusBadge :status="statusFromCount(count.ready, count.total)" />
      <span>Ditempatkan di <EntityLink kind="depot" :id="depot.id" class="font-semibold">{{ depot.name }}</EntityLink></span>
    </p>
    <DetailFacts :facts="facts" />

    <section>
      <h3 class="font-semibold text-ui-hi">Kendaraan ({{ assets.length }})</h3>
      <ul class="mt-2">
        <li v-for="asset in assets" :key="asset.id" class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 border-t border-ui-border py-2" data-unit-asset>
          <EntityLink kind="asset" :id="asset.id" class="num font-semibold text-ui-hi">{{ asset.registration }}</EntityLink>
          <StatusBadge :status="asset.status" />
          <span class="col-span-2 text-xs text-ui-text">
            <template v-if="asset.reason">{{ REASON_LABELS[asset.reason] }} sejak {{ daysBetween(asset.notReadySince!, now) }} hari · </template>
            posisi {{ readinessStore.findDepot(asset.positionDepotId)?.name }}
          </span>
        </li>
      </ul>
    </section>
  </div>
</template>
