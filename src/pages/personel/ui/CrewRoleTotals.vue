<script setup lang="ts">
import { GlossaryTerm } from '@/entities/glossary'
import type { CrewRoleTotal } from '@/entities/readiness'
import { BulletBar } from '@/shared/ui'

/** Per role: share of divisions with enough crew (a summed total would hide per-division gaps). Bars, not gauges. */
defineProps<{ totals: CrewRoleTotal[] }>()
</script>

<template>
  <section class="panel" aria-labelledby="crew-role-title" data-crew-roles>
    <h2 id="crew-role-title" class="text-sm font-semibold text-ui-hi">Per jabatan awak</h2>
    <ul class="mt-2 grid grid-cols-1 gap-x-6 md:grid-cols-2 xl:grid-cols-3">
      <li v-for="total in totals" :key="total.role" class="border-t border-ui-border py-2" :data-crew-role="total.role">
        <p class="flex items-baseline justify-between gap-2">
          <span class="text-ui-hi">{{ total.label }} (<GlossaryTerm :code="total.glossaryCode" />)</span>
          <span class="num text-sm text-ui-hi">{{ total.unitsApplicable - total.unitsShort }} / {{ total.unitsApplicable }} divisi</span>
        </p>
        <BulletBar
          class="mt-1.5"
          :value="total.unitsApplicable - total.unitsShort"
          :total="total.unitsApplicable"
          :label="`${total.unitsApplicable - total.unitsShort} dari ${total.unitsApplicable} divisi punya ${total.label.toLowerCase()} cukup`"
        />
        <p class="mt-1 text-xs text-ui-text">
          <span v-if="total.unitsShort" class="text-ui-warning">{{ total.unitsShort }} divisi kurang · </span>{{ total.ready }} siap untuk {{ total.needed }} kendaraan
        </p>
      </li>
    </ul>
  </section>
</template>
