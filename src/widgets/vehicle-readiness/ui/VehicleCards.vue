<script setup lang="ts">
import { Clock } from 'lucide-vue-next'
import { EntityLink, READY_TARGET_PERCENT, type VehicleGroup } from '@/entities/readiness'
import { describeAge, hoursBetween } from '@/shared/lib/date'
import { BulletBar, StatusBadge } from '@/shared/ui'

/** Phone layout: one card per division, no sideways scrolling. */
defineProps<{ groups: VehicleGroup[]; now: string }>()
</script>

<template>
  <div class="space-y-6">
    <section v-for="group in groups" :key="group.region.id" :aria-label="group.region.name">
      <h3 class="flex items-baseline justify-between gap-2 border-b border-ui-border-accented pb-1 font-semibold text-ui-hi">
        <EntityLink kind="region" :id="group.region.id">{{ group.region.name }}</EntityLink>
        <span class="num shrink-0 text-sm font-normal">{{ group.count.ready }} dari {{ group.count.total }} siap</span>
      </h3>
      <article v-for="row in group.rows" :key="row.unit.id" class="border-b border-ui-border py-3">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <EntityLink kind="unit" :id="row.unit.id" class="font-semibold text-ui-hi">{{ row.unit.name }}</EntityLink>
            <p class="text-ui-text">{{ row.typeLabel }}</p>
          </div>
          <StatusBadge :status="row.status" />
        </div>
        <div class="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <BulletBar :value="row.count.ready" :total="row.count.total" :target="READY_TARGET_PERCENT" :label="`${row.count.ready} dari ${row.count.total} siap, target ${READY_TARGET_PERCENT}%`" />
          <span class="num text-sm text-ui-hi">{{ row.count.ready }} / {{ row.count.total }}</span>
        </div>
        <p class="mt-1 text-xs text-ui-text">
          <EntityLink kind="depot" :id="row.depot.id">{{ row.depot.name }}</EntityLink>
          <span v-if="row.isStale" class="ml-1 inline-flex items-center gap-1 text-ui-warning"><Clock :size="12" /> laporan {{ describeAge(hoursBetween(row.depot.lastReportAt, now)) }}</span>
        </p>
      </article>
    </section>
  </div>
</template>
