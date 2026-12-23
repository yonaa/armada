<script setup lang="ts">
import { cn } from '@/shared/lib/utils'
import type { EntityKind } from '../model/readiness.model'
import { useReadinessStore } from '../store/readiness.store'

/** Every region, depot, unit and asset name is tappable: regions filter, the rest open their detail. */
const props = defineProps<{ kind: EntityKind; id: string; class?: string }>()

const readinessStore = useReadinessStore()

const hints: Record<EntityKind, string> = {
  region: 'Tampilkan wilayah ini',
  depot: 'Lihat rincian depo',
  unit: 'Lihat rincian divisi',
  asset: 'Lihat rincian alat',
}
</script>

<template>
  <button
    type="button"
    :class="cn('hit rounded-sm text-left underline decoration-ui-border-accented underline-offset-2 hover:text-ui-primary-ink hover:decoration-ui-primary', props.class)"
    :title="hints[kind]"
    :data-entity="`${kind}:${id}`"
    @click.stop="readinessStore.select({ kind, id })"
  >
    <slot />
  </button>
</template>
