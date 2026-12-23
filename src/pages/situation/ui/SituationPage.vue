<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { recentEvents, useReadinessStore } from '@/entities/readiness'
import { PageFrame } from '@/widgets/page-frame'
import { ActionList } from '@/widgets/readiness-summary'
import { SituationOverview } from '@/widgets/situation-board'
import EventTimeline from './EventTimeline.vue'

/** Situasi = region-centre view: every region side by side, what needs action, and what changed this week. */
const { data, scopeContext, now } = storeToRefs(useReadinessStore())

const days = computed(() => recentEvents(data.value, scopeContext.value, now.value))
</script>

<template>
  <PageFrame title="Situasi">
    <SituationOverview class="mt-6" />

    <div class="mt-16 grid grid-cols-1 items-start gap-12 xl:grid-cols-5">
      <ActionList class="xl:col-span-3" />
      <EventTimeline class="xl:col-span-2" :days="days" />
    </div>
  </PageFrame>
</template>
