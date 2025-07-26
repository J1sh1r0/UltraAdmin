<script setup lang="ts">
import { ref, reactive } from 'vue'
import { navigateTo } from '#app'

const form = reactive({ email: '', password: '' })
const errorMsg = ref('')

async function login() {
  errorMsg.value = ''

  try {
    const res = await $fetch('/api/login', {
      method: 'POST',
      body: form
    })

    console.log('Respuesta del backend:', res)

    if (res?.success === true) {
      await navigateTo('/dashboard')
    } else {
      errorMsg.value = 'Respuesta inesperada del servidor'
    }

  } catch (err: any) {
    console.error('Error desde backend:', err)
    errorMsg.value = err?.data?.message || 'Error de servidor'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700">
    <div class="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-sm space-y-6 animate-fade-in transition-all duration-500">
      
      <!-- Logo -->
      <div class="flex justify-center">
        <img src="/logo.jpg" alt="Logo de UltraLink" class="h-16 w-auto mb-2 drop-shadow-lg transition-transform duration-500 hover:scale-105" />
      </div>

      <div class="text-center">
        <h1 class="text-3xl font-bold text-gray-800">Iniciar Sesión</h1>
        <p class="text-sm text-gray-500">Accede a tu panel administrativo</p>
      </div>

      <form @submit.prevent="login" class="space-y-4">
        <div class="relative">
          <label class="block text-sm font-medium text-gray-700">Email</label>
          <div class="relative">
            <input
              v-model="form.email"
              type="email"
              required
              class="mt-1 w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:scale-[1.02] shadow-sm focus:shadow-md"
              placeholder="correo@ejemplo.com"
            />
            <svg class="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M16 12H8m0 0l4-4m-4 4l4 4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>

        <div class="relative">
          <label class="block text-sm font-medium text-gray-700">Contraseña</label>
          <div class="relative">
            <input
              v-model="form.password"
              type="password"
              required
              class="mt-1 w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:scale-[1.02] shadow-sm focus:shadow-md"
              placeholder="••••••••"
            />
            <svg class="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M12 11c1.38 0 2.5-1.12 2.5-2.5S13.38 6 12 6s-2.5 1.12-2.5 2.5S10.62 11 12 11z" />
              <path d="M12 11c-4.418 0-8 1.79-8 4v1h16v-1c0-2.21-3.582-4-8-4z"/>
            </svg>
          </div>
        </div>

        <button
          type="submit"
          class="w-full py-2 px-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-md"
        >
          Entrar
        </button>

        <transition name="fade">
          <p v-if="errorMsg" class="text-sm text-red-600 text-center mt-2">
            {{ errorMsg }}
          </p>
        </transition>
      </form>
    </div>
  </div>
</template>

<style scoped>
@keyframes fade-in {
  0% { opacity: 0; transform: scale(0.95); }
  100% { opacity: 1; transform: scale(1); }
}
.animate-fade-in {
  animation: fade-in 0.6s ease-out;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.4s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
