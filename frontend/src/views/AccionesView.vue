<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import Dialog from 'primevue/dialog'

const acciones = ref([])
const mostrarModal = ref(false)
const imagenesActuales = ref<string[]>([])

const obtenerAcciones = async () => {
  try {
    const res = await axios.get('http://localhost:3000/api/actions')
    acciones.value = res.data
  } catch (error) {
    console.error('Error al obtener acciones:', error)
  }
}

const verImagenes = (imagenes: string[]) => {
  imagenesActuales.value = imagenes
  mostrarModal.value = true
}

onMounted(() => {
  obtenerAcciones()
})
</script>

<template>
  <div class="acciones-container animate__animated animate__fadeIn">
    <div class="glass-card">
      <h1 class="acciones-title">
        <i class="pi pi-list mr-2" /> Acciones registradas
      </h1>

      <DataTable
        :value="acciones"
        paginator
        :rows="6"
        stripedRows
        responsiveLayout="scroll"
        class="p-datatable-sm"
      >
        <Column field="tecnico" header="Técnico" />
        <Column field="tipo" header="Descripción" />
        <Column field="fecha" header="Fecha">
          <template #body="{ data }">
            {{ new Date(data.fecha).toLocaleDateString() }}
          </template>
        </Column>
        <Column header="Evidencia">
          <template #body="{ data }">
            <Button
              v-if="data.imagenes?.length"
              label="Ver"
              icon="pi pi-images"
              severity="info"
              size="small"
              @click="verImagenes(data.imagenes)"
              class="shadow-2 hover:shadow-4 transition-all duration-200"
            />
            <span v-else class="text-secondary">—</span>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Modal de evidencias -->
    <Dialog
      v-model:visible="mostrarModal"
      header="Evidencias"
      modal
      class="evidencia-dialog"
      :style="{ width: '50vw' }"
    >
      <div v-if="imagenesActuales.length" class="imagenes-grid">
        <img
          v-for="(img, i) in imagenesActuales"
          :key="i"
          :src="img"
          class="evidencia-img"
          alt="Evidencia"
        />
      </div>
      <div v-else class="text-secondary text-center">No hay imágenes</div>
    </Dialog>
  </div>
</template>

<style scoped>
@import 'animate.css';

.acciones-container {
  padding: 2rem;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  transition: background-color 0.3s ease, color 0.3s ease;
}

.acciones-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: var(--primary);
  display: flex;
  align-items: center;
}

.glass-card {
  background-color: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 1.25rem;
  padding: 1.5rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(6px);
  transition: all 0.3s ease;
}

/* Tabla scroll */
.p-datatable-wrapper::-webkit-scrollbar {
  height: 6px;
}
.p-datatable-wrapper::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: 6px;
}

/* Modal */
.evidencia-dialog {
  border-radius: 1rem;
  background-color: var(--card-bg);
}

.imagenes-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: center;
}

.evidencia-img {
  width: 160px;
  height: auto;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.evidencia-img:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15);
}
</style>
