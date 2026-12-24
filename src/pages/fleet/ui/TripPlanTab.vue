<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { GlossaryTerm } from '@/entities/glossary'
import {
  EntityLink,
  PLAN_CHECK_LABELS,
  TRIPS_PER_VEHICLE_PER_WEEK,
  TRIPS_PER_CREW_PER_WEEK,
  tripPlanHeadline,
  tripPlanRows,
  formatHours,
  planServiceTotals,
  planWeekTotals,
  planWeeks,
  useReadinessStore,
  type ServiceType,
  type PlanCheck,
} from '@/entities/readiness'
import { cn, percent } from '@/shared/lib/utils'
import { BulletBar, StatusBadge, type BadgeStatus } from '@/shared/ui'

/** Planned trips and hours for this week and the next three, checked against ready vehicles and crews. */
const { data, scopeContext, now } = storeToRefs(useReadinessStore())

const weeks = computed(() => planWeeks(now.value))
const selectedWeek = ref<string | null>(null)
const selectedService = ref<ServiceType | null>(null)
const activeWeeks = computed(() => (selectedWeek.value ? weeks.value.filter((week) => week.weekStart === selectedWeek.value) : weeks.value))

const weekTotals = computed(() => planWeekTotals(data.value, scopeContext.value, weeks.value))
const services = computed(() => planServiceTotals(data.value, scopeContext.value, activeWeeks.value))
const rows = computed(() => tripPlanRows(data.value, scopeContext.value, activeWeeks.value))
const visibleRows = computed(() => (selectedService.value ? rows.value.filter((row) => row.services.some((entry) => entry.service === selectedService.value)) : rows.value))
const headline = computed(() => tripPlanHeadline(rows.value, scopeContext.value.label))

const largestWeek = computed(() => Math.max(1, ...weekTotals.value.map((week) => week.trips)))
const largestService = computed(() => Math.max(1, ...services.value.map((service) => service.trips)))

const badgeStatus: Record<PlanCheck, BadgeStatus> = { cukup: 'siap', 'kurang-awak': 'terbatas', 'kurang-kendaraan': 'tidak-siap', 'kurang-keduanya': 'tidak-siap' }

const barButton = (isActive: boolean) =>
  cn('grid w-full grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded px-2 py-2 text-left hover:bg-ui-elevated sm:grid-cols-[10rem_minmax(0,1fr)_9rem]', isActive && 'bg-ui-primary/15')
</script>

<template>
  <div class="pb-8 pt-6" data-trip-plan>
    <p class="headline max-w-[60ch]" data-trip-plan-headline>{{ headline.sentence }}</p>
    <p class="mt-1 max-w-[72ch] text-ui-text">{{ headline.detail }}</p>
    <p class="scope-label mt-1 max-w-[72ch]">
      <GlossaryTerm code="Rencana" /> pekan ini dan 3 pekan ke depan. Aturan demo: satu kendaraan paling banyak {{ TRIPS_PER_VEHICLE_PER_WEEK }}
      <GlossaryTerm code="Perjalanan">perjalanan</GlossaryTerm> per pekan, satu awak lengkap paling banyak {{ TRIPS_PER_CREW_PER_WEEK }}; kebutuhan dihitung dari pekan tersibuk.
    </p>

    <div class="mt-8 grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
      <section class="panel" aria-labelledby="plan-weeks-title">
        <h2 id="plan-weeks-title" class="h-section">Perjalanan per pekan</h2>
        <p class="scope-label mt-1">Ketuk pekan untuk melihat rencana pekan itu saja.</p>
        <ul class="mt-3">
          <li v-for="week in weekTotals" :key="week.weekStart">
            <button type="button" :aria-pressed="selectedWeek === week.weekStart" :class="barButton(selectedWeek === week.weekStart)" :data-plan-week="week.weekStart" @click="selectedWeek = selectedWeek === week.weekStart ? null : week.weekStart">
              <span class="num text-xs font-semibold text-ui-hi">{{ week.label }}</span>
              <span class="h-3 overflow-hidden rounded-full bg-ui-accented" role="img" :aria-label="`${week.trips} perjalanan`">
                <span class="block h-full rounded-full" :class="selectedWeek === week.weekStart ? 'bg-ui-primary' : 'bg-ui-hi'" :style="{ width: `${percent(week.trips, largestWeek)}%` }" />
              </span>
              <span class="num col-start-2 text-xs text-ui-text sm:col-start-3 sm:text-right"><span class="font-semibold text-ui-hi">{{ week.trips }} perjalanan</span> · {{ formatHours(week.hours) }}</span>
            </button>
          </li>
        </ul>
      </section>

      <section class="panel" aria-labelledby="plan-services-title">
        <h2 id="plan-services-title" class="h-section">Menurut jenis layanan</h2>
        <p class="scope-label mt-1">Ketuk layanan untuk menampilkan divisi yang menjalankannya.</p>
        <ul class="mt-3">
          <li v-for="service in services" :key="service.service">
            <button type="button" :aria-pressed="selectedService === service.service" :class="barButton(selectedService === service.service)" :data-plan-service="service.service" @click="selectedService = selectedService === service.service ? null : service.service">
              <span class="text-sm font-semibold text-ui-hi">{{ service.label }}</span>
              <span class="h-3 overflow-hidden rounded-full bg-ui-accented" role="img" :aria-label="`${service.trips} perjalanan ${service.label}`">
                <span class="block h-full rounded-full" :class="selectedService === service.service ? 'bg-ui-primary' : 'bg-ui-hi'" :style="{ width: `${percent(service.trips, largestService)}%` }" />
              </span>
              <span class="num col-start-2 text-xs text-ui-text sm:col-start-3 sm:text-right"><span class="font-semibold text-ui-hi">{{ service.trips }} perjalanan</span> · {{ formatHours(service.hours) }}</span>
            </button>
          </li>
        </ul>
      </section>
    </div>

    <section class="mt-12" aria-labelledby="plan-units-title">
      <h2 id="plan-units-title" class="h-section">Per divisi</h2>
      <p class="scope-label mt-1">Divisi yang kekurangan kendaraan atau awak siap di atas. Batang = siap sekarang, garis oranye = yang dibutuhkan rencana.</p>
      <p v-if="!visibleRows.length" class="mt-6 text-ui-text">Tidak ada divisi dengan saringan ini.</p>
      <ul class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <li v-for="row in visibleRows" :key="row.unit.id" class="panel" :data-plan-unit="row.unit.id" :data-plan-check="row.check">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <EntityLink kind="unit" :id="row.unit.id" class="font-semibold text-ui-hi">{{ row.unit.name }}</EntityLink>
              <p class="text-xs text-ui-text">{{ row.typeLabel }} · <EntityLink kind="depot" :id="row.depot.id">{{ row.depot.name }}</EntityLink></p>
            </div>
            <StatusBadge class="shrink-0" :status="badgeStatus[row.check]" :label="PLAN_CHECK_LABELS[row.check]" />
          </div>
          <p class="num mt-2 text-sm text-ui-hi"><span class="font-semibold">{{ row.trips }} perjalanan</span> · {{ formatHours(row.hours) }}</p>
          <p class="text-xs text-ui-text">
            <span v-for="(entry, index) in row.services" :key="entry.service" :class="entry.service === selectedService && 'font-semibold text-ui-primary-ink'">{{ index ? ' · ' : '' }}{{ entry.label }} {{ entry.trips }}</span>
          </p>
          <dl class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <dt class="flex justify-between gap-2 text-xs text-ui-muted">Kendaraan siap <span class="num" :class="row.vehicleReady < row.vehicleNeeded ? 'font-semibold text-ui-error' : 'text-ui-hi'">{{ row.vehicleReady }} / perlu {{ row.vehicleNeeded }}</span></dt>
              <dd class="mt-1"><BulletBar :value="row.vehicleReady" :total="row.unit.strength" :target="percent(row.vehicleNeeded, row.unit.strength)" :label="`${row.vehicleReady} kendaraan siap, rencana perlu ${row.vehicleNeeded}`" /></dd>
            </div>
            <div>
              <dt class="flex justify-between gap-2 text-xs text-ui-muted">Awak lengkap siap <span class="num" :class="row.crewReady < row.crewNeeded ? 'font-semibold text-ui-warning' : 'text-ui-hi'">{{ row.crewReady }} / perlu {{ row.crewNeeded }}</span></dt>
              <dd class="mt-1"><BulletBar :value="row.crewReady" :total="Math.max(row.crewReady, row.crewNeeded, row.unit.strength)" :target="percent(row.crewNeeded, Math.max(row.crewReady, row.crewNeeded, row.unit.strength))" :label="`${row.crewReady} awak siap, rencana perlu ${row.crewNeeded}`" /></dd>
            </div>
          </dl>
        </li>
      </ul>
    </section>
  </div>
</template>
