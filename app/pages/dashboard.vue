<template>
  <div class="p-8">
    <h1 class="text-3xl font-bold text-gray-800 mb-4">Bienvenido a UltraLink+</h1>
    <p class="text-gray-600">Este es tu panel de administración.</p>

    <button @click="logout" class="mt-6 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
      Cerrar sesión
    </button>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth']
})

const logout = () => {
  const user = useCookie('user')
  user.value = null
  navigateTo('/login')
}
</script>
