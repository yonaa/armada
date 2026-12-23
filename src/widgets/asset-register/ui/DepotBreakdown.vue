<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { Clock } from 'lucide-vue-next'
import { CATEGORIES, EntityLink, READY_TARGET_PERCENT, categoryByDepot, useReadinessStore, type AssetCategory } from '@/entities/readiness'
import { BulletBar, StatusBadge } from '@/shared/ui'

/** Ready share per depot, weakest first; depot and region names open their detail / filter. */
const props = defineProps<{ category: AssetCategory }>()

const { data, scopeContext, now } = storeToRefs(useReadinessStore())
const rows = computed(() => categoryByDepot(data.value, scopeContext.value, props.category, now.value))
const noun = computed(() => CATEGORIES.find((definition) => definition.category === props.category)!.noun)
</script>

<template>
  <section class="panel" aria-labelledby="depot-breakdown-title" data-depot-breakdown>
    <h3 id="depot-breakdown-title" class="text-sm font-semibold text-ui-hi">Per depo, terendah di atas</h3>
    <p v-if="!rows.length" class="mt-2 text-ui-text">Tidak ada {{ noun }} di {{ scopeContext.label }}.</p>
    <ul class="mt-2 grid grid-cols-1 gap-x-6 md:grid-cols-2">
      <li v-for="row in rows" :key="row.depot.id" class="border-t border-ui-border py-2" :data-depot-row="row.depot.id">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <EntityLink kind="depot" :id="row.depot.id" class="font-semibold text-ui-hi">{{ row.depot.name }}</EntityLink>
            <p class="text-xs text-ui-text">
              <EntityLink kind="region" :id="row.region.id">{{ row.region.shortName }}</EntityLink>
              <span v-if="row.isStale" class="ml-1 inline-flex items-center gap-1 text-ui-warning"><Clock :size="12" /> laporan terlambat</span>
            </p>
          </div>
          <StatusBadge :status="row.status" />
        </div>
        <div class="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <BulletBar :value="row.count.ready" :total="row.count.total" :target="READY_TARGET_PERCENT" :label="`${row.count.ready} dari ${row.count.total} siap`" />
          <span class="num text-sm text-ui-hi">{{ row.count.ready }} / {{ row.count.total }}</span>
        </div>
      </li>
    </ul>
  </section>
</template>
