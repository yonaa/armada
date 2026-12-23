<script setup lang="ts">
import type { FacilityKindTotal } from '@/entities/readiness'

/** 100% stacked bar per facility kind: normal (ink), partial (yellow), down (red); counts written out beside it. */
defineProps<{ totals: FacilityKindTotal[] }>()

const share = (part: number, total: number) => `${total ? (part / total) * 100 : 0}%`
</script>

<template>
  <section class="panel" aria-labelledby="facility-kind-title" data-facility-kinds>
    <h2 id="facility-kind-title" class="text-sm font-semibold text-ui-hi">Per jenis fasilitas</h2>
    <ul class="mt-2 grid grid-cols-1 gap-x-6 md:grid-cols-2">
      <li v-for="total in totals" :key="total.kind" class="border-t border-ui-border py-2" :data-facility-kind="total.kind">
        <p class="flex items-baseline justify-between gap-2">
          <span class="text-ui-hi">{{ total.label }}</span>
          <span class="num text-sm text-ui-hi">{{ total.siap }} / {{ total.total }} normal</span>
        </p>
        <div class="mt-1.5 flex h-3 overflow-hidden rounded-full bg-ui-accented" role="img" :aria-label="`${total.siap} normal, ${total.terbatas} sebagian, ${total.tidakSiap} tidak berfungsi`">
          <span class="bg-ui-hi" :style="{ width: share(total.siap, total.total) }" />
          <span class="bg-ui-warning" :style="{ width: share(total.terbatas, total.total) }" />
          <span class="bg-ui-error" :style="{ width: share(total.tidakSiap, total.total) }" />
        </div>
        <p class="mt-1 text-xs text-ui-text">
          <span :class="{ 'text-ui-warning': total.terbatas }">{{ total.terbatas }} sebagian</span> ·
          <span :class="{ 'font-semibold text-ui-error': total.tidakSiap }">{{ total.tidakSiap }} tidak berfungsi</span>
        </p>
      </li>
    </ul>
  </section>
</template>
