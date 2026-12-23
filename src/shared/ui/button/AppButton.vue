<script setup lang="ts">
import { cn } from '@/shared/lib/utils'

/** Primary action = accent outline. Never a solid fill (rule). Quiet = text-only. */
const props = withDefaults(defineProps<{ variant?: 'outline' | 'quiet'; size?: 'sm' | 'md'; class?: string }>(), {
  variant: 'outline',
  size: 'md',
  class: '',
})
</script>

<template>
  <button
    type="button"
    :class="cn(
      'inline-flex items-center justify-center gap-1.5 rounded font-bold disabled:cursor-not-allowed disabled:opacity-50',
      props.size === 'sm' ? 'min-h-8 px-3 text-xs' : 'min-h-10 px-4 text-sm',
      props.variant === 'outline'
        ? 'border border-ui-primary text-ui-primary-ink hover:bg-ui-primary/15'
        : 'text-ui-primary-ink underline-offset-2 hover:underline',
      props.class,
    )"
  >
    <slot />
  </button>
</template>
