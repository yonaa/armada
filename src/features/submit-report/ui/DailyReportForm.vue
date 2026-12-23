<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { Check, Send, Undo2 } from 'lucide-vue-next'
import { CATEGORIES, useReadinessStore, type AssetReport } from '@/entities/readiness'
import { formatTime } from '@/shared/lib/date'
import { AppButton } from '@/shared/ui'
import ReportRow from './ReportRow.vue'

/** Daily report for one depot. */
const props = defineProps<{ depotId: string }>()

const readinessStore = useReadinessStore()
const { data, lastReport } = storeToRefs(readinessStore)

const assets = computed(() => data.value.assets.filter((asset) => asset.depotId === props.depotId))

const drafts = ref<Record<string, AssetReport>>({})

function resetDrafts() {
  drafts.value = Object.fromEntries(assets.value.map((asset) => [asset.id, { assetId: asset.id, status: asset.status, reason: asset.reason }]))
}

resetDrafts()

const groups = computed(() =>
  CATEGORIES.map((category) => ({ ...category, assets: assets.value.filter((asset) => asset.category === category.category) })).filter((group) => group.assets.length),
)

const changedCount = computed(
  () => assets.value.filter((asset) => drafts.value[asset.id] && (drafts.value[asset.id].status !== asset.status || drafts.value[asset.id].reason !== asset.reason)).length,
)

const justSent = computed(() => (lastReport.value?.depotId === props.depotId ? lastReport.value : null))

function submit() {
  readinessStore.submitReport(props.depotId, Object.values(drafts.value))
  resetDrafts()
}

function undo() {
  readinessStore.undoLastReport()
  resetDrafts()
}
</script>

<template>
  <form class="mt-6 max-w-3xl" aria-label="Laporan harian" data-report-form @submit.prevent="submit">
    <p v-if="!assets.length" class="text-ui-text">Depo ini tidak memiliki alat untuk dilaporkan.</p>

    <section v-for="group in groups" :key="group.category" class="mt-8 first:mt-0" :aria-labelledby="`report-${group.category}`">
      <h2 :id="`report-${group.category}`" class="text-base font-semibold text-ui-hi">{{ group.name }} <span class="font-normal text-ui-muted">({{ group.assets.length }})</span></h2>
      <ul class="mt-2">
        <ReportRow v-for="asset in group.assets" :key="asset.id" v-model="drafts[asset.id]" :asset="asset" />
      </ul>
    </section>

    <div class="sticky bottom-0 mt-6 flex flex-wrap items-center gap-3 border-t border-ui-border bg-ui-base py-3" data-report-bar>
      <p v-if="justSent" class="flex flex-1 items-center gap-1.5 text-ui-hi" role="status" data-report-sent>
        <Check :size="16" /> Laporan terkirim {{ formatTime(justSent.at) }}, {{ justSent.changedCount }} alat diperbarui.
        <AppButton variant="quiet" size="sm" data-report-undo @click="undo"><Undo2 :size="14" /> Urungkan</AppButton>
      </p>
      <p v-else class="flex-1 text-ui-text" data-report-changes>{{ changedCount ? `${changedCount} perubahan belum dikirim.` : 'Belum ada perubahan. Kirim untuk mengonfirmasi semua status masih sama.' }}</p>
      <AppButton type="submit" data-report-submit><Send :size="16" /> Kirim laporan</AppButton>
    </div>
  </form>
</template>
