<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { CATEGORIES, READY_TARGET_PERCENT, useReadinessStore, vehicleGroups, vehicleHeadline, type AssetCategory } from '@/entities/readiness'
import { useSessionStore } from '@/entities/session'
import { percent } from '@/shared/lib/utils'
import { AppButton } from '@/shared/ui'
import VehicleCards from './VehicleCards.vue'
import VehicleTable from './VehicleTable.vue'

/** Category pages already lead with the same sentence, so they hide it here. */
const props = withDefaults(defineProps<{ showHeadline?: boolean; category?: AssetCategory }>(), { showHeadline: true })

const { data, scopeContext, now } = storeToRefs(useReadinessStore())
const { isOperator } = storeToRefs(useSessionStore())
const isShowingCrew = ref(false)

const vehicle = computed(() => vehicleGroups(data.value, scopeContext.value, now.value, props.category))
const noun = computed(() => CATEGORIES.find((candidate) => candidate.category === props.category)?.noun ?? 'kendaraan')
const vehicleSummary = computed(() => vehicleHeadline(vehicle.value, scopeContext.value.label))

const total = computed(() => {
  const ready = vehicle.value.reduce((sum, group) => sum + group.count.ready, 0)
  const count = vehicle.value.reduce((sum, group) => sum + group.count.total, 0)

  return { total: count, ready, notReady: count - ready, readyPercent: percent(ready, count) }
})
</script>

<template>
  <section class="mt-16" aria-labelledby="vehicle-title" data-vehicle-section>
    <h2 id="vehicle-title" class="h-section">Kesiapan {{ noun }} dan awak</h2>
    <p v-if="showHeadline" class="headline mt-2" data-vehicle-headline>{{ vehicleSummary.sentence }}</p>
    <p class="text-ui-text">{{ vehicleSummary.detail }} Target kesiapan {{ READY_TARGET_PERCENT }}% (contoh, garis oranye).</p>
    <p class="scope-label mt-1">Cakupan: semua divisi {{ noun }} di {{ scopeContext.label }}. Angka dihitung dari data tiap {{ noun }}.</p>

    <div v-if="!isOperator" class="mt-4 hidden md:block">
      <AppButton variant="quiet" class="px-0" :aria-pressed="isShowingCrew" data-crew-toggle @click="isShowingCrew = !isShowingCrew">
        {{ isShowingCrew ? 'Sembunyikan kolom awak' : 'Tampilkan kolom awak' }}
      </AppButton>
    </div>

    <VehicleTable class="mt-3 hidden md:block" :groups="vehicle" :total="total" :show-crew="isShowingCrew && !isOperator" :now="now" />
    <VehicleCards class="mt-4 md:hidden" :groups="vehicle" :now="now" />
  </section>
</template>
