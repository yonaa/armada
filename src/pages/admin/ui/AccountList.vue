<script setup lang="ts">
import { computed, ref } from 'vue'
import { ACCOUNT_ROLE_LABELS, EntityLink, useReadinessStore, type AccountRole, type AccountRow } from '@/entities/readiness'
import { describeAge } from '@/shared/lib/date'
import { AppButton, ChipGroup, StatusBadge } from '@/shared/ui'

/** Role-based demo accounts. Activate / deactivate is reversible with the same button, so no confirm dialog. */
const props = defineProps<{ rows: AccountRow[] }>()

const readinessStore = useReadinessStore()
const filter = ref<AccountRole | 'semua'>('semua')
const visibleRows = computed(() => (filter.value === 'semua' ? props.rows : props.rows.filter((row) => row.account.role === filter.value)))
const lastToggled = ref<string | null>(null)

const options = computed(() => [
  { value: 'semua' as const, label: 'Semua', count: props.rows.length },
  ...(Object.keys(ACCOUNT_ROLE_LABELS) as AccountRole[]).map((role) => ({
    value: role,
    label: ACCOUNT_ROLE_LABELS[role],
    count: props.rows.filter((row) => row.account.role === role).length,
  })),
])

const toggledMessage = computed(() => {
  const row = props.rows.find((candidate) => candidate.account.id === lastToggled.value)

  return row ? `${row.account.username} ${row.account.isActive ? 'diaktifkan' : 'dinonaktifkan'}.` : ''
})

function toggle(accountId: string) {
  readinessStore.toggleAccount(accountId)
  lastToggled.value = accountId
}
</script>

<template>
  <section class="panel" aria-labelledby="account-title" data-accounts>
    <h2 id="account-title" class="h-section">Akun pengguna</h2>
    <p class="scope-label mt-1">Akun demo berbasis peran, tanpa nama orang. Ketuk cakupan untuk melihat depo atau wilayahnya.</p>
    <ChipGroup v-model="filter" class="mt-4" :options="options" label="Saring peran" />
    <p v-if="toggledMessage" class="mt-3 text-ui-hi" role="status" data-toggle-message>{{ toggledMessage }}</p>

    <ul class="mt-4">
      <li v-for="row in visibleRows" :key="row.account.id" class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-t border-ui-border py-3" :data-account="row.account.username">
        <div class="min-w-0">
          <p class="num font-semibold text-ui-hi">{{ row.account.username }}</p>
          <p class="text-xs text-ui-text">
            {{ row.roleLabel }} ·
            <EntityLink v-if="row.scope.kind" :kind="row.scope.kind" :id="row.scope.id">{{ row.scope.label }}</EntityLink>
            <template v-else>{{ row.scope.label }}</template>
            · masuk {{ describeAge(row.loginHoursAgo) }}
          </p>
        </div>
        <StatusBadge class="self-start" :status="row.account.isActive ? 'siap' : 'tidak-ada-data'" :label="row.account.isActive ? 'Aktif' : 'Nonaktif'" />
        <AppButton variant="quiet" size="sm" class="col-span-2 w-fit px-0" data-toggle-account @click="toggle(row.account.id)">
          {{ row.account.isActive ? 'Nonaktifkan' : 'Aktifkan' }}
        </AppButton>
      </li>
    </ul>
  </section>
</template>
