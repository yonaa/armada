<script setup lang="ts" generic="T extends string">
import { ref } from 'vue'
import { Check, ChevronDown } from 'lucide-vue-next'
import { AppPopover } from '../popover'

/** Chevron trigger; popover lists the current option (✓) and the alternatives, with a close button. */
const props = defineProps<{
  options: { value: T; label: string; description?: string }[]
  label?: string
  title?: string
}>()

const model = defineModel<T>({ required: true })
const isOpen = ref(false)
const trigger = ref<HTMLElement>()

function currentLabel() {
  return props.options.find((option) => option.value === model.value)?.label ?? model.value
}

function choose(value: T) {
  model.value = value
  isOpen.value = false
}
</script>

<template>
  <div class="inline-block max-w-full">
    <button
      ref="trigger"
      type="button"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      data-dd
      class="flex min-h-10 max-w-full items-center gap-1.5 rounded border border-ui-border-accented px-3 text-sm text-ui-text hover:border-ui-primary"
      @click="isOpen = !isOpen"
    >
      <span v-if="label" class="shrink-0 text-ui-muted">{{ label }}</span>
      <span class="truncate font-medium text-ui-hi">{{ currentLabel() }}</span>
      <ChevronDown :size="16" class="shrink-0 transition-transform" :class="isOpen && 'rotate-180'" />
    </button>
    <AppPopover v-if="isOpen" :anchor="trigger" :title="title ?? label ?? 'Pilih'" :width="260" @close="isOpen = false">
      <div role="listbox" class="flex flex-col gap-0.5">
        <button
          v-for="option in options"
          :key="option.value"
          type="button"
          role="option"
          :aria-selected="option.value === model"
          class="flex min-h-10 items-center justify-between gap-3 rounded px-2.5 py-1.5 text-left"
          :class="option.value === model ? 'bg-ui-primary/15 font-semibold text-ui-primary-ink' : 'text-ui-text hover:bg-ui-elevated'"
          @click="choose(option.value)"
        >
          <span>
            {{ option.label }}
            <span v-if="option.description" class="block text-xs font-normal text-ui-muted">{{ option.description }}</span>
          </span>
          <Check v-if="option.value === model" :size="16" aria-label="Dipilih" />
        </button>
      </div>
    </AppPopover>
  </div>
</template>
