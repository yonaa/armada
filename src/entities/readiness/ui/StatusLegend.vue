<script setup lang="ts">
import { StatusBadge } from '@/shared/ui'
import { computed } from 'vue'
import { READY_FLOOR_PERCENT } from '../model/library.data'
import type { ReadinessStatus } from '../model/readiness.model'

/** Default meanings are for armada; pages with another rule (e.g. crew) pass their own. */
const props = defineProps<{ meanings?: Record<ReadinessStatus, string> }>()

const defaultRows = [
  { status: 'siap', meaning: `${READY_FLOOR_PERCENT}% atau lebih siap dipakai` },
  { status: 'terbatas', meaning: `Kurang dari ${READY_FLOOR_PERCENT}% siap dipakai` },
  { status: 'tidak-siap', meaning: 'Tidak ada yang siap dipakai' },
  { status: 'tidak-ada-data', meaning: 'Belum dilaporkan atau tidak berlaku' },
] as const

const rows = computed(() => (props.meanings ? defaultRows.map((row) => ({ ...row, meaning: props.meanings![row.status] })) : defaultRows))
</script>

<template>
  <section class="panel" aria-label="Arti status" data-status-legend>
    <h3 class="text-sm font-semibold text-ui-hi">Arti status</h3>
    <dl class="mt-2 space-y-2">
      <div v-for="row in rows" :key="row.status">
        <dt><StatusBadge :status="row.status" /></dt>
        <dd class="mt-0.5 text-xs text-ui-text">{{ row.meaning }}</dd>
      </div>
    </dl>
  </section>
</template>
