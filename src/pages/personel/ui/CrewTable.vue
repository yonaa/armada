<script setup lang="ts">
import { GlossaryTerm } from '@/entities/glossary'
import { CREW_ROLES, EntityLink, type CrewUnitRow } from '@/entities/readiness'
import { StatusBadge } from '@/shared/ui'
import CrewCount from './CrewCount.vue'

defineProps<{ rows: CrewUnitRow[] }>()
</script>

<template>
  <div class="scroll-x">
    <table class="tbl num">
      <thead>
        <tr>
          <th>Divisi</th>
          <th>Jenis kendaraan</th>
          <th>Depo</th>
          <th class="r">Kendaraan siap</th>
          <th v-for="crewRole in CREW_ROLES" :key="crewRole.role" class="r" :title="crewRole.label"><GlossaryTerm :code="crewRole.glossaryCode" /></th>
          <th>Status awak</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.unit.id" :data-crew-row="row.unit.id">
          <td><EntityLink kind="unit" :id="row.unit.id">{{ row.unit.name }}</EntityLink></td>
          <td>{{ row.typeLabel }}</td>
          <td><EntityLink kind="depot" :id="row.depot.id">{{ row.depot.name }}</EntityLink></td>
          <td class="r">{{ row.vehicleReady }}</td>
          <td v-for="cell in row.cells" :key="cell.role" class="r"><CrewCount :cell="cell" /></td>
          <td><StatusBadge :status="row.status" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
