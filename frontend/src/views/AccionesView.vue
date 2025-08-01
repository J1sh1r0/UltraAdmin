<script setup lang="ts">
import { ref } from 'vue'

// Datos de ejemplo (más adelante conectarás con backend)
const acciones = ref([
  {
    tecnico: 'Adrián Pérez',
    descripcion: 'Instalación completada',
    fecha: '2025-07-31',
    evidencia: null
  },
  {
    tecnico: 'Luis Herrera',
    descripcion: 'Cambio de router',
    fecha: '2025-07-30',
    evidencia: null
  }
])
</script>

<template>
  <div class="p-card p-4">
    <h1 class="p-text-secondary p-text-bold p-text-2xl mb-4">Acciones registradas</h1>

    <DataTable
      :value="acciones"
      paginator
      :rows="5"
      stripedRows
      responsiveLayout="scroll"
      class="p-datatable-sm"
    >
      <Column field="tecnico" header="Técnico" />
      <Column field="descripcion" header="Descripción" />
      <Column field="fecha" header="Fecha" />
      <Column header="Evidencia">
        <template #body>
          <div
            class="p-2 border-1 surface-border border-round-sm text-sm text-secondary flex align-items-center justify-content-center"
            style="width: 100px; height: 60px"
          >
            Imagen
          </div>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<style scoped>
/* Scroll horizontal personalizado para tabla */
.p-datatable-wrapper::-webkit-scrollbar {
  height: 6px;
}
.p-datatable-wrapper::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 6px;
}
</style>
