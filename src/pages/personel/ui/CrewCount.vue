<script setup lang="ts">
import { TriangleAlert, X } from 'lucide-vue-next'
import type { CrewCell } from '@/entities/readiness'

/** Ready crew for one role. Shortfalls get icon + colour + spoken text, never colour alone. */
defineProps<{ cell: CrewCell }>()
</script>

<template>
  <span v-if="cell.ready === null" class="text-ui-dimmed" title="Tidak berlaku untuk jenis kendaraan ini">–<span class="sr-only">tidak berlaku</span></span>
  <span
    v-else
    class="num inline-flex items-center gap-1"
    :class="{ 'text-ui-hi': cell.status === 'siap', 'font-semibold text-ui-warning': cell.status === 'terbatas', 'font-semibold text-ui-error': cell.status === 'tidak-siap' }"
    :data-crew-cell="cell.status"
  >
    <TriangleAlert v-if="cell.status === 'terbatas'" :size="13" aria-hidden="true" />
    <X v-if="cell.status === 'tidak-siap'" :size="13" :stroke-width="2.5" aria-hidden="true" />
    {{ cell.ready }}
    <span v-if="cell.status !== 'siap'" class="sr-only">, kurang dari {{ cell.needed }} kendaraan siap</span>
  </span>
</template>
