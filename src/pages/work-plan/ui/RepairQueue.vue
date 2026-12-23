<script setup lang="ts">
import { computed } from 'vue'
import type { RepairReasonGroup } from '@/entities/readiness'
import { BulletBar } from '@/shared/ui'

/** Why assets are down, biggest reason first; each category count opens that category's register. */
const props = defineProps<{ queue: RepairReasonGroup[] }>()

const waiting = computed(() => props.queue.reduce((sum, group) => sum + group.count, 0))
</script>

<template>
  <section class="panel" aria-labelledby="repair-title" data-repair-queue>
    <h2 id="repair-title" class="h-section">Antrean perbaikan</h2>
    <p class="scope-label mt-1">{{ waiting }} alat tidak siap, dikelompokkan menurut alasannya. Ketuk jenis alat untuk melihat daftarnya.</p>
    <p v-if="!queue.length" class="mt-4 text-ui-text">Tidak ada alat yang menunggu perbaikan.</p>
    <ul class="mt-4">
      <li v-for="group in queue" :key="group.reason" class="border-t border-ui-border py-3" :data-repair-reason="group.reason">
        <p class="flex items-baseline justify-between gap-2">
          <span class="font-semibold text-ui-hi first-letter:uppercase">{{ group.label }}</span>
          <span class="num text-sm text-ui-hi">{{ group.count }} alat</span>
        </p>
        <BulletBar class="mt-1.5" :value="group.count" :total="waiting" :label="`${group.count} dari ${waiting} alat tidak siap ${group.label}`" />
        <p class="mt-1 flex flex-wrap gap-x-3 text-xs text-ui-text">
          <a v-for="entry in group.byCategory" :key="entry.category" :href="`#/${entry.category}`" class="underline decoration-ui-border-accented underline-offset-2 hover:text-ui-primary-ink">
            {{ entry.name }} {{ entry.count }}
          </a>
          <span>· terlama {{ group.longestDays }} hari</span>
        </p>
      </li>
    </ul>
  </section>
</template>
