<script setup lang="ts">
import { Check, Send } from 'lucide-vue-next'
import { EntityLink, useReadinessStore, type ReportCompliance } from '@/entities/readiness'
import { describeAge } from '@/shared/lib/date'
import { AppButton, StatusBadge } from '@/shared/ui'

/** Oldest report first. Late depots get a reminder button; an inactive operator account is named as the likely cause. */
defineProps<{ rows: ReportCompliance[] }>()

const readinessStore = useReadinessStore()
</script>

<template>
  <section class="panel" aria-labelledby="compliance-title" data-compliance>
    <h2 id="compliance-title" class="h-section">Kepatuhan laporan</h2>
    <p class="scope-label mt-1">Laporan dianggap terlambat setelah 24 jam. Terlama di atas.</p>
    <ul class="mt-4">
      <li v-for="row in rows" :key="row.depot.id" class="border-t border-ui-border py-3" :data-compliance-row="row.depot.id">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <EntityLink kind="depot" :id="row.depot.id" class="font-semibold text-ui-hi">{{ row.depot.name }}</EntityLink>
            <p class="text-xs text-ui-text">Laporan terakhir {{ describeAge(row.hoursAgo) }}<template v-if="row.operator"> · {{ row.operator.username }}</template></p>
          </div>
          <StatusBadge :status="row.isStale ? 'tidak-ada-data' : 'siap'" :label="row.isStale ? 'Terlambat' : 'Tepat waktu'" />
        </div>
        <p v-if="row.operator && !row.operator.isActive" class="mt-1 text-xs font-semibold text-ui-warning" data-inactive-operator>Akun operator nonaktif, aktifkan di daftar akun.</p>
        <template v-if="row.isStale">
          <p v-if="readinessStore.hasReminder(row.depot.id)" class="mt-2 flex items-center gap-1 text-xs text-ui-text" role="status"><Check :size="14" /> Pengingat terkirim</p>
          <AppButton v-else size="sm" class="mt-2" data-remind @click="readinessStore.sendReminder(row.depot.id)"><Send :size="14" /> Kirim pengingat</AppButton>
        </template>
      </li>
    </ul>
  </section>
</template>
