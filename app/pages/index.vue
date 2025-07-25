<!-- app/pages/index.vue -->
<template>
  <div>
    <h1>Bienvenido a UltraLink Admin</h1>
    <p>Redirigiendo al login...</p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false, // o 'default' si ya tienes un layout
})

navigateTo('/login')
</script>
