<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { Clock, TriangleAlert } from 'lucide-vue-next'
import { EntityLink, useReadinessStore } from '@/entities/readiness'
import { describeAge, formatDateTime, hoursBetween } from '@/shared/lib/date'

const { freshness, now } = storeToRefs(useReadinessStore())
</script>

<template>
  <section class="panel" aria-label="Kebaruan data" data-freshness>
    <h3 class="text-sm font-semibold text-ui-hi">Kebaruan data</h3>
    <p class="mt-2 flex gap-1.5 text-xs text-ui-text">
      <Clock :size="14" class="mt-0.5 shrink-0" />
      <span>Diperbarui {{ formatDateTime(freshness.latestReportAt) }} dari {{ freshness.depotCount }} depo.</span>
    </p>
    <div v-if="freshness.staleDepots.length" class="mt-2 rounded bg-ui-warning/15 px-3 py-2 text-xs text-ui-warning" role="status" data-stale-warning>
      <p class="flex items-center gap-1 font-semibold"><TriangleAlert :size="14" /> Laporan lebih dari 24 jam:</p>
      <ul class="mt-1">
        <li v-for="depot in freshness.staleDepots" :key="depot.id">
          <EntityLink kind="depot" :id="depot.id">{{ depot.name }}</EntityLink>, {{ describeAge(hoursBetween(depot.lastReportAt, now)) }}
        </li>
      </ul>
    </div>
    <p v-else class="mt-2 text-xs text-ui-text">Semua depo melapor dalam 24 jam terakhir.</p>
  </section>
</template>
