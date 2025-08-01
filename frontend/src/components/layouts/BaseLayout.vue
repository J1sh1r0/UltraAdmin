<!-- src/components/layouts/BaseLayout.vue -->
<template>
  <div class="layout-container">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="logo-wrapper">
        <!-- Usa @/assets si el logo está en src/assets -->
        <img src="@/assets/Logo.jpg" alt="UltraLink" class="logo" />
      </div>

      <nav class="menu">
        <RouterLink to="/" class="menu-item">
          <i class="pi pi-home" />
          <span>Dashboard</span>
        </RouterLink>
        <RouterLink to="/acciones" class="menu-item">
          <i class="pi pi-list" />
          <span>Acciones</span>
        </RouterLink>
      </nav>
    </aside>

    <!-- Zona principal -->
    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.layout-container {
  display: flex;
  min-height: 100vh;
  color: #1f2937; /* text-gray-800 */
}

/* Sidebar */
.sidebar {
  width: 250px;
  background-color: #fff;
  border-right: 1px solid #e5e7eb;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
}

.logo-wrapper {
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.logo {
  width: 100%;
  height: auto;
  object-fit: contain;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #374151;
  text-decoration: none;
  font-weight: 500;
}

.menu-item:hover {
  color: #2563eb; /* hover:text-blue-600 */
}

/* Contenido principal */
.main-content {
  flex: 1;
  background-color: #f9fafb;
  padding: 2rem;
  overflow-y: auto;
}

/* Scroll sutil */
.main-content::-webkit-scrollbar {
  width: 6px;
}
.main-content::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: 6px;
}
</style>
