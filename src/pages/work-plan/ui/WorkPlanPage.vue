<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { PLAN_WINDOWS, maintenanceSchedule, planHeadline, repairQueue, useReadinessStore, type PlanWindow } from '@/entities/readiness'
import { AppDropdown } from '@/shared/ui'
import { PageFrame } from '@/widgets/page-frame'
import MaintenanceSchedule from './MaintenanceSchedule.vue'
import RepairQueue from './RepairQueue.vue'

/** Rencana kerja = what the technicians face next: assets down (by reason) and maintenance coming due. */
const { data, scopeContext, now } = storeToRefs(useReadinessStore())

const windowValue = ref<string>('60')
const windowDays = computed(() => Number(windowValue.value) as PlanWindow)
const windowOptions = PLAN_WINDOWS.map((days) => ({ value: String(days), label: `${days} hari ke depan` }))

const weeks = computed(() => maintenanceSchedule(data.value, scopeContext.value, now.value, windowDays.value))
const queue = computed(() => repairQueue(data.value, scopeContext.value, now.value))
const headline = computed(() => planHeadline(weeks.value, queue.value, windowDays.value, scopeContext.value.label))
</script>

<template>
  <PageFrame title="Rencana kerja">
    <section class="mt-6" aria-label="Ringkasan" data-work-plan>
      <p class="headline max-w-[60ch] md:text-2xl" data-plan-headline>{{ headline.sentence }}</p>
      <p class="mt-1 max-w-[72ch] text-ui-text" data-plan-detail>{{ headline.detail }}</p>
      <AppDropdown v-model="windowValue" class="mt-4" :options="windowOptions" label="Jangka:" title="Tampilkan perawatan untuk" data-plan-window />
    </section>

    <div class="mt-12 grid grid-cols-1 items-start gap-12 xl:grid-cols-5">
      <RepairQueue class="xl:col-span-2" :queue="queue" />
      <MaintenanceSchedule class="xl:col-span-3" :weeks="weeks" :window-days="windowDays" />
    </div>
  </PageFrame>
</template>
