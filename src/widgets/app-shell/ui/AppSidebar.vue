<script setup lang="ts">
import { PanelLeft, X } from 'lucide-vue-next'
import { NAVIGATION, TITLE, VERSION } from '@/shared/config'
import { useHashRoute } from '@/shared/lib/useHashRoute'
import { cn } from '@/shared/lib/utils'

/** Labels stay visible on desktop (icons alone are ambiguous); the active page is marked with aria-current. */
defineProps<{ isExpanded: boolean; isDrawerOpen: boolean }>()
const emit = defineEmits<{ toggle: []; closeDrawer: [] }>()

const currentPath = useHashRoute()
</script>

<template>
  <div v-if="isDrawerOpen" class="fixed inset-0 z-[1040] bg-black/50 md:hidden" @click="emit('closeDrawer')" />
  <aside
    :class="cn(
      'fixed inset-y-0 left-0 z-[1050] flex flex-col border-r border-ui-border bg-ui-base transition-[width,transform] md:sticky md:top-0 md:h-dvh md:translate-x-0',
      isExpanded || isDrawerOpen ? 'w-[240px]' : 'w-[72px]',
      isDrawerOpen ? 'translate-x-0' : '-translate-x-full',
    )"
    aria-label="Navigasi"
  >
    <div class="flex h-14 items-center px-6">
      <button type="button" class="-m-[7px] hidden h-8 w-8 place-items-center rounded text-ui-muted hover:bg-ui-bg hover:text-ui-hi md:grid" :aria-label="isExpanded ? 'Ciutkan menu' : 'Lebarkan menu'" :aria-expanded="isExpanded" @click="emit('toggle')">
        <PanelLeft :size="18" />
      </button>
      <button type="button" class="grid h-10 w-10 place-items-center rounded text-ui-muted hover:bg-ui-bg hover:text-ui-hi md:hidden" aria-label="Tutup menu" @click="emit('closeDrawer')">
        <X :size="18" />
      </button>
      <span v-if="isExpanded || isDrawerOpen" class="ml-3 text-base font-bold text-ui-hi">{{ TITLE }}</span>
    </div>
    <nav class="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3">
      <template v-for="(group, groupIndex) in NAVIGATION" :key="groupIndex">
        <hr v-if="groupIndex" class="mx-3 my-2 border-ui-border" />
        <a
          v-for="item in group"
          :key="item.label"
          :href="`#/${item.path}`"
          :title="item.label"
          :aria-current="item.path === currentPath ? 'page' : undefined"
          :data-nav="item.path"
          :class="cn(
            'flex min-h-10 items-center gap-3 rounded px-3 text-sm font-semibold',
            item.path === currentPath ? 'bg-ui-primary/15 text-ui-primary-ink' : 'text-ui-muted hover:bg-ui-bg hover:text-ui-hi',
          )"
          @click="emit('closeDrawer')"
        >
          <component :is="item.icon" :size="18" class="shrink-0" />
          <span v-if="isExpanded || isDrawerOpen" class="flex-1 truncate">{{ item.label }}</span>
        </a>
      </template>
    </nav>
    <div class="px-6 py-4 text-xs text-ui-muted">Versi {{ VERSION }}</div>
  </aside>
</template>
