<template>
  <div class="login-container animate__animated animate__fadeIn">
    <div class="login-card animate__animated animate__zoomIn">
      <div class="text-center mb-6">
        <img src="@/assets/Logo.jpg" alt="UltraLink" class="logo" />
        <h2 class="title">Panel de Supervisión</h2>
        <p class="subtitle">Acceso exclusivo para personal autorizado</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <!-- Correo -->
        <div class="input-group">
          <label class="form-label" for="correo">Correo electrónico</label>
          <div class="input-wrapper">
            <i class="pi pi-envelope icon" />
            <InputText
              id="correo"
              v-model="correo"
              placeholder="ejemplo@ultralink.com"
              class="input-field"
              :class="{ 'p-invalid': errorCampo && !correo }"
            />
          </div>
        </div>

        <!-- Contraseña -->
        <div class="input-group">
          <label class="form-label" for="password">Contraseña</label>
          <div class="input-wrapper">
            <i class="pi pi-lock icon" />
            <Password
              id="password"
              v-model="password"
              toggleMask
              :feedback="false"
              placeholder="••••••••"
              class="input-field"
              :class="{ 'p-invalid': errorCampo && !password }"
            />
          </div>
        </div>

        <!-- Botón -->
        <Button
          type="submit"
          label="Ingresar"
          icon="pi pi-sign-in"
          class="btn-ingresar"
          :loading="cargando"
          :disabled="!correo || !password"
        />
      </form>

      <!-- Error -->
      <p
        v-if="error"
        class="text-red-500 text-sm mt-4 text-center animate__animated animate__shakeX"
      >
        {{ error }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const correo = ref('')
const password = ref('')
const cargando = ref(false)
const error = ref('')
const errorCampo = ref(false)
const router = useRouter()

onMounted(() => {
  localStorage.removeItem('adminUser')
  localStorage.removeItem('adminLogged')
})

const handleLogin = async () => {
  cargando.value = true
  error.value = ''
  errorCampo.value = false

  if (!correo.value || !password.value) {
    error.value = 'Por favor, completa todos los campos.'
    errorCampo.value = true
    cargando.value = false
    return
  }

  try {
    const res = await axios.post('http://localhost:3000/api/admin/login', {
      correo: correo.value,
      password: password.value
    })

    localStorage.setItem('adminUser', JSON.stringify(res.data.usuario))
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
@import 'animate.css';

.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(to right, #e0f2fe, #f0f9ff);
  padding: 2rem;
}

.login-card {
  backdrop-filter: blur(12px);
  background-color: rgba(255, 255, 255, 0.9);
  padding: 2.5rem 2rem;
  border-radius: 1.5rem;
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.08);
  width: 100%;
  max-width: 420px;
  border: 1px solid rgba(203, 213, 225, 0.3);
}

.logo {
  height: 54px;
  object-fit: contain;
  margin: 0 auto 1rem auto;
}

.title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #2563eb;
  margin-bottom: 0.25rem;
}

.subtitle {
  font-size: 0.875rem;
  color: #6b7280;
}

.input-group {
  display: flex;
  flex-direction: column;
}

.input-wrapper {
  position: relative;
}

.icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
  font-size: 1rem;
  z-index: 10;
}

.input-field {
  width: 100%;
  padding-left: 2.5rem !important;
  border-radius: 3.5rem;
  border: 1px solid #cbd5e1;
  transition: border-color 0.2s ease;
}

.input-field:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
}

.form-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.25rem;
}

.btn-ingresar {
  width: 100%;
  padding: 0.75rem;
  font-weight: 600;
  border-radius: 1.5rem;
  transition: all 0.3s ease;
  background-color: #2563eb;
  border: none;
}

.btn-ingresar:hover {
  background-color: #1d4ed8;
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);
}
</style>
