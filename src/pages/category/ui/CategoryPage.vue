<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { CATEGORIES, StatusLegend, useReadinessStore, type AssetCategory } from '@/entities/readiness'
import { VehicleReadinessSection } from '@/widgets/vehicle-readiness'
import { AssetRegister, DepotBreakdown } from '@/widgets/asset-register'
import { PageFrame } from '@/widgets/page-frame'
import { StrengthTable } from '@/widgets/strength-summary'

/** One page per asset category: headline, per type, per depot, the category's own section, then every asset. */
const props = defineProps<{ category: AssetCategory }>()

const { categories, scopeContext } = storeToRefs(useReadinessStore())
const definition = computed(() => CATEGORIES.find((candidate) => candidate.category === props.category)!)
const summary = computed(() => categories.value.find((candidate) => candidate.category === props.category))
</script>

<template>
  <PageFrame :title="definition.name">
    <template #title>{{ definition.name }}</template>

    <section v-if="summary" class="mt-6" aria-label="Ringkasan" :data-category-page="category">
      <p class="headline max-w-[60ch] md:text-2xl" data-category-headline>{{ summary.sentence }}</p>
      <p class="scope-label mt-1">Cakupan: semua {{ definition.noun }} di {{ scopeContext.label }}, dihitung dari data tiap alat.</p>

      <div class="mt-8 grid grid-cols-1 items-start gap-8 xl:grid-cols-5">
        <div class="xl:col-span-1">
          <StrengthTable :summary="summary" />
        </div>
        <DepotBreakdown class="xl:col-span-3" :category="category" />
        <StatusLegend />
      </div>
    </section>

    <VehicleReadinessSection v-if="category !== 'alat'" :category="category" :show-headline="false" />
    <AssetRegister :category="category" />
  </PageFrame>
</template>
