<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { Bell, BookOpen, ChevronDown, LogOut, Menu, Moon, Sun, User } from 'lucide-vue-next'
import { useGlossaryStore } from '@/entities/glossary'
import { EntityLink, useReadinessStore } from '@/entities/readiness'
import { useSessionStore } from '@/entities/session'
import { SUBTITLE, TITLE } from '@/shared/config'
import { useTheme } from '@/shared/lib/useTheme'
import { AppButton, AppPopover, StatusBadge } from '@/shared/ui'

const emit = defineEmits<{ openMenu: [] }>()

const glossaryStore = useGlossaryStore()
const { actions } = storeToRefs(useReadinessStore())
const { userName, roleOption } = storeToRefs(useSessionStore())

const { theme, toggleTheme } = useTheme()

const bellButton = ref<HTMLElement>()
const isBellOpen = ref(false)
const userButton = ref<HTMLElement>()
const isUserOpen = ref(false)
</script>

<template>
  <header class="sticky top-0 z-[1030] flex h-14 shrink-0 items-center gap-1 border-b border-ui-border bg-ui-base px-2 md:gap-3 md:px-6">
    <button type="button" class="grid h-10 w-10 place-items-center rounded text-ui-muted hover:bg-ui-bg md:hidden" aria-label="Buka menu" @click="emit('openMenu')">
      <Menu :size="20" />
    </button>
    <span class="hidden flex-1 truncate text-sm text-ui-hi lg:block">{{ SUBTITLE }}</span>
    <span class="flex-1 text-sm font-semibold text-ui-hi lg:hidden">{{ TITLE }}</span>

    <button type="button" class="flex min-h-10 items-center gap-1.5 rounded px-2 text-sm font-semibold text-ui-text hover:bg-ui-bg hover:text-ui-hi" data-open-kamus @click="glossaryStore.openKamus()">
      <BookOpen :size="18" /> Kamus
    </button>

    <button type="button" class="grid h-10 w-10 place-items-center rounded text-ui-muted hover:bg-ui-bg hover:text-ui-hi" :aria-label="theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'" :title="theme === 'dark' ? 'Mode terang' : 'Mode gelap'" data-theme-toggle @click="toggleTheme">
      <component :is="theme === 'dark' ? Sun : Moon" :size="18" />
    </button>

    <button ref="bellButton" type="button" class="relative grid h-10 w-10 place-items-center rounded text-ui-muted hover:bg-ui-bg hover:text-ui-hi" :aria-label="`Notifikasi, ${actions.length} perlu tindakan`" @click="isBellOpen = !isBellOpen">
      <Bell :size="18" />
      <span v-if="actions.length" class="absolute right-1 top-1 min-w-4 rounded-full bg-ui-primary px-0.5 text-center text-xs font-bold leading-4 text-ui-on-primary">{{ actions.length }}</span>
    </button>
    <AppPopover v-if="isBellOpen" :anchor="bellButton" title="Perlu tindakan" :width="320" @close="isBellOpen = false">
      <div v-for="item in actions.slice(0, 4)" :key="item.id" class="flex flex-col items-start gap-1 border-t border-ui-border py-2 first:border-0">
        <StatusBadge :status="item.status" />
        <EntityLink :kind="item.target.kind" :id="item.target.id" class="text-ui-hi" @click="isBellOpen = false">{{ item.title }}</EntityLink>
      </div>
    </AppPopover>

    <button ref="userButton" type="button" class="flex min-h-10 items-center gap-2 rounded px-2 text-left hover:bg-ui-bg" aria-haspopup="menu" :aria-expanded="isUserOpen" aria-label="Akun" data-dd @click="isUserOpen = !isUserOpen">
      <User :size="18" class="text-ui-muted" />
      <span class="hidden sm:block">
        <span class="block text-xs text-ui-hi">{{ userName }}</span>
        <span class="block text-xs text-ui-muted">{{ roleOption.label }}</span>
      </span>
      <ChevronDown :size="16" class="text-ui-muted transition-transform" :class="isUserOpen && 'rotate-180'" />
    </button>
    <AppPopover v-if="isUserOpen" :anchor="userButton" title="Akun" :width="240" @close="isUserOpen = false">
      <p class="text-ui-hi">{{ userName }}</p>
      <p class="text-xs text-ui-muted">Tampilan: {{ roleOption.label }} (ubah di atas halaman)</p>
      <AppButton size="sm" class="mt-3 w-full" @click="isUserOpen = false"><LogOut :size="14" /> Keluar</AppButton>
    </AppPopover>
  </header>
</template>
