<script setup lang="ts">
import { EntityLink, type CrewUnitRow } from '@/entities/readiness'
import { StatusBadge } from '@/shared/ui'
import CrewCount from './CrewCount.vue'

/** Phone layout: one card per division, only the roles that apply to its vehicle. */
defineProps<{ rows: CrewUnitRow[] }>()
</script>

<template>
  <ul>
    <li v-for="row in rows" :key="row.unit.id" class="border-b border-ui-border py-3" data-crew-card>
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <EntityLink kind="unit" :id="row.unit.id" class="font-semibold text-ui-hi">{{ row.unit.name }}</EntityLink>
          <p class="text-ui-text">{{ row.typeLabel }} · <EntityLink kind="depot" :id="row.depot.id">{{ row.depot.name }}</EntityLink></p>
        </div>
        <StatusBadge :status="row.status" />
      </div>
      <p class="mt-1 text-xs text-ui-text">Kendaraan siap berangkat: <span class="num text-ui-hi">{{ row.vehicleReady }}</span></p>
      <dl class="mt-1 grid grid-cols-2 gap-x-4">
        <div v-for="cell in row.cells.filter((candidate) => candidate.ready !== null)" :key="cell.role" class="flex justify-between gap-2 border-t border-ui-border py-1">
          <dt class="truncate">{{ cell.label }}</dt>
          <dd><CrewCount :cell="cell" /></dd>
        </div>
      </dl>
    </li>
  </ul>
</template>
