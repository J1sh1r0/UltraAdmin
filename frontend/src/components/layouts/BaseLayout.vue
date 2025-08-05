<!-- src/components/layouts/BaseLayout.vue -->
<template>
  <div class="layout-container">
    <!-- Sidebar -->
    <aside class="sidebar">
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
          severity="danger"
          class="logout-btn"
          @click="logout"
        />
      </div>
    </aside>

    <!-- Contenido -->
    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

onMounted(() => {
  const isLogged = localStorage.getItem('adminLogged')
  if (!isLogged && router.currentRoute.value.path !== '/login') {
    router.push('/login')
  }
})

const logout = () => {
  localStorage.removeItem('adminLogged')
  router.push('/login')
}
</script>

<style scoped>
.layout-container {
  display: flex;
  min-height: 100vh;
  background-color: #f9fafb;
}

.sidebar {
  width: 240px;
  background-color: #fff;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.sidebar-top {
  padding: 1.5rem 1rem 0;
}

.logo {
  display: block;
  max-width: 140px;
  margin: 0 auto 2rem;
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
  gap: 0.5rem;
  color: #374151;
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  transition: all 0.2s;
}

.menu-item:hover {
  background-color: #f3f4f6;
  color: #2563eb;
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
}

.main-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.main-content::-webkit-scrollbar {
  width: 6px;
}
.main-content::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 6px;
}
</style>
