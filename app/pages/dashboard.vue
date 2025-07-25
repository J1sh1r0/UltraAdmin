<script setup lang="ts">
const summary = await useAsyncData('summary', () =>
  $fetch<{
    servicesToday: number
    tasksByStatus: Record<string, number>
  }>('/api/summary')
)
</script>

<script lang="ts">
export default {
  definePageMeta: {
    middleware: 'auth',
    layout: 'admin'
  }
}
</script>

<template>
  <SummaryCard :count="summary?.data?.value?.servicesToday ?? 0" />
<TareasChart :data="summary?.data?.value?.tasksByStatus ?? {}" />
</template>


<style>

</style>