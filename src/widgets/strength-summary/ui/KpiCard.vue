<script setup lang="ts">
import { Bus, Plane, Ship, Truck, Wrench } from 'lucide-vue-next'
import { READY_TARGET_PERCENT, type CategorySummary } from '@/entities/readiness'
import { BulletBar } from '@/shared/ui'

/** Leads with the ready count against the total and a bullet bar to the target. Bars only, no circular charts. */
defineProps<{ summary: CategorySummary }>()

const icons: Record<string, unknown> = { bus: Bus, truck: Truck, ship: Ship, plane: Plane, wrench: Wrench }
</script>

<template>
  <article class="num border border-ui-border bg-ui-bg p-4" :data-kpi="summary.category">
    <header class="flex items-center gap-2">
      <component :is="icons[summary.icon]" :size="18" class="text-ui-text" />
      <h3 class="flex-1 text-sm font-semibold text-ui-hi">
        {{ summary.name }}
      </h3>
      <span class="text-sm text-ui-muted">{{ summary.count.readyPercent }}%</span>
    </header>
    <p class="mt-3 text-ui-hi">
      <span class="text-3xl font-bold" data-kpi-ready>{{ summary.count.ready }}</span>
      <span class="text-ui-text"> dari <span data-kpi-total>{{ summary.count.total }}</span> siap</span>
    </p>
    <BulletBar
      class="mt-3"
      :value="summary.count.ready"
      :total="summary.count.total"
      :target="READY_TARGET_PERCENT"
      :label="`${summary.sentence} Target ${READY_TARGET_PERCENT}%.`"
    />
    <p class="mt-2 text-xs text-ui-text">Tidak siap: {{ summary.count.notReady }}</p>
  </article>
</template>
