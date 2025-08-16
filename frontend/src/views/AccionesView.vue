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

          <Dropdown v-model="tipoSeleccionado" :options="opcionesTipo" placeholder="Tipo" class="filtro-item"
            showClear />

          <Calendar v-model="rangoFechas" selectionMode="range" dateFormat="dd/mm/yy" placeholder="Rango de fechas"
            class="filtro-item" :manualInput="false" :showIcon="true" />

          <Button label="Limpiar" icon="pi pi-filter-slash" class="filtro-item" severity="secondary" outlined @click="
            () => {
              busqueda = '';
              tipoSeleccionado = null;
              rangoFechas = null;
            }
          " />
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

      <DataTable v-else :value="accionesFiltradas" paginator :rows="8" stripedRows rowHover responsiveLayout="scroll"
        class="p-datatable-sm acciones-table" :pt="{
          table: { style: 'border-collapse:separate;border-spacing:0 10px' },
          thead: { style: 'position:sticky;top:0;z-index:1;background:var(--card-bg)' }
        }">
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
            <Button v-if="data.imagenes?.length" :label="`Ver (${data.imagenes.length})`" icon="pi pi-images"
              severity="info" size="small" @click="verImagenes(data)"
              class="shadow-2 hover:shadow-4 transition-all duration-200" />
            <span v-else class="text-secondary">—</span>
          </template>
        </Column>

        <template #empty>
          <div class="empty-state">
            <i class="pi pi-inbox"></i>
            <p>Sin resultados con los filtros actuales.</p>
            <Button label="Quitar filtros" icon="pi pi-filter-slash" severity="secondary" outlined @click="
              () => {
                busqueda = '';
                tipoSeleccionado = null;
                rangoFechas = null;
              }
            " />
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Modal de evidencias (grid de miniaturas) -->
    <Dialog v-model:visible="mostrarModal"
      :header="detallesAccion ? `Evidencias — ${detallesAccion.tecnico} (${detallesAccion.tipo})` : 'Evidencias'" modal
      class="evidencia-dialog" :style="{ width: '60vw', maxWidth: '1100px' }"
      :pt="{ header: { class: 'dialog-header' } }" maximizable>
      <div v-if="imagenesActuales.length" class="imagenes-grid">
        <div v-for="(img, i) in imagenesActuales" :key="i" class="thumb-wrap">
          <img :src="img" class="evidencia-img" alt="Evidencia" @click="abrirViewer(detallesAccion?._id as string, img)"
            title="Ver y comentar" style="cursor: pointer" />
          <span v-if="commentCounts[img]" class="badge">💬 {{ commentCounts[img] }}</span>
        </div>
      </div>
      <div v-else class="text-secondary text-center">No hay imágenes</div>
    </Dialog>

    <!-- 🧩 Visor de una sola imagen + comentarios -->
    <EvidenceViewer v-model="viewerAbierto" :actionId="viewerActionId" :imageUrl="viewerImageUrl"
      @comment-added="(img) => { commentCounts[img] = (commentCounts[img] || 0) + 1 }" />
  </div>
</template>

<style scoped>
@import 'animate.css';

/* =========================================================
   TOKENS (fáciles de ajustar a tu branding)
   ========================================================= */
:root {
  --primary: #2563eb;
  --primary-600: #1d4ed8;
  --teal: #14b8a6;
  --violet: #8b5cf6;

  --card-bg: var(--card-bg, #fff);
  --text-strong: var(--text-color, #0f172a);
  --text-soft: color-mix(in oklab, var(--text-color, #0f172a) 65%, transparent);

  --border: rgba(148,163,184,.26);
  --ring: 0 0 0 3px rgba(37,99,235,.28);

  --shadow-1: 0 10px 24px rgba(2,6,23,.08);
  --shadow-2: 0 18px 40px rgba(2,6,23,.12);
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}

/* =========================================================
   CONTENEDOR / CARD
   ========================================================= */
.acciones-container {
  padding: 2rem;
  min-height: 100vh;
  background:
    radial-gradient(900px 380px at 10% -10%, rgba(37,99,235,.06), transparent 60%),
    radial-gradient(900px 380px at 110% 0%, rgba(16,185,129,.06), transparent 60%),
    var(--content-bg, var(--bg));
  color: var(--text-strong);
  transition: background-color .3s ease, color .3s ease;
}

.glass-card {
  background: color-mix(in oklab, var(--card-bg) 98%, transparent);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 1.25rem;
  box-shadow: var(--shadow-1);
  backdrop-filter: blur(6px);
  animation: cardDrop .5s cubic-bezier(.2,.8,.2,1) both;
}
@keyframes cardDrop { from { transform: translateY(12px); opacity: 0 } to { transform: none; opacity: 1 } }

/* =========================================================
   HEADER + SUBTÍTULO
   ========================================================= */
.acciones-header {
  display: grid; grid-template-columns: 1fr auto; gap: 1rem; align-items: end; margin-bottom: 1rem;
}
.acciones-title {
  font-size: 1.8rem; font-weight: 900; margin: 0;
  color: var(--primary); letter-spacing: .2px; text-shadow: 0 1px 0 rgba(37,99,235,.05);
  display: flex; align-items: center; gap: .6rem;
}
.acciones-subtitle { margin-top: .3rem; color: var(--text-soft); font-weight: 600; letter-spacing: .2px; }

/* =========================================================
   FILTROS (píldoras con foco visible)
   ========================================================= */
.filtros { display: flex; flex-wrap: wrap; gap: .6rem; justify-content: flex-end; }
.filtro-item :deep(.p-inputtext),
.filtro-item :deep(.p-dropdown),
.filtro-item :deep(.p-calendar) { min-width: 220px; }
.filtro-item :deep(.p-inputtext),
.filtro-item :deep(.p-dropdown .p-dropdown-label),
.filtro-item :deep(.p-calendar .p-inputtext) {
  border-radius: 999px; background: color-mix(in oklab, var(--card-bg) 98%, transparent);
  border-color: var(--border);
}
.filtro-item :deep(.p-inputtext:focus),
.filtro-item :deep(.p-focus .p-dropdown-label),
.filtro-item :deep(.p-calendar .p-inputtext:focus) {
  box-shadow: var(--ring);
  border-color: color-mix(in oklab, var(--border) 45%, var(--primary) 55%);
}
.filtro-item :deep(.p-button) { border-radius: 999px; font-weight: 700; }

/* =========================================================
   SKELETON (coherente con el resto)
   ========================================================= */
.skeleton-wrap { padding: .25rem; }

/* =========================================================
   TABLA — MAJESTUOSA
   ========================================================= */
.acciones-table :deep(.p-datatable-thead > tr > th) {
  background: var(--card-bg); color: var(--text-strong);
  font-weight: 900; border: none; padding: .9rem .9rem; letter-spacing: .2px;
  position: relative; overflow: hidden;
}
.acciones-table :deep(.p-datatable-thead > tr > th)::after {
  content: ""; position: absolute; inset: 0 0 auto 0; height: 2px;
  background: linear-gradient(90deg, rgba(37,99,235,.3), rgba(139,92,246,.25), rgba(16,185,129,.25));
  opacity: .6;
}

.acciones-table :deep(.p-datatable-tbody > tr) {
  background: color-mix(in oklab, var(--card-bg) 96%, transparent);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 1px 0 rgba(2,6,23,.04);
  transition: transform .18s ease, box-shadow .18s ease, background .25s ease, border-color .2s ease;
  animation: rowIn .42s ease both;
}
@keyframes rowIn { from { transform: translateY(6px); opacity: 0 } to { transform: none; opacity: 1 } }
/* Stagger simple para primeras filas */
.acciones-table :deep(tbody > tr:nth-child(1)) { animation-delay: .02s }
.acciones-table :deep(tbody > tr:nth-child(2)) { animation-delay: .04s }
.acciones-table :deep(tbody > tr:nth-child(3)) { animation-delay: .06s }
.acciones-table :deep(tbody > tr:nth-child(4)) { animation-delay: .08s }
.acciones-table :deep(tbody > tr:nth-child(5)) { animation-delay: .10s }
.acciones-table :deep(tbody > tr:nth-child(6)) { animation-delay: .12s }
.acciones-table :deep(tbody > tr:nth-child(7)) { animation-delay: .14s }
.acciones-table :deep(tbody > tr:nth-child(8)) { animation-delay: .16s }

.acciones-table :deep(.p-datatable-tbody > tr:hover) {
  transform: translateY(-1px);
  box-shadow: 0 12px 26px rgba(2,6,23,.10);
  border-color: color-mix(in oklab, var(--border) 55%, var(--primary) 45%);
}
.acciones-table :deep(td) { border: none; padding: .95rem 1rem; }

/* Celdas */
.cell-tecnico { display: grid; grid-template-columns: 42px 1fr; align-items: center; gap: .65rem; }
.avatar {
  width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center;
  background: #e0f2fe; color: #1e3a8a; font-weight: 900;
  box-shadow: inset 0 0 0 1px rgba(37,99,235,.25);
  animation: pop .28s ease both;
}
@keyframes pop { from { transform: scale(.92); opacity: 0 } to { transform: none; opacity: 1 } }
.tname { display: block; }
.tmeta { color: var(--text-soft); }

.cell-tipo { display: flex; align-items: center; gap: .5rem; }
.desc-text { opacity: .96; }
.fecha { font-weight: 800; letter-spacing: .2px; }

/* Tag “info” más suave */
:deep(.p-tag) { border-radius: 10px; font-weight: 700; }
:deep(.p-tag.p-tag-info) {
  background: rgba(37,99,235,.09);
  color: #0b4ae2;
  border: 1px solid rgba(37,99,235,.22);
}

/* Paginador elegante */
.acciones-table :deep(.p-paginator) { border-top: 1px solid var(--border); margin-top: .5rem; padding-top: .35rem; }
.acciones-table :deep(.p-paginator .p-paginator-page) { border-radius: 10px; transition: transform .12s ease; }
.acciones-table :deep(.p-paginator .p-paginator-page.p-highlight) {
  background: rgba(37,99,235,.12); color: #0b4ae2; font-weight: 800;
}
.acciones-table :deep(.p-paginator .p-paginator-page:hover) { transform: translateY(-1px); }

/* =========================================================
   ESTADO VACÍO
   ========================================================= */
.empty-state { text-align: center; padding: 2rem 1rem; color: var(--text-soft); }
.empty-state i { font-size: 2rem; display: block; margin-bottom: .5rem; color: var(--primary); }

/* =========================================================
   MODAL DE EVIDENCIAS + MINIATURAS (sin censura)
   ========================================================= */
.evidencia-dialog {
  border-radius: 16px; background: var(--card-bg);
  border: 1px solid var(--border);
  box-shadow: 0 28px 72px rgba(2,6,23,.18);
  position: relative;
  animation: zoomIn .24s ease both;
}
@keyframes zoomIn { from { transform: scale(.98); opacity: 0 } to { transform: none; opacity: 1 } }

.dialog-header { font-weight: 900; letter-spacing: .2px; }

.imagenes-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 1.1rem;
}
.thumb-wrap {
  position: relative; overflow: hidden; border-radius: 14px; background: #0b1220;
  box-shadow: 0 6px 16px rgba(2,6,23,.12);
  transition: box-shadow .2s ease;
}
.thumb-wrap::after {
  /* Vignette inferior (decorativa) sin bloquear clics */
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(2,6,23,0) 55%, rgba(2,6,23,.32));
  opacity: 0; pointer-events: none; transition: opacity .2s ease;
}
.thumb-wrap:hover::after { opacity: 1; }

.evidencia-img {
  width: 100%; aspect-ratio: 4/3; object-fit: cover; display: block; border-radius: 14px;
  transform: translateZ(0);
  transition: transform .22s ease, box-shadow .22s ease, filter .22s ease;
  cursor: zoom-in;
}
.thumb-wrap:hover .evidencia-img {
  transform: scale(1.045);
  filter: brightness(1.05) contrast(1.02);
  box-shadow: 0 14px 30px rgba(2,6,23,.22);
}
.badge {
  position: absolute; right: 10px; top: 10px;
  padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 800;
  background: #0ea5e9; color: #fff; box-shadow: 0 6px 14px rgba(14,165,233,.35);
  animation: fadeInBadge .28s ease-out, pulseBadge 1.9s ease-in-out infinite;
}
@keyframes fadeInBadge { from { opacity: 0; transform: scale(.85) } to { opacity: 1; transform: scale(1) } }
@keyframes pulseBadge { 0%,100% { transform: scale(1) } 50% { transform: scale(1.07) } }

/* Botón “Ver (N)” de evidencia con lift */
:deep(.p-button.p-button-info) {
  border-radius: 12px; font-weight: 800;
  box-shadow: 0 10px 22px rgba(37,99,235,.18);
  transition: transform .12s ease, box-shadow .2s ease;
}
:deep(.p-button.p-button-info:hover) {
  transform: translateY(-1px);
  box-shadow: 0 16px 30px rgba(37,99,235,.26);
}

/* =========================================================
   RESPONSIVE
   ========================================================= */
@media (max-width: 1024px) {
  .acciones-header { grid-template-columns: 1fr; }
  .filtros { justify-content: flex-start; }
}
@media (max-width: 640px) {
  .acciones-container { padding: 1rem; }
  .glass-card { padding: 1rem; }
}

/* =========================================================
   DARK MODE (si usas .dark-mode)
   ========================================================= */
:global(.dark-mode) .glass-card {
  background: color-mix(in oklab, #0b1220 95%, transparent);
  border-color: rgba(148,163,184,.18);
  box-shadow: 0 10px 28px rgba(0,0,0,.35);
}
:global(.dark-mode) .acciones-table :deep(.p-datatable-tbody > tr) {
  background: color-mix(in oklab, #0f172a 92%, transparent);
  border-color: rgba(148,163,184,.18);
}
:global(.dark-mode) .empty-state i { color: #60a5fa; }
:global(.dark-mode) .badge { box-shadow: 0 6px 14px rgba(14,165,233,.55); }

/* =========================================================
   A11Y – ENFOQUE VISIBLE
   ========================================================= */
:where(img.evidencia-img, button, a, [tabindex]):focus-visible {
  outline: none; box-shadow: var(--ring); border-radius: 12px;
}
</style>
