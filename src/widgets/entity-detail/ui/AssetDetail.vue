<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { EntityLink, REASON_LABELS, useReadinessStore, type Asset } from '@/entities/readiness'
import { daysBetween, formatDate } from '@/shared/lib/date'
import { StatusBadge } from '@/shared/ui'
import DetailFacts from './DetailFacts.vue'

const props = defineProps<{ asset: Asset }>()

const readinessStore = useReadinessStore()
const { now } = storeToRefs(readinessStore)

const depot = computed(() => readinessStore.findDepot(props.asset.depotId)!)
const unit = computed(() => (props.asset.unitId ? readinessStore.findUnit(props.asset.unitId) : undefined))

const facts = computed(() => {
  const asset = props.asset
  const rows = [
    { label: 'Nomor registrasi', value: asset.registration },
    { label: 'Jenis', value: asset.label },
    { label: 'Posisi saat ini', value: readinessStore.findDepot(asset.positionDepotId)?.name ?? '-' },
  ]

  if (asset.reason && asset.notReadySince) {
    rows.push({ label: 'Alasan tidak siap', value: REASON_LABELS[asset.reason] })
    rows.push({ label: 'Tidak siap sejak', value: `${formatDate(asset.notReadySince)} (${daysBetween(asset.notReadySince, now.value)} hari)` })
  }

  rows.push({ label: 'Perawatan terakhir', value: formatDate(asset.lastMaintenanceAt) })
  rows.push({ label: 'Perawatan berikutnya', value: formatDate(asset.nextMaintenanceAt) })

  return rows
})
</script>

<template>
  <div class="space-y-6">
    <p class="flex flex-wrap items-center gap-2">
      <StatusBadge :status="asset.status" />
      <span v-if="unit">Milik <EntityLink kind="unit" :id="unit.id" class="font-semibold">{{ unit.name }}</EntityLink>,</span>
      <span>depo induk <EntityLink kind="depot" :id="depot.id" class="font-semibold">{{ depot.name }}</EntityLink></span>
    </p>
    <DetailFacts :facts="facts" />
  </div>
</template>
