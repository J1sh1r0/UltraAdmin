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
  <div class="p-card p-4 shadow-4 border-round-xl animate__animated animate__fadeInUp">
    <h1 class="text-2xl font-semibold mb-4 flex items-center gap-2 text-primary">
      <i class="pi pi-list"></i> Acciones registradas
    </h1>

    <DataTable
      :value="acciones"
      paginator
      :rows="5"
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
            v-if="data.imagenes && data.imagenes.length"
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

    <Dialog v-model:visible="mostrarModal" header="Evidencias" modal :style="{ width: '50vw' }">
      <div v-if="imagenesActuales.length" class="flex flex-wrap gap-3 justify-center">
        <img
          v-for="(img, i) in imagenesActuales"
          :key="i"
          :src="img"
          class="evidencia-img hover:shadow-4 transition-shadow duration-200"
          alt="Evidencia"
        />
      </div>
      <div v-else class="text-secondary text-center">No hay imágenes</div>
    </Dialog>
  </div>
</template>

<style scoped>
.evidencia-img {
  width: 160px;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}
.p-datatable-wrapper::-webkit-scrollbar {
  height: 6px;
}
.p-datatable-wrapper::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 6px;
}
</style>
 s
