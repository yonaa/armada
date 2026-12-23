<script setup lang="ts">
import { GlossaryTerm } from '@/entities/glossary'
import type { CategorySummary } from '@/entities/readiness'
import { percent } from '@/shared/lib/utils'
import { StatusBadge } from '@/shared/ui'

/** Kuat = Siap (S) + Tidak siap (T/S) per row; total row is summed from the same rows. */
defineProps<{ summary: CategorySummary }>()
</script>

<template>
  <table class="tbl num" :data-strength="summary.category">
    <caption class="pb-2 text-left text-sm font-semibold text-ui-hi">{{ summary.number }}. {{ summary.name }}</caption>
    <thead>
      <tr>
        <th>Jenis</th>
        <th class="r"><GlossaryTerm code="Kuat" /></th>
        <th class="r"><GlossaryTerm code="S" /></th>
        <th class="r"><GlossaryTerm code="T/S" /></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in summary.rows" :key="row.label">
        <td class="w-full">
          {{ row.label }}
          <StatusBadge v-if="row.status !== 'siap'" :status="row.status" class="mt-1 flex w-fit" />
          <span class="mt-1 flex h-1 bg-ui-accented" role="img" :aria-label="`${row.count.ready} dari ${row.count.total} siap`">
            <span class="bg-ui-hi" :style="{ width: `${percent(row.count.ready, row.count.total)}%` }" />
          </span>
        </td>
        <td class="r">{{ row.count.total }}</td>
        <td class="r">{{ row.count.ready }}</td>
        <td class="r">{{ row.count.notReady }}</td>
      </tr>
    </tbody>
    <tfoot>
      <tr class="border-t-2 border-ui-hi font-semibold text-ui-hi">
        <td class="px-2 py-1.5">Jumlah</td>
        <td class="r px-2" data-strength-total>{{ summary.count.total }}</td>
        <td class="r px-2">{{ summary.count.ready }}</td>
        <td class="r px-2">{{ summary.count.notReady }}</td>
      </tr>
    </tfoot>
  </table>
</template>
