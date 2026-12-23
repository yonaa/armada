<script setup lang="ts">
import { Clock, TriangleAlert, X } from 'lucide-vue-next'
import { EntityLink, type RegionBoard } from '@/entities/readiness'
import { percent } from '@/shared/lib/utils'
import { StatusBadge } from '@/shared/ui'

/** One region at a glance: overall, each category, late reports and open actions. Region name filters the app. */
defineProps<{ board: RegionBoard }>()
</script>

<template>
  <article class="border border-ui-border bg-ui-bg p-4" :data-region-board="board.region.id">
    <header class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <EntityLink kind="region" :id="board.region.id" class="font-semibold text-ui-hi">{{ board.region.name }}</EntityLink>
        <p class="num mt-1 text-ui-hi"><span class="text-2xl font-bold">{{ board.overall.ready }}</span> dari {{ board.overall.total }} siap</p>
      </div>
      <StatusBadge :status="board.status" />
    </header>

    <ul class="mt-3">
      <li v-for="entry in board.categories" :key="entry.category" class="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-2 border-t border-ui-border py-1.5">
        <a :href="`#/${entry.category}`" class="underline decoration-ui-border-accented underline-offset-2 hover:text-ui-primary-ink">{{ entry.name }}</a>
        <span class="flex h-2 bg-ui-accented" role="img" :aria-label="`${entry.count.ready} dari ${entry.count.total} siap`">
          <span :class="entry.status === 'siap' ? 'bg-ui-hi' : entry.status === 'terbatas' ? 'bg-ui-warning' : 'bg-ui-error'" :style="{ width: `${percent(entry.count.ready, entry.count.total)}%` }" />
        </span>
        <span class="num inline-flex items-center justify-end gap-1 text-xs" :class="entry.status === 'siap' ? 'text-ui-hi' : entry.status === 'terbatas' ? 'font-semibold text-ui-warning' : 'font-semibold text-ui-error'">
          <TriangleAlert v-if="entry.status === 'terbatas'" :size="12" aria-hidden="true" />
          <X v-if="entry.status === 'tidak-siap'" :size="12" aria-hidden="true" />
          {{ entry.count.ready }} / {{ entry.count.total }}
          <span v-if="entry.status !== 'siap'" class="sr-only">{{ entry.status === 'terbatas' ? 'terbatas' : 'tidak siap' }}</span>
        </span>
      </li>
    </ul>

    <p class="mt-3 text-xs text-ui-text">{{ board.actionCount }} hal perlu tindakan</p>
    <p v-for="depot in board.staleDepots" :key="depot.id" class="mt-1 flex items-center gap-1 text-xs text-ui-warning">
      <Clock :size="12" /> Laporan <EntityLink kind="depot" :id="depot.id">{{ depot.name }}</EntityLink> terlambat
    </p>
  </article>
</template>
