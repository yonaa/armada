<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import {
  CATEGORIES,
  EntityLink,
  RECORD_KIND_LABELS,
  RECORD_WINDOWS,
  groupByDay,
  readinessRecord,
  useReadinessStore,
  type AssetCategory,
  type RecordEvent,
  type RecordKind,
} from '@/entities/readiness'
import { formatTime } from '@/shared/lib/date'
import { AppButton, AppDropdown, ChipGroup, StatusBadge } from '@/shared/ui'

/** Rekaman: dated history of readiness changes, maintenance and reports. Filter by window, kind and category; long lists page by 40. */
const PAGE_SIZE = 40

const { data, scopeContext, now } = storeToRefs(useReadinessStore())

const windowValue = ref<string>('30')
const windowOptions = RECORD_WINDOWS.map((days) => ({ value: String(days), label: `${days} hari terakhir` }))
const kind = ref<RecordKind | 'semua'>('semua')
const category = ref<AssetCategory | 'semua'>('semua')
const visibleCount = ref(PAGE_SIZE)

const events = computed(() => readinessRecord(data.value, scopeContext.value, now.value, Number(windowValue.value)))
const ofKind = computed(() => (kind.value === 'semua' ? events.value : events.value.filter((event) => event.kind === kind.value)))
const filtered = computed(() => (category.value === 'semua' ? ofKind.value : ofKind.value.filter((event) => event.category === category.value)))
const days = computed(() => groupByDay(filtered.value.slice(0, visibleCount.value)))

watch([windowValue, kind, category], () => (visibleCount.value = PAGE_SIZE))

const kindOptions = computed(() => [
  { value: 'semua' as const, label: 'Semua catatan', count: events.value.length },
  ...(Object.keys(RECORD_KIND_LABELS) as RecordKind[]).map((value) => ({
    value,
    label: RECORD_KIND_LABELS[value],
    count: events.value.filter((event) => event.kind === value).length,
  })),
])

const categoryOptions = computed(() => [
  { value: 'semua' as const, label: 'Semua alat', count: ofKind.value.length },
  ...CATEGORIES.map((entry) => ({ value: entry.category, label: entry.name, count: ofKind.value.filter((event) => event.category === entry.category).length })),
])

function badgeLabel(event: RecordEvent) {
  return event.kind === 'laporan' && event.status === 'tidak-ada-data' ? 'Laporan lama' : RECORD_KIND_LABELS[event.kind]
}
</script>

<template>
  <div class="pb-8 pt-6" data-record>
    <p class="headline max-w-[60ch]" data-record-headline>{{ filtered.length }} catatan kesiapan di {{ scopeContext.label }} dalam {{ windowValue }} hari terakhir.</p>
    <p class="scope-label mt-1">Alat yang menjadi tidak siap, perawatan berkala yang selesai, dan laporan harian terakhir tiap depo. Terbaru di atas.</p>

    <div class="mt-6 flex flex-col gap-3">
      <AppDropdown v-model="windowValue" :options="windowOptions" label="Jangka:" title="Tampilkan rekaman untuk" data-record-window />
      <ChipGroup v-model="kind" :options="kindOptions" label="Saring menurut jenis catatan" data-record-kind />
      <ChipGroup v-if="kind !== 'laporan'" v-model="category" :options="categoryOptions" label="Saring menurut jenis alat" data-record-category />
    </div>

    <p v-if="!filtered.length" class="mt-6 text-ui-text">Tidak ada catatan dengan saringan ini.</p>
    <section v-for="day in days" :key="day.label" class="mt-6 max-w-3xl" :aria-label="day.label">
      <h3 class="border-b border-ui-border-accented pb-1 text-sm font-semibold text-ui-hi">{{ day.label }}</h3>
      <ol>
        <li v-for="event in day.events" :key="event.id" class="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 border-b border-ui-border py-2" data-record-event :data-record-event-kind="event.kind">
          <span class="num text-xs text-ui-muted">{{ formatTime(event.at) }}</span>
          <div class="min-w-0">
            <StatusBadge :status="event.status" :label="badgeLabel(event)" />
            <EntityLink :kind="event.target.kind" :id="event.target.id" class="mt-0.5 block font-semibold text-ui-hi">{{ event.title }}</EntityLink>
            <p class="text-ui-text">{{ event.detail }}</p>
          </div>
        </li>
      </ol>
    </section>
    <AppButton v-if="filtered.length > visibleCount" variant="quiet" class="mt-2 px-0" data-record-more @click="visibleCount += PAGE_SIZE">
      Tampilkan lebih banyak ({{ filtered.length - visibleCount }} lagi)
    </AppButton>
  </div>
</template>
