<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useReadinessStore } from '@/entities/readiness'
import { useSessionStore } from '@/entities/session'
import { AppDropdown } from '@/shared/ui'

const readinessStore = useReadinessStore()
const { scope, scopeOptions } = storeToRefs(readinessStore)
const { homeDepotId } = storeToRefs(useSessionStore())

const options = computed(() =>
  scopeOptions.value.map((option) =>
    option.value === homeDepotId.value ? { ...option, description: `${option.description} · Depo saya` } : option,
  ),
)

const selectedScope = computed({
  get: () => scope.value,
  set: (nextScope: string) => readinessStore.setScope(nextScope),
})
</script>

<template>
  <AppDropdown v-model="selectedScope" :options="options" label="Wilayah:" title="Tampilkan data untuk" data-scope-filter />
</template>
