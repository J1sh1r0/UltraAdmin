<!-- src/views/LoginView.vue -->
<template>
  <div class="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-100 to-white animate__animated animate__fadeInDown">
    <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
      <h2 class="text-3xl font-bold text-center text-blue-700 mb-6">
        Panel de Administración
      </h2>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <div>
          <label for="correo" class="block text-sm font-semibold text-gray-700 mb-1">Correo</label>
          <InputText
            id="correo"
            v-model="correo"
            class="w-full"
            placeholder="ejemplo@ultralink.com"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-semibold text-gray-700 mb-1">Contraseña</label>
          <Password
            id="password"
            v-model="password"
            toggleMask
            class="w-full"
            :feedback="false"
            placeholder="••••••••"
          />
        </div>

        <Button
          label="Ingresar"
          icon="pi pi-sign-in"
          class="w-full"
          :loading="cargando"
        />
      </form>

      <p v-if="error" class="text-red-500 text-sm mt-4 text-center animate__animated animate__shakeX">
        {{ error }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const correo = ref('')
const password = ref('')
const cargando = ref(false)
const error = ref('')
const router = useRouter()

const handleLogin = async () => {
  cargando.value = true
  error.value = ''

  try {
    await axios.post('http://localhost:3000/api/admin/login', {
      correo: correo.value,
      password: password.value
    })

    localStorage.setItem('adminLogged', 'true')
    router.push('/')
  } catch (err) {
    error.value = 'Credenciales inválidas'
  } finally {
    cargando.value = false
  }
}
</script>

<style scoped>
/* Puedes agregar estilos personalizados si lo deseas */
</style>
