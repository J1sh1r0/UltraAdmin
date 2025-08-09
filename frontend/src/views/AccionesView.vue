<!-- frontend/src/views/AccionesView.vue -->
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'

// 🧩 Visor de evidencia con comentarios
import EvidenceViewer from '@/components/EvidenceViewer.vue'

type Accion = {
  _id: string
  tecnico: string
  tipo: string
  fecha: string | Date
  imagenes?: string[]
  comentario?: string
  estado?: 'Completada' | 'Pendiente' | 'En proceso' | string
}

const acciones = ref<Accion[]>([])
const cargando = ref(true)
const mostrarModal = ref(false)
const imagenesActuales = ref<string[]>([])
const detallesAccion = ref<Accion | null>(null)

// 🧩 Estado para visor de una imagen
const viewerAbierto = ref(false)
const viewerActionId = ref<string>('')
const viewerImageUrl = ref<string>('')

// 🧮 Conteo de comentarios por imagen en la acción abierta
const commentCounts = ref<Record<string, number>>({})

const abrirViewer = (actionId: string, imageUrl: string) => {
  viewerActionId.value = actionId
  viewerImageUrl.value = imageUrl
  viewerAbierto.value = true
}

// Filtros
const busqueda = ref('')
const tipoSeleccionado = ref<string | null>(null)
const rangoFechas = ref<[Date | null, Date | null] | null>(null)
const opcionesTipo = ref<string[]>([])

const obtenerAcciones = async () => {
  cargando.value = true
  try {
    const res = await axios.get('http://localhost:3000/api/actions')
    acciones.value = res.data
    const tipos = Array.from(new Set((acciones.value || []).map(a => a.tipo).filter(Boolean)))
    opcionesTipo.value = tipos
  } catch (error) {
    console.error('Error al obtener acciones:', error)
  } finally {
    cargando.value = false
  }
}

const normalizar = (v: any) => String(v ?? '').toLowerCase().trim()
const dentroDeRango = (fechaStr: string | Date) => {
  if (!rangoFechas?.value || (!rangoFechas.value[0] && !rangoFechas.value[1])) return true
  const f = new Date(fechaStr).setHours(0, 0, 0, 0)
  const [ini, fin] = rangoFechas.value
  const iniT = ini ? new Date(ini).setHours(0, 0, 0, 0) : null
  const finT = fin ? new Date(fin).setHours(23, 59, 59, 999) : null
  if (iniT && f < iniT) return false
  if (finT && f > finT) return false
  return true
}

const accionesFiltradas = computed(() => {
  const q = normalizar(busqueda.value)
  return (acciones.value || []).filter(a => {
    const coincideTexto =
      !q ||
      normalizar(a.tecnico).includes(q) ||
      normalizar(a.tipo).includes(q) ||
      normalizar(a.comentario).includes(q)
    const coincideTipo = !tipoSeleccionado.value || a.tipo === tipoSeleccionado.value
    const coincideFecha = dentroDeRango(a.fecha)
    return coincideTexto && coincideTipo && coincideFecha
  })
})

const totalEvidencias = computed(() =>
  accionesFiltradas.value.reduce((acc, a) => acc + (a.imagenes?.length || 0), 0)
)

const verImagenes = async (accion: Accion) => {
  imagenesActuales.value = accion.imagenes || []
  detallesAccion.value = accion
  mostrarModal.value = true

  // Cargar conteos de comentarios para todas las imágenes de esta acción
  try {
    const { data } = await axios.get(`http://localhost:3000/api/evidence-comments/counts/${accion._id}`)
    commentCounts.value = data || {}
  } catch (e) {
    console.error('Error cargando conteos:', e)
    commentCounts.value = {}
  }
}

const formatDate = (value: string | Date) => {
  try {
    return new Date(value).toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return value as string
  }
}

const colorEstado = (estado?: string) => {
  const e = (estado || '').toLowerCase()
  if (e.includes('complet')) return 'success'
  if (e.includes('pend')) return 'warn'
  if (e.includes('proce')) return 'info'
  return 'secondary'
}

onMounted(() => {
  obtenerAcciones()
})
</script>

<template>
  <div class="acciones-container animate__animated animate__fadeIn">
    <div class="glass-card">
      <header class="acciones-header">
        <div>
          <h1 class="acciones-title">
            <i class="pi pi-list mr-2" /> Acciones registradas
          </h1>
          <p class="acciones-subtitle">
            {{ accionesFiltradas.length }} resultados • {{ totalEvidencias }} evidencias
          </p>
        </div>

        <!-- Filtros -->
        <div class="filtros">
          <span class="p-input-icon-left filtro-item">
            <i class="pi pi-search" />
            <InputText v-model="busqueda" placeholder="Buscar por técnico, tipo o comentario" />
          </span>

          <Dropdown
            v-model="tipoSeleccionado"
            :options="opcionesTipo"
            placeholder="Tipo"
            class="filtro-item"
            showClear
          />

          <Calendar
            v-model="rangoFechas"
            selectionMode="range"
            dateFormat="dd/mm/yy"
            placeholder="Rango de fechas"
            class="filtro-item"
            :manualInput="false"
            :showIcon="true"
          />

          <Button
            label="Limpiar"
            icon="pi pi-filter-slash"
            class="filtro-item"
            severity="secondary"
            outlined
            @click="
              () => {
                busqueda = '';
                tipoSeleccionado = null;
                rangoFechas = null;
              }
            "
          />
        </div>
      </header>

      <!-- Tabla -->
      <div v-if="cargando" class="skeleton-wrap">
        <Skeleton height="44px" class="mb-2 border-round-lg" />
        <Skeleton height="44px" class="mb-2 border-round-lg" />
        <Skeleton height="44px" class="mb-2 border-round-lg" />
        <Skeleton height="44px" class="mb-2 border-round-lg" />
        <Skeleton height="44px" class="mb-2 border-round-lg" />
      </div>

      <DataTable
        v-else
        :value="accionesFiltradas"
        paginator
        :rows="8"
        stripedRows
        rowHover
        responsiveLayout="scroll"
        class="p-datatable-sm acciones-table"
        :pt="{
          table: { style: 'border-collapse:separate;border-spacing:0 10px' },
          thead: { style: 'position:sticky;top:0;z-index:1;background:var(--card-bg)' }
        }"
      >
        <Column field="tecnico" header="Técnico" style="min-width: 180px">
          <template #body="{ data }">
            <div class="cell-tecnico">
              <div class="avatar">{{ (data.tecnico || '?').slice(0, 1) }}</div>
              <div class="tinfo">
                <b class="tname">{{ data.tecnico || 'Sin nombre' }}</b>
                <small class="tmeta">{{ data.comentario || '—' }}</small>
              </div>
            </div>
          </template>
        </Column>

        <Column field="tipo" header="Tipo/Descripción" style="min-width: 220px">
          <template #body="{ data }">
            <div class="cell-tipo">
              <Tag :value="data.tipo || '—'" severity="info" class="mr-2" />
              <span class="desc-text">{{ data.descripcion || data.tipo }}</span>
            </div>
          </template>
        </Column>

        <Column field="fecha" header="Fecha" style="min-width: 170px">
          <template #body="{ data }">
            <span class="fecha">{{ formatDate(data.fecha) }}</span>
          </template>
        </Column>

        <Column field="estado" header="Estado" style="min-width: 130px">
          <template #body="{ data }">
            <Tag :value="data.estado || '—'" :severity="colorEstado(data.estado)" rounded />
          </template>
        </Column>

        <Column header="Evidencia" style="min-width: 140px">
          <template #body="{ data }">
            <Button
              v-if="data.imagenes?.length"
              :label="`Ver (${data.imagenes.length})`"
              icon="pi pi-images"
              severity="info"
              size="small"
              @click="verImagenes(data)"
              class="shadow-2 hover:shadow-4 transition-all duration-200"
            />
            <span v-else class="text-secondary">—</span>
          </template>
        </Column>

        <template #empty>
          <div class="empty-state">
            <i class="pi pi-inbox"></i>
            <p>Sin resultados con los filtros actuales.</p>
            <Button
              label="Quitar filtros"
              icon="pi pi-filter-slash"
              severity="secondary"
              outlined
              @click="
                () => {
                  busqueda = '';
                  tipoSeleccionado = null;
                  rangoFechas = null;
                }
              "
            />
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Modal de evidencias (grid de miniaturas) -->
    <Dialog
      v-model:visible="mostrarModal"
      :header="detallesAccion ? `Evidencias — ${detallesAccion.tecnico} (${detallesAccion.tipo})` : 'Evidencias'"
      modal
      class="evidencia-dialog"
      :style="{ width: '60vw', maxWidth: '1100px' }"
      :pt="{ header: { class: 'dialog-header' } }"
      maximizable
    >
      <div v-if="imagenesActuales.length" class="imagenes-grid">
        <div v-for="(img, i) in imagenesActuales" :key="i" class="thumb-wrap">
          <img
            :src="img"
            class="evidencia-img"
            alt="Evidencia"
            @click="abrirViewer(detallesAccion?._id as string, img)"
            title="Ver y comentar"
            style="cursor: pointer"
          />
          <span v-if="commentCounts[img]" class="badge">💬 {{ commentCounts[img] }}</span>
        </div>
      </div>
      <div v-else class="text-secondary text-center">No hay imágenes</div>
    </Dialog>

    <!-- 🧩 Visor de una sola imagen + comentarios -->
    <EvidenceViewer
      v-model="viewerAbierto"
      :actionId="viewerActionId"
      :imageUrl="viewerImageUrl"
      @comment-added="(img) => { commentCounts[img] = (commentCounts[img] || 0) + 1 }"
    />
  </div>
</template>

<style scoped>
@import 'animate.css';

.acciones-container {
  padding: 2rem;
  min-height: 100vh;
  background:
    radial-gradient(800px 300px at 15% 0%, rgba(59, 130, 246, 0.06), transparent 60%),
    radial-gradient(900px 360px at 100% 20%, rgba(16, 185, 129, 0.06), transparent 60%),
    var(--content-bg, var(--bg));
  color: var(--text-color, var(--text));
  transition: background-color 0.3s ease, color 0.3s ease;
}

.glass-card {
  background-color: var(--card-bg, #fff);
  border: 1px solid var(--card-border, rgba(148, 163, 184, .25));
  border-radius: 1.25rem;
  padding: 1.25rem;
  box-shadow: 0 10px 24px rgba(2, 6, 23, 0.06);
  backdrop-filter: blur(6px);
  transition: all 0.3s ease;
}

/* Header + Filtros */
.acciones-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 1rem;
  align-items: end;
  margin-bottom: 1rem;
}

.acciones-title {
  font-size: 1.6rem;
  font-weight: 800;
  color: var(--primary, #2563eb);
  display: flex;
  align-items: center;
  gap: .5rem;
  margin: 0;
}

.acciones-subtitle {
  margin-top: .25rem;
  color: color-mix(in oklab, var(--text-color, #0f172a) 70%, transparent);
  font-weight: 600;
  letter-spacing: .2px;
}

.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: .5rem;
  justify-content: flex-end;
}

.filtro-item :deep(.p-inputtext),
.filtro-item :deep(.p-dropdown),
.filtro-item :deep(.p-calendar) {
  min-width: 220px;
}

.filtro-item :deep(.p-inputtext) {
  border-radius: 12px;
}

/* Skeleton */
.skeleton-wrap {
  padding: .25rem;
}

/* Tabla */
.acciones-table :deep(.p-datatable-thead > tr > th) {
  background: var(--card-bg, #fff);
  color: var(--text-color, #0f172a);
  font-weight: 800;
  border: none;
  padding: .9rem .9rem;
}

.acciones-table :deep(.p-datatable-tbody > tr) {
  background: color-mix(in oklab, var(--card-bg, #fff) 92%, transparent);
  box-shadow: 0 1px 0 rgba(2, 6, 23, .04);
  transition: transform .18s ease, box-shadow .18s ease, background .3s ease;
}

.acciones-table :deep(.p-datatable-tbody > tr:hover) {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(2, 6, 23, .06);
}

.acciones-table :deep(td) {
  border: none;
  padding: .85rem .9rem;
}

/* Celdas custom */
.cell-tecnico {
  display: grid;
  grid-template-columns: 40px 1fr;
  align-items: center;
  gap: .6rem;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: #e0f2fe;
  color: #1e3a8a;
  font-weight: 900;
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, .25);
}

.tname {
  display: block;
}

.tmeta {
  color: color-mix(in oklab, var(--text-color, #0f172a) 60%, transparent);
}

.cell-tipo {
  display: flex;
  align-items: center;
  gap: .5rem;
}

.desc-text {
  opacity: .9;
}

.fecha {
  font-weight: 700;
  letter-spacing: .2px;
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 2rem 1rem;
  color: color-mix(in oklab, var(--text-color, #0f172a) 70%, transparent);
}

.empty-state i {
  font-size: 2rem;
  display: block;
  margin-bottom: .5rem;
}

/* Modal */
.evidencia-dialog {
  border-radius: 1rem;
  background-color: var(--card-bg, #fff);
}

.dialog-header {
  font-weight: 800;
}

.imagenes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 1rem;
}

.evidencia-img {
  width: 100%;
  aspect-ratio: 4/3;
  object-fit: cover;
  border-radius: .75rem;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.1);
  transition: transform .18s ease, box-shadow .18s ease;
  cursor: zoom-in;
}

.evidencia-img:hover {
  transform: scale(1.02);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.14);
}

.thumb-wrap { position: relative; }
.badge {
  position: absolute; right: 8px; top: 8px;
  padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 700;
  background: #0ea5e9; color: #fff; box-shadow: 0 4px 10px rgba(2,6,23,.2);
}

/* Responsive */
@media (max-width: 1024px) {
  .acciones-header {
    grid-template-columns: 1fr;
  }

  .filtros {
    justify-content: flex-start;
  }
}

@media (max-width: 640px) {
  .acciones-container {
    padding: 1rem;
  }

  .glass-card {
    padding: 1rem;
  }
}
</style>
