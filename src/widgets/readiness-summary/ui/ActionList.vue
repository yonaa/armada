<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { Check, Send } from 'lucide-vue-next'
import { EntityLink, useReadinessStore } from '@/entities/readiness'
import { AppButton, StatusBadge } from '@/shared/ui'

const VISIBLE_COUNT = 5

const readinessStore = useReadinessStore()
const { actions, scopeContext } = storeToRefs(readinessStore)
const isShowingAll = ref(false)

const visibleActions = computed(() => (isShowingAll.value ? actions.value : actions.value.slice(0, VISIBLE_COUNT)))
</script>

<template>
  <section class="panel" aria-labelledby="action-list-title" data-action-list>
    <h3 id="action-list-title" class="text-base font-semibold text-ui-hi">
      Perlu tindakan <span class="font-normal text-ui-muted">({{ actions.length }})</span>
    </h3>
    <p v-if="!actions.length" class="mt-2 text-ui-text">
      Semua armada di {{ scopeContext.label }} siap. Tidak ada tindakan hari ini.
    </p>
    <ul v-else class="mt-2">
      <li v-for="item in visibleActions" :key="item.id" class="grid gap-x-3 gap-y-1 border-t border-ui-border py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)]" data-action-item>
        <div><StatusBadge :status="item.status" /></div>
        <div class="min-w-0">
          <EntityLink :kind="item.target.kind" :id="item.target.id" class="font-semibold text-ui-hi">{{ item.title }}</EntityLink>
          <p class="mt-0.5 text-ui-text">{{ item.detail }}</p>
          <template v-if="item.target.kind === 'depot' && item.status === 'tidak-ada-data'">
            <p v-if="readinessStore.hasReminder(item.target.id)" class="mt-2 flex items-center gap-1 text-xs text-ui-text" role="status">
              <Check :size="14" /> Pengingat terkirim ke {{ readinessStore.findDepot(item.target.id)?.name }}
            </p>
            <AppButton v-else size="sm" class="mt-2" @click="readinessStore.sendReminder(item.target.id)"><Send :size="14" /> Kirim pengingat</AppButton>
          </template>
        </div>
      </li>
    </ul>
    <AppButton v-if="actions.length > VISIBLE_COUNT" variant="quiet" class="mt-1 px-0" @click="isShowingAll = !isShowingAll">
      {{ isShowingAll ? 'Tampilkan lebih sedikit' : `Lihat semua (${actions.length})` }}
    </AppButton>
  </section>
</template>
