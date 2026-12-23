<script setup lang="ts">
import { computed } from 'vue'
import { Check, Minus, TriangleAlert, X } from 'lucide-vue-next'
import { cn } from '@/shared/lib/utils'

import type { BadgeStatus } from './status'

/** Status is always icon + word + colour, never colour alone. Normal ("Siap") stays quiet ink. */
const props = defineProps<{ status: BadgeStatus; label?: string; class?: string }>()

const variants = {
  siap: { icon: Check, word: 'Siap', tone: 'border-ui-hi/40 text-ui-hi' },
  terbatas: { icon: TriangleAlert, word: 'Terbatas', tone: 'border-ui-warning text-ui-warning' },
  'tidak-siap': { icon: X, word: 'Tidak siap', tone: 'border-ui-error text-ui-error' },
  'tidak-ada-data': { icon: Minus, word: 'Tidak ada data', tone: 'border-dashed border-ui-muted text-ui-muted' },
}

const variant = computed(() => variants[props.status])
</script>

<template>
  <span :class="cn('inline-flex items-center gap-1 whitespace-nowrap border px-1.5 py-px text-xs font-semibold', variant.tone, props.class)" :data-status="status">
    <component :is="variant.icon" :size="13" :stroke-width="2.5" aria-hidden="true" />
    {{ label ?? variant.word }}
  </span>
</template>
