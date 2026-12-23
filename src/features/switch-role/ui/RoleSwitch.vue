<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { ALL_SCOPE, useReadinessStore } from '@/entities/readiness'
import { ROLE_OPTIONS, useSessionStore, type RoleId } from '@/entities/session'
import { AppDropdown } from '@/shared/ui'

/** Switching role changes the default scope: Pimpinan sees all regions, Operator Depo their own depot. */
const sessionStore = useSessionStore()
const readinessStore = useReadinessStore()
const { role, homeDepotId } = storeToRefs(sessionStore)

const options = ROLE_OPTIONS.map((option) => ({ value: option.id, label: option.label, description: option.description }))

const selectedRole = computed({
  get: () => role.value,
  set: (nextRole: RoleId) => {
    sessionStore.setRole(nextRole)
    readinessStore.setScope(nextRole === 'operator' ? homeDepotId.value : ALL_SCOPE)
  },
})
</script>

<template>
  <AppDropdown v-model="selectedRole" :options="options" label="Tampilan:" title="Pilih tampilan" data-role-switch />
</template>
