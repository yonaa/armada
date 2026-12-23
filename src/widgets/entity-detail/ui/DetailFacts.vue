<script setup lang="ts">
/** Label / value list used by every detail view. */
defineProps<{ facts: { label: string; value: string }[] }>()
</script>

<template>
  <dl class="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-x-3 gap-y-1.5">
    <template v-for="fact in facts" :key="fact.label">
      <dt class="text-ui-muted">{{ fact.label }}</dt>
      <dd class="text-ui-hi">{{ fact.value }}</dd>
    </template>
  </dl>
</template>
