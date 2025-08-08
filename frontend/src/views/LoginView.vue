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
  padding: 2rem;
  background: linear-gradient(-45deg, #e0f2fe, #f0f9ff, #dbeafe, #f8fafc);
  background-size: 400% 400%;
  animation: gradientFlow 15s ease infinite;
}

@keyframes gradientFlow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.login-card {
  backdrop-filter: blur(15px);
  background-color: rgba(255, 255, 255, 0.95);
  padding: 3rem 2.5rem;
  border-radius: 1.75rem;
  box-shadow:
    0 10px 15px rgba(0, 0, 0, 0.05),
    0 15px 35px rgba(37, 99, 235, 0.1),
    inset 0 0 0.5px rgba(255, 255, 255, 0.4);
  max-width: 440px;
  width: 100%;
  border: 1px solid rgba(203, 213, 225, 0.35);
  position: relative;
  overflow: hidden;
}

.login-card::before {
  content: "";
  position: absolute;
  top: -60px;
  right: -60px;
  width: 150px;
  height: 150px;
  background: radial-gradient(circle, #93c5fd, transparent 60%);
  opacity: 0.3;
  z-index: 0;
}

.logo {
  height: 60px;
  object-fit: contain;
  margin: 0 auto 1rem;
  filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.15));
  transition: transform 0.3s ease;
}

.logo:hover {
  transform: scale(1.05);
}

.title {
  font-size: 1.85rem;
  font-weight: 800;
  color: #1e40af;
  margin-bottom: 0.3rem;
  letter-spacing: -0.5px;
}

.subtitle {
  font-size: 0.9rem;
  color: #64748b;
  margin-bottom: 1.8rem;
}

.input-group {
  display: flex;
  flex-direction: column;
}

.form-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 0.3rem;
  position: relative;
  z-index: 2;
}

.input-wrapper {
  position: relative;
  z-index: 2;
}

.icon {
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  font-size: 1.1rem;
  z-index: 10;
}

.input-field {
  width: 100%;
  padding-left: 2.5rem !important;
  padding-right: 1rem;
  height: 2.8rem;
  border-radius: 9999px;
  border: 1px solid #cbd5e1;
  background-color: #f1f5f9;
  transition: all 0.3s ease;
}

.input-field:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.25);
  background-color: #fff;
}

.p-password input.input-field {
  padding-left: 2.5rem !important;
}

.btn-ingresar {
  width: 100%;
  padding: 0.85rem;
  font-weight: 600;
  border-radius: 9999px;
  background-color: #2563eb;
  border: none;
  color: white;
  font-size: 1rem;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  margin-top: 0.5rem;
  z-index: 2;
}

.btn-ingresar::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.15), transparent 70%);
  transform: scale(0);
  transition: transform 0.3s ease;
  border-radius: inherit;
}

.btn-ingresar:hover {
  background-color: #1d4ed8;
  box-shadow: 0 12px 25px rgba(37, 99, 235, 0.25);
}

.btn-ingresar:active::after {
  transform: scale(3);
}

.text-red-500 {
  color: #dc2626;
  font-weight: 500;
  z-index: 2;
}
</style>
