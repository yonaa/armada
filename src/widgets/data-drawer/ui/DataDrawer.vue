<script setup lang="ts">
import { computed, ref } from 'vue'
import { cn } from '@/shared/lib/utils'
import { useDrawer } from '../model/useDrawer'

/**
 * Page stage: header + map, with a bottom drawer (handle = tab bar) holding the data.
 * Drag the handle up to cover the map, or down so only the tab bar stays over the map.
 */
defineProps<{ tabs: string[] }>()
const activeTab = defineModel<string>('tab', { required: true })

const page = ref<HTMLElement>()
const handle = ref<HTMLElement>()
const mapTop = ref(0)

function defaultMapHeight() {
  return matchMedia('(min-width: 768px)').matches ? 330 : 240
}

const drawer = useDrawer(page, handle, () => {
  // Top of the map itself, below its own toolbar; otherwise the drawer hides the map legend.
  const map = page.value?.querySelector('[data-map]') ?? page.value?.querySelector('[data-map-slot]')
  mapTop.value = map && page.value ? Math.round(map.getBoundingClientRect().top - page.value.getBoundingClientRect().top) : 0

  return mapTop.value + defaultMapHeight()
})

const mapHeight = computed(() => (drawer.mapBottom.value > mapTop.value ? drawer.mapBottom.value - mapTop.value : defaultMapHeight()))

const handleLabels = { collapsed: 'Buka panel data', default: 'Perluas panel data', expanded: 'Ciutkan panel data' }

function chooseTab(tab: string) {
  activeTab.value = tab

  if (drawer.snap.value === 'collapsed') {
    drawer.snap.value = 'default'
  }
}

</script>

<template>
  <main ref="page" class="relative min-h-0 min-w-0 flex-1 overflow-hidden">
    <slot name="header" />
    <div data-map-slot>
      <slot name="map" :height="mapHeight" />
    </div>

    <div
      :class="cn(
        'absolute inset-0 z-[1010] flex flex-col rounded-t-card border-t border-ui-border-accented bg-ui-base shadow-[0_-4px_12px_rgb(0_0_0/0.08)]',
        !drawer.isDragging.value && 'ease-out motion-safe:transition-transform motion-safe:duration-300',
      )"
      :style="{ transform: `translateY(${drawer.offset.value}px)` }"
      data-drawer
    >
      <div
        ref="handle"
        class="select-none px-4 md:px-6"
        @pointerdown="drawer.onPointerdown"
        @pointermove="drawer.onPointermove"
        @pointerup="drawer.onPointerup"
        @pointercancel="drawer.onPointerup"
        @click.capture="drawer.onClickCapture"
      >
        <button
          type="button"
          class="flex h-7 w-full cursor-grab touch-none flex-col items-center justify-center gap-0.5 rounded active:cursor-grabbing"
          :aria-expanded="drawer.snap.value === 'expanded'"
          :aria-label="handleLabels[drawer.snap.value]"
          data-drawer-handle
          @click="drawer.cycle()"
        >
          <span class="h-1 w-10 rounded-full bg-ui-border-accented" />
          <span v-if="drawer.snap.value === 'default'" class="text-xs leading-3 text-ui-muted">Tarik ke atas untuk melihat semua data</span>
        </button>
        <div class="flex touch-pan-x overflow-x-auto border-b border-ui-border" role="tablist">
          <button
            v-for="tab in tabs"
            :key="tab"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab"
            :class="cn(
              '-mb-px min-h-10 shrink-0 whitespace-nowrap border-b-2 px-3 text-sm font-bold -outline-offset-2',
              activeTab === tab ? 'border-ui-primary text-ui-primary-ink' : 'border-transparent text-ui-muted hover:text-ui-hi',
            )"
            @click="chooseTab(tab)"
          >
            {{ tab }}
          </button>
        </div>
      </div>

      <div
        class="flex-1 overflow-y-auto overscroll-contain px-4 md:px-6"
        :inert="drawer.snap.value === 'collapsed'"
        :style="{ paddingBottom: `${drawer.positions.value[drawer.snap.value]}px` }"
        data-drawer-content
      >
        <slot />
      </div>
    </div>
  </main>
</template>
