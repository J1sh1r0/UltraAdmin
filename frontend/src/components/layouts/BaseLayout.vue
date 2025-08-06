<!-- src/components/layouts/BaseLayout.vue -->
<template>
  <div class="layout-container">
    <!-- Sidebar -->
    <aside class="sidebar shadow-3 animate__animated animate__fadeInLeft">
      <div class="sidebar-top">
        <img src="@/assets/Logo.jpg" alt="UltraLink" class="logo" />
        <nav class="menu">
          <RouterLink to="/" class="menu-item" active-class="active-link">
            <i class="pi pi-home" />
            <span>Dashboard</span>
          </RouterLink>
          <RouterLink to="/acciones" class="menu-item" active-class="active-link">
            <i class="pi pi-list" />
            <span>Acciones</span>
          </RouterLink>
        </nav>
      </div>

      <div class="sidebar-bottom">
        <Button
          label="Cerrar sesión"
          icon="pi pi-sign-out"
          class="logout-btn"
          severity="danger"
          @click="logout"
        />
      </div>
    </aside>

    <!-- Contenido -->
    <main class="main-content animate__animated animate__fadeIn">
      <RouterView />
    </main>

    <!-- Botón flotante para modo oscuro/claro -->
    <Button
      icon="pi pi-moon"
      class="theme-toggle"
      severity="secondary"
      rounded
      @click="toggleModoOscuro"
      :label="modoOscuro ? 'Modo Claro' : 'Modo Oscuro'"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const modoOscuro = ref(false)

onMounted(() => {
  // Redirección si no ha iniciado sesión
  const isLogged = localStorage.getItem('adminLogged')
  if (!isLogged && router.currentRoute.value.path !== '/login') {
    router.push('/login')
  }

  // Cargar modo oscuro/claro desde localStorage
  const temaGuardado = localStorage.getItem('temaOscuro')
  modoOscuro.value = temaGuardado === 'true'
  actualizarModo()
})

const logout = () => {
  localStorage.removeItem('adminLogged')
  localStorage.removeItem('adminUser')
  router.push('/login')
}

const toggleModoOscuro = () => {
  modoOscuro.value = !modoOscuro.value
  localStorage.setItem('temaOscuro', String(modoOscuro.value))
  actualizarModo()
}

const actualizarModo = () => {
  const body = document.body
  if (modoOscuro.value) {
    body.classList.add('dark-mode')
    body.classList.remove('light-mode')
  } else {
    body.classList.add('light-mode')
    body.classList.remove('dark-mode')
  }
}
</script>

<style scoped>
@import 'animate.css';

.layout-container {
  display: flex;
  min-height: 100vh;
  background-color: var(--bg-color);
  transition: background-color 0.3s ease;
}

/* SIDEBAR */
.sidebar {
  width: 240px;
  background-color: var(--sidebar-bg);
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-radius: 0 1rem 1rem 0;
}

.sidebar-top {
  padding: 2rem 1rem 0;
}

.logo {
  display: block;
  max-width: 140px;
  margin: 0 auto 2rem auto;
  object-fit: contain;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--text-color);
  text-decoration: none;
  font-weight: 500;
  padding: 0.6rem 1rem;
  border-radius: 0.75rem;
  transition: all 0.2s ease-in-out;
}

.menu-item:hover {
  background-color: #eff6ff;
  color: #2563eb;
  transform: translateX(3px);
}

.active-link {
  background-color: #e0f2fe;
  color: #2563eb;
  font-weight: 600;
}

.sidebar-bottom {
  padding: 1rem;
  border-top: 1px solid #e5e7eb;
}

.logout-btn {
  width: 100%;
  border-radius: 999px;
  font-weight: 600;
  padding: 0.6rem 1rem;
}

/* CONTENIDO PRINCIPAL */
.main-content {
  flex: 1;
  padding: 2rem 2.5rem;
  overflow-y: auto;
  scroll-behavior: smooth;
  background-color: var(--content-bg);
  color: var(--text-color);
}

.main-content::-webkit-scrollbar {
  width: 6px;
}
.main-content::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.08);
  border-radius: 6px;
}

/* BOTÓN TEMA */
.theme-toggle {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  z-index: 100;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
}

/* VARIABLES DE TEMA */
:global(.light-mode) {
  --bg-color: #f3f4f6;
  --sidebar-bg: #ffffff;
  --content-bg: #f9fafb;
  --text-color: #1f2937;
}

:global(.dark-mode) {
  --bg-color: #0f172a;
  --sidebar-bg: #1e293b;
  --content-bg: #111827;
  --text-color: #f3f4f6;
}
</style>
