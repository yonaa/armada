<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { regionBoards, situationHeadline, useReadinessStore } from '@/entities/readiness'
import { formatDateTime } from '@/shared/lib/date'
import RegionBoardCard from './RegionBoardCard.vue'

/** Situasi at a glance: date, one-line headline and one board per region. Used by the Situasi page and the Armada drawer tab. */
const { data, scopeContext, now, actions, freshness } = storeToRefs(useReadinessStore())

const boards = computed(() => regionBoards(data.value, scopeContext.value, now.value))
const headline = computed(() => situationHeadline(actions.value.length, freshness.value.staleDepots.length, scopeContext.value.label))
</script>

<template>
  <section aria-label="Ringkasan situasi" data-situation-page>
    <p class="scope-label">Keadaan per {{ formatDateTime(now) }}</p>
    <p class="headline mt-1 max-w-[60ch] md:text-2xl" data-situation-headline>{{ headline }}</p>

    <div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
      <RegionBoardCard v-for="board in boards" :key="board.region.id" :board="board" />
    </div>
  </section>
</template>
