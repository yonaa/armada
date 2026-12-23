<script setup lang="ts">
import { computed, ref } from 'vue'
import { AppButton, AppPopover } from '@/shared/ui'
import { findGlossaryEntry } from '../model/glossary.model'
import { useGlossaryStore } from '../store/glossary.store'

/** Dotted-underlined code; tap or focus+Enter opens its meaning (not hover-only). */
const props = defineProps<{ code: string }>()

const glossaryStore = useGlossaryStore()
const entry = computed(() => findGlossaryEntry(props.code))
const isOpen = ref(false)
const trigger = ref<HTMLElement>()

function openKamus() {
  isOpen.value = false
  glossaryStore.openKamus(props.code)
}
</script>

<template>
  <span v-if="!entry"><slot>{{ code }}</slot></span>
  <template v-else>
    <button
      ref="trigger"
      type="button"
      class="hit hit-wide cursor-help border-b border-dotted border-current text-inherit"
      :aria-label="`${code}: ${entry.term}. Lihat arti`"
      :aria-expanded="isOpen"
      data-term
      @click.stop="isOpen = !isOpen"
    >
      <slot>{{ code }}</slot>
    </button>
    <AppPopover v-if="isOpen" :anchor="trigger" :title="`Arti ${code}`" :width="280" @close="isOpen = false">
      <p class="font-semibold normal-case text-ui-hi">{{ entry.term }}</p>
      <p class="mt-1 normal-case text-ui-text">{{ entry.meaning }}</p>
      <AppButton size="sm" class="mt-3" @click="openKamus">Lihat semua istilah</AppButton>
    </AppPopover>
  </template>
</template>
