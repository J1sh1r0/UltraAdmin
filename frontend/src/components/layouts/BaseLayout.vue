<!-- src/components/layouts/BaseLayout.vue -->
<template>
  <div class="layout-container">
    <!-- Sidebar -->
    <aside class="sidebar shadow-3 animate__animated animate__fadeInLeft" :class="{ collapsed: sidebarColapsada }">
      <div class="sidebar-top">
        <button class="hamburger" type="button" @click="toggleSidebar" :aria-expanded="!sidebarColapsada">
          <i class="pi" :class="sidebarColapsada ? 'pi-angle-right' : 'pi-bars'"></i>
        </button>

        <img src="@/assets/Logo.jpg" alt="UltraLink" class="logo" />

        <!-- Sidebar -->
        <nav class="menu">
          <RouterLink to="/" class="menu-item" exact-active-class="active-link">
            <i class="pi pi-home"></i>
            <span>Dashboard</span>
            <b class="active-indicator"></b>
          </RouterLink>

          <RouterLink to="/acciones" class="menu-item" active-class="active-link">
            <i class="pi pi-list"></i>
            <span>Acciones</span>
            <b class="active-indicator"></b>
          </RouterLink>

          <RouterLink to="/mapa" class="menu-item" active-class="active-link">
            <i class="pi pi-map"></i>
            <span>Mapa</span>
            <b class="active-indicator"></b>
          </RouterLink>

          <RouterLink to="/calidad" class="menu-item" active-class="active-link">
            <i class="pi pi-star"></i>
            <span>Calidad</span>
            <b class="active-indicator"></b>
          </RouterLink>
        </nav>

      </div>

      <div class="sidebar-bottom">
        <Button label="Cerrar sesión" icon="pi pi-sign-out" class="logout-btn" severity="danger" @click="logout" />
      </div>
    </aside>

    <!-- Contenido -->
    <main class="main-content animate__animated animate__fadeIn">
      <RouterView />
    </main>

    <!-- Botón flotante para modo oscuro/claro -->
    <Button class="theme-toggle" severity="secondary" rounded @click="toggleModoOscuro"
      :icon="modoOscuro ? 'pi pi-sun' : 'pi pi-moon'" :label="modoOscuro ? 'Modo Claro' : 'Modo Oscuro'" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const modoOscuro = ref(false)
const sidebarColapsada = ref(false)

const applyResponsiveSidebar = () => {
  sidebarColapsada.value = window.innerWidth < 1100
}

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

  // Sidebar responsive por tamaño
  applyResponsiveSidebar()
  window.addEventListener('resize', applyResponsiveSidebar)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', applyResponsiveSidebar)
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

const toggleSidebar = () => {
  sidebarColapsada.value = !sidebarColapsada.value
}
</script>

<style scoped>
@import 'animate.css';

.layout-container {
  display: flex;
  min-height: 100vh;
  background:
    radial-gradient(1800px 600px at -10% -20%, rgba(59, 130, 246, 0.08), transparent 60%),
    radial-gradient(1400px 500px at 110% 120%, rgba(99, 102, 241, 0.08), transparent 60%),
    var(--bg-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}

/* ========== SIDEBAR ========== */
.sidebar {
  width: 260px;
  background: linear-gradient(180deg, var(--sidebar-bg), color-mix(in oklab, var(--sidebar-bg) 85%, #ffffff 15%));
  border-right: 1px solid rgba(148, 163, 184, 0.25);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-radius: 0 1.2rem 1.2rem 0;
  position: sticky;
  top: 0;
  height: 100vh;
  backdrop-filter: blur(10px);
  transition: width 0.25s ease, background 0.3s ease, border-color 0.3s ease;
  overflow: hidden;
  box-shadow:
    0 10px 20px rgba(2, 6, 23, 0.04),
    0 20px 40px rgba(37, 99, 235, 0.06);
}

.sidebar.collapsed {
  width: 86px;
}

.sidebar-top {
  padding: 1.2rem 1rem 0.5rem 1rem;
}

.hamburger {
  appearance: none;
  background: transparent;
  border: 0;
  color: var(--text-color);
  font-size: 1.25rem;
  border-radius: 0.75rem;
  padding: 0.5rem 0.6rem;
  margin-bottom: 0.75rem;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.hamburger:hover {
  background: rgba(59, 130, 246, 0.12);
  transform: translateX(2px);
}

.logo {
  display: block;
  max-width: 150px;
  height: 48px;
  margin: 0.2rem auto 1.6rem auto;
  object-fit: contain;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.12));
  transition: transform 0.25s ease;
}

.sidebar.collapsed .logo {
  max-width: 40px;
  height: 40px;
  margin: 0.3rem auto 1rem auto;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0 0.25rem;
}

.menu-item {
  position: relative;
  display: grid;
  grid-template-columns: 24px 1fr auto;
  align-items: center;
  column-gap: 0.75rem;
  color: var(--text-color);
  text-decoration: none;
  font-weight: 600;
  padding: 0.7rem 0.9rem;
  border-radius: 0.9rem;
  transition: transform 0.15s ease, background-color 0.2s ease, color 0.2s ease;
  isolation: isolate;
}

.menu-item i {
  font-size: 1.05rem;
  opacity: 0.9;
}

.menu-item span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar.collapsed .menu-item {
  grid-template-columns: 1fr;
  place-items: center;
  padding: 0.7rem 0.5rem;
}

.sidebar.collapsed .menu-item span {
  display: none;
}

.menu-item:hover {
  background-color: color-mix(in oklab, var(--sidebar-bg) 70%, #3b82f6 30%);
  color: #1e3a8a;
  transform: translateX(3px);
}

.active-link {
  background-color: #e0f2fe;
  color: #1d4ed8;
  box-shadow: 0 8px 22px rgba(37, 99, 235, 0.18);
}

/* Indicador de selección (barra y glow) */
.menu-item .active-indicator {
  position: absolute;
  left: 8px;
  top: 50%;
  translate: 0 -50%;
  width: 6px;
  height: 60%;
  border-radius: 999px;
  background: linear-gradient(180deg, #60a5fa, #2563eb);
  opacity: 0;
  transition: opacity 0.2s ease, height 0.2s ease;
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.45);
}

.menu-item.active-link .active-indicator {
  opacity: 1;
  height: 70%;
}

.sidebar-bottom {
  padding: 1rem;
  border-top: 1px solid rgba(148, 163, 184, 0.25);
}

.logout-btn {
  width: 100%;
  border-radius: 999px;
  font-weight: 700;
  padding: 0.7rem 1rem;
  box-shadow: 0 10px 18px rgba(239, 68, 68, 0.2);
  transition: transform 0.15s ease;
}

.logout-btn:active {
  transform: translateY(1px);
}

/* ========== CONTENIDO PRINCIPAL ========== */
.main-content {
  flex: 1;
  padding: 2rem 2.5rem;
  overflow-y: auto;
  scroll-behavior: smooth;
  background: radial-gradient(800px 300px at 60% 0%, rgba(59, 130, 246, 0.08), transparent 60%) var(--content-bg);
  color: var(--text-color);
  transition: background 0.3s ease, color 0.3s ease;
}

.main-content::-webkit-scrollbar {
  width: 8px;
}

.main-content::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: 6px;
}

:global(.dark-mode) .main-content::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.18);
}

/* ========== BOTÓN TEMA ========== */
.theme-toggle {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  z-index: 100;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
}

/* ========== VARIABLES DE TEMA ========== */
:global(.light-mode) {
  --bg-color: #f3f4f6;
  --sidebar-bg: #ffffff;
  --content-bg: #f9fafb;
  --text-color: #0f172a;
}

:global(.dark-mode) {
  --bg-color: #0b1220;
  --sidebar-bg: #111827;
  --content-bg: #0b1220;
  --text-color: #e5e7eb;
}

/* ========== RESPONSIVE ========== */
@media (max-width: 1024px) {
  .main-content {
    padding: 1.2rem 1.25rem;
  }
}

@media (max-width: 768px) {
  .theme-toggle {
    bottom: 1rem;
    right: 1rem;
  }
}
</style>
