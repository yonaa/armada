<script setup lang="ts">
import { Clock } from 'lucide-vue-next'
import { GlossaryTerm } from '@/entities/glossary'
import { CREW_ROLES, EntityLink, type VehicleGroup, type VehicleRow } from '@/entities/readiness'
import { describeAge, hoursBetween } from '@/shared/lib/date'
import { StatusBadge } from '@/shared/ui'

/** Desktop table: region rows carry subtotals computed from their division rows. */
defineProps<{ groups: VehicleGroup[]; total: VehicleGroup['count']; showCrew: boolean; now: string }>()

function positionText(row: VehicleRow) {
  return row.positions
    .map((position) => `${position.count} di ${position.depot.code}${position.notReady ? ` (${position.notReady} tidak siap)` : ''}`)
    .join(' · ')
}
</script>

<template>
  <div class="scroll-x">
    <table class="tbl num" :class="showCrew ? 'min-w-[1180px]' : 'min-w-[860px]'">
      <thead>
        <tr v-if="showCrew">
          <th colspan="7" />
          <th :colspan="CREW_ROLES.length" class="border-l border-ui-border !text-center">Jumlah awak siap berangkat</th>
        </tr>
        <tr>
          <th class="w-[120px]"><GlossaryTerm code="Divisi" /></th>
          <th class="w-[130px]">Jenis kendaraan</th>
          <th class="w-[150px]"><GlossaryTerm code="Depo" /></th>
          <th class="r w-[56px]"><GlossaryTerm code="Kuat" /></th>
          <th class="r w-[56px]">Siap</th>
          <th class="w-[120px]">Status</th>
          <th>Posisi kendaraan</th>
          <th v-for="crewRole in showCrew ? CREW_ROLES : []" :key="crewRole.role" class="r w-[76px]">
            {{ crewRole.label }} <span class="block font-normal"><GlossaryTerm :code="crewRole.glossaryCode" /></span>
          </th>
        </tr>
      </thead>
      <tbody v-for="group in groups" :key="group.region.id">
        <tr class="bg-ui-group font-semibold text-ui-hi" data-group-row>
          <td colspan="3"><EntityLink kind="region" :id="group.region.id">{{ group.region.name }}</EntityLink></td>
          <td class="r" data-group-total>{{ group.count.total }}</td>
          <td class="r" data-group-ready>{{ group.count.ready }}</td>
          <td colspan="2" class="font-normal">{{ group.count.readyPercent }}% siap</td>
          <td v-for="crewRole in showCrew ? CREW_ROLES : []" :key="crewRole.role" class="r">{{ group.crew[crewRole.role] }}</td>
        </tr>
        <tr v-for="row in group.rows" :key="row.unit.id" class="bg-ui-bg even:bg-ui-elevated/60" :data-unit-row="row.unit.id">
          <td><EntityLink kind="unit" :id="row.unit.id">{{ row.unit.name }}</EntityLink></td>
          <td>{{ row.typeLabel }}</td>
          <td>
            <EntityLink kind="depot" :id="row.depot.id">{{ row.depot.name }}</EntityLink>
            <span v-if="row.isStale" class="mt-0.5 flex items-center gap-1 text-xs text-ui-warning">
              <Clock :size="12" /> Laporan {{ describeAge(hoursBetween(row.depot.lastReportAt, now)) }}
            </span>
          </td>
          <td class="r">{{ row.count.total }}</td>
          <td class="r">{{ row.count.ready }}</td>
          <td><StatusBadge :status="row.status" /></td>
          <td>{{ positionText(row) }}</td>
          <td v-for="crewRole in showCrew ? CREW_ROLES : []" :key="crewRole.role" class="r">
            <span v-if="row.crew[crewRole.role] === null" class="text-ui-dimmed" title="Tidak berlaku untuk jenis kendaraan ini" aria-label="Tidak berlaku">—</span>
            <template v-else>{{ row.crew[crewRole.role] }}</template>
          </td>
        </tr>
      </tbody>
      <tfoot v-if="groups.length > 1">
        <tr class="border-t-2 border-ui-hi font-semibold text-ui-hi">
          <td colspan="3" class="px-2 py-2">Jumlah semua wilayah</td>
          <td class="r px-2" data-grand-total>{{ total.total }}</td>
          <td class="r px-2" data-grand-ready>{{ total.ready }}</td>
          <td colspan="2" class="px-2 font-normal">{{ total.readyPercent }}% siap</td>
          <td v-for="crewRole in showCrew ? CREW_ROLES : []" :key="crewRole.role" class="r px-2">
            {{ groups.reduce((sum, group) => sum + group.crew[crewRole.role], 0) }}
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
</template>
