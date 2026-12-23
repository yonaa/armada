<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { Clock } from 'lucide-vue-next'
import { EntityLink, isReportStale, useReadinessStore } from '@/entities/readiness'
import { useSessionStore } from '@/entities/session'
import { DailyReportForm } from '@/features/submit-report'
import { describeAge, formatDateTime, hoursBetween } from '@/shared/lib/date'
import { AppDropdown } from '@/shared/ui'
import { PageFrame } from '@/widgets/page-frame'

/** Operator = the Depo operator's daily report. Starts on the user's own depot; other depots selectable for the demo. */
const readinessStore = useReadinessStore()
const { data, now } = storeToRefs(readinessStore)
const { homeDepotId } = storeToRefs(useSessionStore())

const depotId = ref(homeDepotId.value)
const depot = computed(() => readinessStore.findDepot(depotId.value))

const depotOptions = computed(() =>
  data.value.depots.map((candidate) => ({
    value: candidate.id,
    label: candidate.name,
    description: candidate.id === homeDepotId.value ? `${candidate.city} · Depo saya` : candidate.city,
  })),
)
</script>

<template>
  <PageFrame title="Operator" :has-scope-filter="false">
    <template #title>Laporan harian operator</template>

    <section v-if="depot" class="mt-6" aria-label="Depo yang dilaporkan" data-operator-page>
      <AppDropdown v-model="depotId" :options="depotOptions" label="Depo:" title="Laporkan untuk" data-report-depot />
      <p class="headline mt-4 max-w-[60ch]" data-operator-headline>
        Perbarui status setiap alat di <EntityLink kind="depot" :id="depot.id">{{ depot.name }}</EntityLink>, lalu kirim.
      </p>
      <p class="mt-1 text-ui-text" data-last-report>
        Laporan terakhir {{ formatDateTime(depot.lastReportAt) }} ({{ describeAge(hoursBetween(depot.lastReportAt, now)) }}).
        <span v-if="isReportStale(depot, now)" class="inline-flex items-center gap-1 font-semibold text-ui-warning"><Clock :size="14" /> Sudah lebih dari 24 jam.</span>
      </p>
      <p class="scope-label mt-1">Data demo: perubahan hanya tersimpan selama halaman terbuka.</p>

      <DailyReportForm :key="depot.id" :depot-id="depot.id" />
    </section>
  </PageFrame>
</template>
