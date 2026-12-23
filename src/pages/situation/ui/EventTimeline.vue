<script setup lang="ts">
import { EntityLink, type SituationDay } from '@/entities/readiness'
import { formatTime } from '@/shared/lib/date'
import { StatusBadge } from '@/shared/ui'

/** Newest first, grouped by day. Each event links to the asset or depot it is about. */
defineProps<{ days: SituationDay[] }>()
</script>

<template>
  <section class="panel" aria-labelledby="timeline-title" data-timeline>
    <h2 id="timeline-title" class="h-section">Perubahan 7 hari terakhir</h2>
    <p class="scope-label mt-1">Alat yang menjadi tidak siap. Laporan yang terlambat ada di kartu wilayah.</p>
    <p v-if="!days.length" class="mt-4 text-ui-text">Tidak ada perubahan dalam 7 hari terakhir.</p>
    <section v-for="day in days" :key="day.label" class="mt-4" :aria-label="day.label">
      <h3 class="border-b border-ui-border-accented pb-1 text-sm font-semibold text-ui-hi">{{ day.label }}</h3>
      <ol>
        <li v-for="event in day.events" :key="event.id" class="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 border-b border-ui-border py-2" data-event>
          <span class="num text-xs text-ui-muted">{{ formatTime(event.at) }}</span>
          <div class="min-w-0">
            <StatusBadge :status="event.status" />
            <EntityLink :kind="event.target.kind" :id="event.target.id" class="mt-0.5 block font-semibold text-ui-hi">{{ event.title }}</EntityLink>
            <p class="text-ui-text">{{ event.detail }}</p>
          </div>
        </li>
      </ol>
    </section>
  </section>
</template>
