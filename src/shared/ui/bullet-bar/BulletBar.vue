<script setup lang="ts">
import { computed } from 'vue'
import { percent } from '@/shared/lib/utils'

/** Bullet graph: ink bar = ready share, accent tick = target. Replaces gauges and donuts. */
const props = defineProps<{ value: number; total: number; target?: number; label: string }>()

const share = computed(() => percent(props.value, props.total))
</script>

<template>
  <div class="relative h-3 rounded-full bg-ui-accented" role="img" :aria-label="label">
    <div class="absolute inset-y-0 left-0 rounded-full bg-ui-hi" :style="{ width: `${share}%` }" />
    <div v-if="target" class="absolute -inset-y-1 w-[3px] -translate-x-1/2 rounded-full bg-ui-primary ring-2 ring-ui-bg" :style="{ left: `${target}%` }" />
  </div>
</template>
