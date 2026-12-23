<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { ActionList } from '@/widgets/readiness-summary'
import { SituationOverview } from '@/widgets/situation-board'

/** Compact Situasi inside the drawer: region boards and what needs action, with a way to the full page. */
</script>

<template>
  <div class="pb-8 pt-6" data-situation-tab>
    <SituationOverview />
    <ActionList class="mt-12 max-w-4xl" />
    <a href="#/situasi" class="mt-6 inline-flex min-h-10 items-center gap-1.5 rounded border border-ui-primary px-4 text-sm font-bold text-ui-primary-ink hover:bg-ui-primary/15" data-situation-link>
      Buka halaman Situasi lengkap <ArrowRight :size="16" aria-hidden="true" />
    </a>
  </div>
</template>
