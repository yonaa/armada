<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { X } from 'lucide-vue-next'
import { useReadinessStore } from '@/entities/readiness'
import AssetDetail from './AssetDetail.vue'
import DepotDetail from './DepotDetail.vue'
import UnitDetail from './UnitDetail.vue'

/** Side sheet for whichever depot, division or asset was tapped. */
const readinessStore = useReadinessStore()
const { selected } = storeToRefs(readinessStore)

const view = computed(() => {
  const reference = selected.value

  if (!reference) {
    return null
  }

  if (reference.kind === 'depot') {
    const depot = readinessStore.findDepot(reference.id)

    return depot ? { type: 'depot' as const, kindLabel: 'Depo', title: depot.name, depot } : null
  }

  if (reference.kind === 'unit') {
    const unit = readinessStore.findUnit(reference.id)

    return unit ? { type: 'unit' as const, kindLabel: 'Divisi', title: unit.name, unit } : null
  }

  const asset = readinessStore.findAsset(reference.id)

  return asset
    ? { type: 'asset' as const, kindLabel: asset.unitId ? 'Kendaraan' : 'Alat pendukung', title: `${asset.label} · ${asset.registration}`, asset }
    : null
})

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    readinessStore.clearSelection()
  }
}

onMounted(() => document.addEventListener('keydown', handleKeyDown))

onBeforeUnmount(() => document.removeEventListener('keydown', handleKeyDown))
</script>

<template>
  <div class="fixed inset-0 z-[1200] bg-black/50" @click="readinessStore.clearSelection()" />
  <aside class="fixed inset-y-0 right-0 z-[1210] flex w-full max-w-[460px] flex-col sm:rounded-l-card border-l border-ui-border bg-ui-bg" role="dialog" aria-modal="true" :aria-label="view?.title ?? 'Rincian'" data-detail-panel>
    <header class="flex items-start justify-between gap-3 border-b border-ui-border px-4 py-3">
      <div class="min-w-0">
        <p class="text-xs font-bold text-ui-muted">{{ view?.kindLabel }}</p>
        <h2 class="text-xl font-bold text-ui-hi" data-detail-title>{{ view?.title ?? 'Data tidak ditemukan' }}</h2>
      </div>
      <button type="button" class="grid h-10 w-10 shrink-0 place-items-center rounded text-ui-muted hover:bg-ui-elevated hover:text-ui-hi" aria-label="Tutup rincian" @click="readinessStore.clearSelection()">
        <X :size="18" />
      </button>
    </header>
    <div class="flex-1 overflow-y-auto px-4 py-4">
      <template v-if="view">
        <DepotDetail v-if="view.type === 'depot'" :key="view.depot.id" :depot="view.depot" />
        <UnitDetail v-else-if="view.type === 'unit'" :key="view.unit.id" :unit="view.unit" />
        <AssetDetail v-else-if="view.type === 'asset'" :key="view.asset.id" :asset="view.asset" />
      </template>
    </div>
  </aside>
</template>
