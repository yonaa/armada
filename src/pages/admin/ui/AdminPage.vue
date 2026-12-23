<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { accountRows, reportCompliance, useReadinessStore } from '@/entities/readiness'
import { PageFrame } from '@/widgets/page-frame'
import AccountList from './AccountList.vue'
import ReportCompliance from './ReportCompliance.vue'

/** Admin = who can report and who has not: report compliance next to the accounts that should send them. */
const { data, scopeContext, now } = storeToRefs(useReadinessStore())

const compliance = computed(() => reportCompliance(data.value, scopeContext.value, now.value))
const accounts = computed(() => accountRows(data.value, scopeContext.value, now.value))

const headline = computed(() => {
  const late = compliance.value.filter((row) => row.isStale).length
  const inactive = accounts.value.filter((row) => !row.account.isActive).length

  return `${compliance.value.length - late} dari ${compliance.value.length} depo di ${scopeContext.value.label} melapor tepat waktu; ${inactive} akun nonaktif.`
})
</script>

<template>
  <PageFrame title="Admin">
    <template #title>Admin: akun dan kepatuhan laporan</template>

    <p class="headline mt-6 max-w-[60ch] md:text-2xl" data-admin-headline>{{ headline }}</p>

    <div class="mt-10 grid grid-cols-1 items-start gap-12 xl:grid-cols-5">
      <ReportCompliance class="xl:col-span-2" :rows="compliance" />
      <AccountList class="xl:col-span-3" :rows="accounts" />
    </div>
  </PageFrame>
</template>
