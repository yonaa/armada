<script setup lang="ts">
import { computed } from 'vue'
import { EntityLink, REASON_LABELS, type Asset, type AssetReport, type NotReadyReason } from '@/entities/readiness'
import { AppDropdown, ChipGroup } from '@/shared/ui'

/** One asset: Siap / Tidak siap, and why when not ready. Changed rows are marked so the operator can review before sending. */
const props = defineProps<{ asset: Asset }>()
const report = defineModel<AssetReport>({ required: true })

const statusOptions = [
  { value: 'siap' as const, label: 'Siap' },
  { value: 'tidak-siap' as const, label: 'Tidak siap' },
]

const reasonOptions = (Object.keys(REASON_LABELS) as NotReadyReason[]).map((reason) => ({ value: reason, label: REASON_LABELS[reason] }))

const isChanged = computed(() => report.value.status !== props.asset.status || report.value.reason !== props.asset.reason)

const status = computed({
  get: () => report.value.status,
  set: (nextStatus: Asset['status']) => {
    report.value = { ...report.value, status: nextStatus, reason: nextStatus === 'siap' ? null : (report.value.reason ?? props.asset.reason ?? 'perawatan') }
  },
})

const reason = computed({
  get: () => report.value.reason ?? 'perawatan',
  set: (nextReason: NotReadyReason) => {
    report.value = { ...report.value, reason: nextReason }
  },
})
</script>

<template>
  <li class="border-t border-ui-border py-3" :class="isChanged && 'rounded border-transparent bg-ui-primary/15 px-3'" :data-report-row="asset.id">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3">
      <span class="min-w-0">
        <EntityLink kind="asset" :id="asset.id" class="num font-semibold text-ui-hi">{{ asset.registration }}</EntityLink>
        <span class="text-ui-text"> · {{ asset.label }}</span>
      </span>
      <span v-if="isChanged" class="text-xs font-semibold text-ui-primary-ink" data-changed>Diubah</span>
    </div>
    <div class="mt-2 flex flex-wrap items-center gap-2">
      <ChipGroup v-model="status" :options="statusOptions" :label="`Status ${asset.registration}`" />
      <AppDropdown v-if="status === 'tidak-siap'" v-model="reason" :options="reasonOptions" label="Alasan:" title="Alasan tidak siap" />
    </div>
  </li>
</template>
