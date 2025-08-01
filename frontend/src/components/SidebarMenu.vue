<!-- src/components/SidebarMenu.vue -->
<template>
  <aside class="sidebar">
    <!-- Imagen del logo -->
    <img :src="logoUrl" alt="UltraLink" class="logo" />

    <!-- Navegación -->
    <nav>
      <ul class="menu-list">
        <li>
          <RouterLink to="/" class="menu-link">
            <i class="pi pi-home mr-2" /> Dashboard
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/acciones" class="menu-link">
            <i class="pi pi-list mr-2" /> Acciones
          </RouterLink>
        </li>
        <!-- Agrega más ítems aquí si lo necesitas -->
      </ul>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import logoUrl from '@/assets/Logo.jpg' // asegúrate de que la imagen esté en src/assets
</script>

<style scoped>
.sidebar {
  width: 250px;
  min-height: 100vh;
  background-color: #1e3a8a; /* bg-blue-900 */
  color: white;
  padding: 1rem;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.logo {
  width: 160px;
  margin: 0 auto 1.5rem auto;
  display: block;
  object-fit: contain;
}

.menu-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.menu-link {
  display: block;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  transition: background-color 0.2s;
  color: inherit;
  text-decoration: none;
}

.menu-link:hover {
  background-color: #1e40af; /* hover:bg-blue-800 */
}
</style>
