<script setup lang="ts" generic="T extends string">
import { cn } from '@/shared/lib/utils'

/** Single-choice filter chips (radio group). Shows the count per option so empty filters are visible before tapping. */
defineProps<{ options: { value: T; label: string; count?: number }[]; label: string }>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <div role="radiogroup" :aria-label="label" class="flex flex-wrap gap-2" data-chip-group>
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="model === option.value"
      :class="cn(
        'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold',
        model === option.value ? 'border-ui-primary bg-ui-primary/15 text-ui-primary-ink' : 'border-ui-border-accented text-ui-text hover:border-ui-primary',
      )"
      :data-chip="option.value"
      @click="model = option.value"
    >
      {{ option.label }}
      <span v-if="option.count !== undefined" class="num text-xs" :class="model === option.value ? 'text-ui-primary-ink' : 'text-ui-muted'">{{ option.count }}</span>
    </button>
  </div>
</template>
