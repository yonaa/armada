<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { GlossaryTerm } from '@/entities/glossary'
import {
  ACHIEVEMENT_TARGET_PERCENT,
  ACTIVITY_STATUS_LABELS,
  CANCEL_REASONS,
  EntityLink,
  activityWeekTotals,
  cancelReasonCounts,
  cancelledTripRows,
  tripActivityHeadline,
  tripActivityRows,
  completedWeeks,
  formatHours,
  useReadinessStore,
  type ActivityStatus,
  type CancelReason,
} from '@/entities/readiness'
import { formatShortDate, formatTime } from '@/shared/lib/date'
import { cn, percent } from '@/shared/lib/utils'
import { AppButton, BulletBar, ChipGroup, StatusBadge, type BadgeStatus } from '@/shared/ui'

/** What was completed in the last four finished weeks against the plan, and every trip that did not happen. */
const PAGE_SIZE = 20

const { data, scopeContext, now } = storeToRefs(useReadinessStore())

const weeks = computed(() => completedWeeks(now.value))
const selectedWeek = ref<string | null>(null)
const activeWeeks = computed(() => (selectedWeek.value ? weeks.value.filter((week) => week.weekStart === selectedWeek.value) : weeks.value))

const weekTotals = computed(() => activityWeekTotals(data.value, scopeContext.value, weeks.value))
const rows = computed(() => tripActivityRows(data.value, scopeContext.value, activeWeeks.value))
const cancelled = computed(() => cancelledTripRows(data.value, scopeContext.value, activeWeeks.value))
const headline = computed(() => tripActivityHeadline(rows.value, cancelled.value, scopeContext.value.label))

const reason = ref<CancelReason | 'semua'>('semua')
const visibleCount = ref(PAGE_SIZE)
const filteredCancelled = computed(() => (reason.value === 'semua' ? cancelled.value : cancelled.value.filter((row) => row.trip.reason === reason.value)))

watch([reason, selectedWeek], () => (visibleCount.value = PAGE_SIZE))

const reasonOptions = computed(() => {
  const counts = cancelReasonCounts(cancelled.value)

  return [{ value: 'semua' as const, label: 'Semua alasan', count: cancelled.value.length }, ...CANCEL_REASONS.map((entry) => ({ value: entry.reason, label: entry.label, count: counts[entry.reason] }))]
})

const badgeStatus: Record<ActivityStatus, BadgeStatus> = { sesuai: 'siap', 'di-bawah': 'terbatas', dibatalkan: 'tidak-siap' }
</script>

<template>
  <div class="pb-8 pt-6" data-trip-activity>
    <p class="headline max-w-[60ch]" data-trip-activity-headline>{{ headline.sentence }}</p>
    <p class="mt-1 max-w-[72ch] text-ui-text">{{ headline.detail }}</p>
    <p class="scope-label mt-1 max-w-[72ch]">
      <GlossaryTerm code="Realisasi" /> 4 pekan terakhir yang sudah selesai. Sesuai rencana bila {{ ACHIEVEMENT_TARGET_PERCENT }}% atau lebih
      <GlossaryTerm code="Perjalanan">perjalanan</GlossaryTerm> terlaksana (garis oranye).
    </p>

    <section class="panel mt-8 max-w-3xl" aria-labelledby="activity-weeks-title">
      <h2 id="activity-weeks-title" class="h-section">Terlaksana per pekan</h2>
      <p class="scope-label mt-1">Ketuk pekan untuk melihat pekan itu saja.</p>
      <ul class="mt-3">
        <li v-for="week in weekTotals" :key="week.weekStart">
          <button
            type="button"
            :aria-pressed="selectedWeek === week.weekStart"
            :class="cn('grid w-full grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded px-2 py-2 text-left hover:bg-ui-elevated sm:grid-cols-[10rem_minmax(0,1fr)_10rem]', selectedWeek === week.weekStart && 'bg-ui-primary/15')"
            :data-activity-week="week.weekStart"
            @click="selectedWeek = selectedWeek === week.weekStart ? null : week.weekStart"
          >
            <span class="num text-xs font-semibold text-ui-hi">{{ week.label }}</span>
            <BulletBar :value="week.completed" :total="week.planned" :target="ACHIEVEMENT_TARGET_PERCENT" :label="`${week.completed} dari ${week.planned} perjalanan terlaksana`" />
            <span class="num col-start-2 text-xs text-ui-text sm:col-start-3 sm:text-right"><span class="font-semibold text-ui-hi">{{ week.completed }} / {{ week.planned }}</span> perjalanan ({{ percent(week.completed, week.planned) }}%)</span>
          </button>
        </li>
      </ul>
    </section>

    <section class="panel mt-12" aria-labelledby="activity-units-title">
      <h2 id="activity-units-title" class="h-section">Capaian per divisi</h2>
      <p class="scope-label mt-1">Capaian terendah di atas. Ketuk nama divisi atau depo untuk rinciannya.</p>
      <ul class="mt-3">
        <li
          v-for="row in rows"
          :key="row.unit.id"
          class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t border-ui-border py-3 md:grid-cols-[12rem_minmax(0,1fr)_18rem_9.5rem]"
          :data-activity-unit="row.unit.id"
          :data-activity-status="row.status"
        >
          <div class="min-w-0">
            <EntityLink kind="unit" :id="row.unit.id" class="font-semibold text-ui-hi">{{ row.unit.name }}</EntityLink>
            <p class="text-xs text-ui-text">{{ row.typeLabel }} · <EntityLink kind="depot" :id="row.depot.id">{{ row.depot.name }}</EntityLink></p>
          </div>
          <StatusBadge class="justify-self-end md:order-last" :status="badgeStatus[row.status]" :label="ACTIVITY_STATUS_LABELS[row.status]" />
          <BulletBar class="col-span-2 md:col-span-1" :value="row.completedTrips" :total="row.plannedTrips" :target="ACHIEVEMENT_TARGET_PERCENT" :label="`${row.achievementPercent}% perjalanan terlaksana`" />
          <p class="num col-span-2 text-xs text-ui-text md:col-span-1">
            <span class="font-semibold text-ui-hi" data-achievement>{{ row.achievementPercent }}%</span> · {{ row.completedTrips }}/{{ row.plannedTrips }} perjalanan · {{ formatHours(row.completedHours) }} dari {{ formatHours(row.plannedHours) }}
            <span v-if="row.cancelled || row.aborted" class="block">{{ row.cancelled }} batal, {{ row.aborted }} berhenti di jalan</span>
          </p>
        </li>
      </ul>
    </section>

    <section class="panel mt-12 max-w-4xl" aria-labelledby="cancelled-title">
      <h2 id="cancelled-title" class="h-section">Perjalanan batal</h2>
      <p class="scope-label mt-1">Batal = tidak jadi berangkat; berhenti di jalan = kembali sebelum sampai tujuan. Izin berangkat termasuk alasan.</p>
      <ChipGroup v-model="reason" class="mt-4" :options="reasonOptions" label="Saring menurut alasan" data-cancel-reason />
      <p v-if="!filteredCancelled.length" class="mt-6 text-ui-text">Tidak ada perjalanan batal dengan saringan ini.</p>
      <ol class="mt-3">
        <li v-for="row in filteredCancelled.slice(0, visibleCount)" :key="row.trip.id" class="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 border-b border-ui-border py-2" data-cancelled-trip>
          <span class="num text-xs text-ui-muted">{{ formatShortDate(row.trip.at) }}<br />{{ formatTime(row.trip.at) }}</span>
          <div class="min-w-0">
            <StatusBadge status="tidak-siap" :label="row.trip.isAborted ? 'Berhenti di jalan' : 'Dibatalkan'" />
            <p class="mt-0.5">
              <EntityLink kind="asset" :id="row.asset.id" class="num font-semibold text-ui-hi">{{ row.asset.registration }}</EntityLink>
              <span class="text-ui-text"> · {{ row.serviceLabel }} · </span>
              <EntityLink kind="unit" :id="row.unit.id">{{ row.unit.name }}</EntityLink>
            </p>
            <p class="text-ui-text">Alasan: {{ row.reasonLabel }}</p>
          </div>
        </li>
      </ol>
      <AppButton v-if="filteredCancelled.length > visibleCount" variant="quiet" class="mt-2 px-0" data-cancelled-more @click="visibleCount += PAGE_SIZE">
        Tampilkan lebih banyak ({{ filteredCancelled.length - visibleCount }} lagi)
      </AppButton>
    </section>
  </div>
</template>
