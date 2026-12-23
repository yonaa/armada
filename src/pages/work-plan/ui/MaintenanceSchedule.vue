<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'
import { EntityLink, type MaintenanceWeek } from '@/entities/readiness'
import { formatShortDate } from '@/shared/lib/date'
import { StatusBadge } from '@/shared/ui'

/** Scheduled maintenance by week; the first week is open, later weeks fold (native details, keyboard-ready). */
defineProps<{ weeks: MaintenanceWeek[]; windowDays: number }>()
</script>

<template>
  <section aria-labelledby="schedule-title" data-maintenance-schedule>
    <h2 id="schedule-title" class="h-section">Jadwal perawatan</h2>
    <p class="scope-label mt-1">Perawatan berkala yang jatuh tempo dalam {{ windowDays }} hari, per pekan mulai hari ini.</p>
    <p v-if="!weeks.length" class="mt-4 text-ui-text">Tidak ada perawatan terjadwal dalam {{ windowDays }} hari.</p>
    <details v-for="(week, weekIndex) in weeks" :key="week.index" class="group mt-3 rounded-card bg-ui-bg" :open="weekIndex === 0" data-week>
      <summary class="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-card px-4 py-2 text-ui-hi [&::-webkit-details-marker]:hidden">
        <ChevronDown :size="16" class="shrink-0 text-ui-muted transition-transform group-open:rotate-180" aria-hidden="true" />
        <span class="flex-1 font-semibold">{{ week.label }}</span>
        <span class="num shrink-0 text-sm">{{ week.items.length }} alat</span>
      </summary>
      <ul class="px-4 pb-2">
        <li v-for="item in week.items" :key="item.asset.id" class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 border-t border-ui-border py-2" data-week-item>
          <span class="min-w-0">
            <EntityLink kind="asset" :id="item.asset.id" class="num font-semibold text-ui-hi">{{ item.asset.registration }}</EntityLink>
            <span class="text-ui-text"> · {{ item.asset.label }}</span>
          </span>
          <span class="num text-right text-ui-hi">{{ formatShortDate(item.asset.nextMaintenanceAt) }}</span>
          <span class="text-xs text-ui-text">
            {{ item.categoryName }} · <EntityLink kind="depot" :id="item.depot.id">{{ item.depot.name }}</EntityLink>
          </span>
          <span class="text-right">
            <StatusBadge v-if="item.asset.status !== 'siap'" status="tidak-siap" />
            <span v-else class="text-xs text-ui-muted">{{ item.daysUntil }} hari lagi</span>
          </span>
        </li>
      </ul>
    </details>
  </section>
</template>
