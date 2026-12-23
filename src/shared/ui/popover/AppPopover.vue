<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { X } from 'lucide-vue-next'

/**
 * Floating panel teleported to <body>. Title + close button; closes on Escape or outside click.
 * Only one popover is open at a time: mounting one closes the previous.
 */
const props = defineProps<{ anchor: HTMLElement | null | undefined; title: string; width?: number }>()
const emit = defineEmits<{ close: [] }>()

const panel = ref<HTMLElement>()
const position = ref<Record<string, string>>({})

function place() {
  const anchorRect = props.anchor?.getBoundingClientRect()

  if (!anchorRect) {
    return
  }

  const width = Math.min(Math.max(props.width ?? 240, anchorRect.width), window.innerWidth - 16)
  const left = Math.max(8, Math.min(anchorRect.left, window.innerWidth - width - 8))

  position.value = {
    width: `${width}px`,
    left: `${left}px`,
    top: `${anchorRect.bottom + 4}px`,
    maxHeight: `${Math.max(160, window.innerHeight - anchorRect.bottom - 16)}px`,
  }
}

function close() {
  emit('close')
}

function handlePointerDown(event: PointerEvent) {
  const target = event.target as Node

  if (!panel.value?.contains(target) && !props.anchor?.contains(target)) {
    close()
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.stopPropagation()
    close()
  }
}

onMounted(() => {
  if (closeOpenPopover && closeOpenPopover !== close) {
    closeOpenPopover()
  }

  closeOpenPopover = close
  place()

  document.addEventListener('pointerdown', handlePointerDown, true)
  document.addEventListener('keydown', handleKeyDown, true)
  window.addEventListener('resize', place)
  window.addEventListener('scroll', place, true)
})

onBeforeUnmount(() => {
  if (closeOpenPopover === close) {
    closeOpenPopover = null
  }

  document.removeEventListener('pointerdown', handlePointerDown, true)
  document.removeEventListener('keydown', handleKeyDown, true)
  window.removeEventListener('resize', place)
  window.removeEventListener('scroll', place, true)
})
</script>

<script lang="ts">
let closeOpenPopover: (() => void) | null = null
</script>

<template>
  <Teleport to="body">
    <div
      ref="panel"
      class="fixed z-[1100] overflow-y-auto rounded-card border border-ui-border-accented bg-ui-bg p-3 text-sm shadow-xl"
      :style="position"
      role="dialog"
      :aria-label="title"
      data-popover
    >
      <div class="mb-1 flex items-center justify-between gap-3">
        <span class="text-xs font-bold text-ui-muted">{{ title }}</span>
        <button type="button" class="grid h-8 w-8 place-items-center rounded text-ui-muted hover:bg-ui-elevated hover:text-ui-hi" aria-label="Tutup" @click="close">
          <X :size="16" />
        </button>
      </div>
      <slot />
    </div>
  </Teleport>
</template>
