<!-- frontend/src/views/CalidadView.vue -->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

// PrimeVue
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import Slider from 'primevue/slider'
import Textarea from 'primevue/textarea'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'

// Visor con comentarios
import EvidenceViewer from '@/components/EvidenceViewer.vue'

// ===== Tipos =====
type EvidenceRating = { score: number; reason: string }
type Accion = {
  _id: string
  tecnico: string
  tipo: string
  fecha: string | Date
  imagenes?: string[]
  comentario?: string
  descripcion?: string
  estado?: 'Completada' | 'Pendiente' | 'En proceso' | string
}

// ===== Config =====
const API = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

// Toast seguro (no crashea si no registraste ToastService)
const __toast = (() => {
  try { return useToast() } catch { return undefined }
})()
const notify = (opts: any) => {
  try {
    if (__toast?.add) __toast.add(opts)
    else console.log('[toast]', opts)
  } catch (e) {
    console.warn('Toast no disponible:', e, opts)
  }
}

// ===== Estado base =====
const acciones = ref<Accion[]>([])
const cargando = ref(true)

// filtros
const busqueda = ref('')
const tipoSeleccionado = ref<string | null>(null)
const rangoFechas = ref<[Date | null, Date | null] | null>(null)
const opcionesTipo = ref<string[]>([])

// modal de evidencias
const mostrarModal = ref(false)
const imagenesActuales = ref<string[]>([])
const detallesAccion = ref<Accion | null>(null)

// visor individual + comentarios
const viewerAbierto = ref(false)
const viewerActionId = ref<string>('')
const viewerImageUrl = ref<string>('')

// conteos de comentarios
const commentCounts = ref<Record<string, number>>({})

// calificaciones por imagen (de la acción abierta)
const ratingsByImage = ref<Record<string, EvidenceRating>>({})
// métricas por acción (cache simple)
const qualityStats = ref<Record<string, { avg: number; rated: number; total: number }>>({})

// calificador UI
const calificadorAbierto = ref(false)
const imgSeleccionada = ref<string>('')
const nota = ref<number>(8)
const motivo = ref<string>('')

// ===== Helpers =====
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
      normalizar(a.comentario).includes(q) ||
      normalizar(a.descripcion).includes(q)

    const coincideTipo = !tipoSeleccionado.value || a.tipo === tipoSeleccionado.value
    const coincideFecha = dentroDeRango(a.fecha)
    return coincideTexto && coincideTipo && coincideFecha
  })
})

const totalEvidencias = computed(() =>
  accionesFiltradas.value.reduce((acc, a) => acc + (a.imagenes?.length || 0), 0)
)

const formatDate = (value: string | Date) => {
  try {
    return new Date(value).toLocaleString('es-MX', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  } catch {
    return value as string
  }
}

const colorEstado = (estado?: string) => {
  const e = (estado || '').toLowerCase()
  if (e.includes('complet')) return 'success'
  if (e.includes('pend')) return 'warning'
  if (e.includes('proce')) return 'info'
  return 'secondary'
}

const severidadPorPromedio = (avg: number) => {
  if (avg >= 9) return 'success'
  if (avg >= 7) return 'info'
  if (avg >= 5) return 'warning'
  return 'danger'
}

const calcularStats = (accion: Accion, ratings: Record<string, EvidenceRating>) => {
  const total = accion.imagenes?.length || 0
  const scores = (accion.imagenes || [])
    .map((url) => ratings[url]?.score)
    .filter((n): n is number => typeof n === 'number')
  const rated = scores.length
  const avg = rated ? Math.round((scores.reduce((a, b) => a + b, 0) / rated) * 10) / 10 : 0
  return { avg, rated, total }
}

// ===== API =====
const obtenerAcciones = async () => {
  cargando.value = true
  try {
    const { data } = await axios.get(`${API}/api/actions`, { withCredentials: true })
    const arr: Accion[] = Array.isArray(data) ? data : (data?.data ?? [])
    acciones.value = arr
    const tipos = Array.from(new Set(arr.map(a => a.tipo).filter(Boolean)))
    opcionesTipo.value = tipos
  } catch (error) {
    console.error('Error al obtener acciones:', error)
  } finally {
    cargando.value = false
  }
}

const verImagenes = async (accion: Accion) => {
  imagenesActuales.value = accion.imagenes || []
  detallesAccion.value = accion
  mostrarModal.value = true

  // comentarios
  try {
    const { data } = await axios.get(`${API}/api/evidence-comments/counts/${accion._id}`, { withCredentials: true })
    commentCounts.value = data || {}
  } catch (e) {
    console.error('Error cargando conteos:', e)
    commentCounts.value = {}
  }

  // calificaciones
  try {
    const { data } = await axios.get(`${API}/api/evidence-ratings/by-action/${accion._id}`, { withCredentials: true })
    ratingsByImage.value = data || {}
  } catch (e) {
    console.error('Error cargando calificaciones:', e)
    ratingsByImage.value = {}
  }

  qualityStats.value[accion._id] = calcularStats(accion, ratingsByImage.value)
}

const abrirViewer = (actionId: string, imageUrl: string) => {
  viewerActionId.value = actionId
  viewerImageUrl.value = imageUrl
  viewerAbierto.value = true
}

const abrirCalificador = (imgUrl: string) => {
  imgSeleccionada.value = imgUrl
  const r = ratingsByImage.value[imgUrl]
  nota.value = r?.score ?? 8
  motivo.value = r?.reason ?? ''
  calificadorAbierto.value = true
}

const guardarCalificacion = async () => {
  if (!detallesAccion.value || !imgSeleccionada.value) return
  const payload = {
    actionId: detallesAccion.value._id,
    imageUrl: imgSeleccionada.value,
    score: Number(nota.value),
    reason: (motivo.value || '').trim()
  }
  try {
    await axios.post(`${API}/api/evidence-ratings`, payload, { withCredentials: true })
    ratingsByImage.value[imgSeleccionada.value] = { score: payload.score, reason: payload.reason }
    qualityStats.value[detallesAccion.value._id] = calcularStats(detallesAccion.value, ratingsByImage.value)
    notify({ severity: 'success', summary: 'Calificación guardada', detail: 'Se registró la evaluación', life: 2500 })
    calificadorAbierto.value = false
  } catch (e: any) {
    console.error(e)
    notify({ severity: 'error', summary: 'Error', detail: e?.response?.data?.message || 'No se pudo guardar', life: 3000 })
  }
}

onMounted(() => {
  obtenerAcciones()
})
</script>

<template>
  <div class="acciones-container animate__animated animate__fadeIn">
    <Toast />
    <div class="glass-card">
      <header class="acciones-header">
        <div>
          <h1 class="acciones-title">
            <i class="pi pi-star mr-2" /> Panel de calidad
          </h1>
          <p class="acciones-subtitle">
            {{ accionesFiltradas.length }} acciones • {{ totalEvidencias }} evidencias
          </p>
        </div>

        <!-- Filtros -->
        <div class="filtros">
          <span class="p-input-icon-left filtro-item">
            <i class="pi pi-search" />
            <InputText v-model="busqueda" placeholder="Buscar por técnico, tipo o comentario" />
          </span>
          <Dropdown v-model="tipoSeleccionado" :options="opcionesTipo" placeholder="Tipo" class="filtro-item" showClear />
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
            @click="() => { busqueda=''; tipoSeleccionado=null; rangoFechas=null }"
          />
        </div>
      </header>

      <!-- Tabla -->
      <div v-if="cargando" class="skeleton-wrap">
        <Skeleton height="44px" class="mb-2 border-round-lg" v-for="i in 6" :key="i"/>
      </div>

      <DataTable
        v-else
        :value="accionesFiltradas"
        paginator
        :rows="10"
        stripedRows
        rowHover
        scrollable
        scrollHeight="70vh"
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

        <!-- ⭐ Columna de calidad -->
        <Column header="Calidad" style="min-width: 190px">
          <template #body="{ data }">
            <template v-if="qualityStats[data._id]">
              <div class="flex items-center gap-2">
                <Tag
                  :value="`${qualityStats[data._id].avg || 0}/10`"
                  :severity="severidadPorPromedio(qualityStats[data._id].avg)"
                  rounded
                />
                <small class="tmeta">
                  {{ qualityStats[data._id].rated }}/{{ qualityStats[data._id].total }} eval.
                </small>
              </div>
            </template>
            <template v-else>
              <span class="text-secondary">—</span>
            </template>
          </template>
        </Column>

        <Column header="Evidencias" style="min-width: 150px">
          <template #body="{ data }">
            <Button
              v-if="data.imagenes?.length"
              :label="`Ver (${data.imagenes.length})`"
              :aria-label="`Ver ${data.imagenes.length} evidencias de ${data.tecnico} (${data.tipo})`"
              icon="pi pi-images"
              severity="info"
              size="small"
              @click="verImagenes(data)"
              class="shadow-2 hover:shadow-4 transition-all duration-200"
            />
            <span v-else class="text-secondary">—</span>
          </template>
        </Column>

        <Column field="estado" header="Estado" style="min-width: 130px">
          <template #body="{ data }">
            <Tag :value="data.estado || '—'" :severity="colorEstado(data.estado)" rounded />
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
              @click="() => { busqueda=''; tipoSeleccionado=null; rangoFechas=null }"
            />
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Modal de evidencias (grid) -->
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
        <div v-for="img in imagenesActuales" :key="img" class="thumb-wrap">
          <img
            :src="img"
            class="evidencia-img"
            :alt="`Evidencia de ${detallesAccion?.tecnico || 'técnico'}`"
            loading="lazy"
            decoding="async"
            @click="abrirViewer(detallesAccion?._id as string, img)"
            title="Ver y comentar"
            style="cursor: zoom-in"
          />
          <!-- 💬 comentarios -->
          <span v-if="commentCounts[img]" class="badge">💬 {{ commentCounts[img] }}</span>
          <!-- ⭐ nota -->
          <span
            v-if="ratingsByImage[img]?.score"
            class="badge"
            style="right:auto; left:10px; background:#f59e0b"
            title="Calificación de calidad"
          >
            ⭐ {{ ratingsByImage[img].score }}/10
          </span>

          <!-- Botón calificar -->
          <button class="calificar-btn" type="button" @click.stop="abrirCalificador(img)" aria-label="Calificar evidencia">
            Calificar
          </button>
        </div>
      </div>
      <div v-else class="text-secondary text-center">No hay imágenes</div>
    </Dialog>

    <!-- Visor individual + comentarios -->
    <EvidenceViewer
      v-model="viewerAbierto"
      :actionId="viewerActionId"
      :imageUrl="viewerImageUrl"
      @comment-added="(img) => { commentCounts[img] = (commentCounts[img] || 0) + 1 }"
    />

    <!-- ⭐ Calificador -->
    <Dialog v-model:visible="calificadorAbierto" modal header="Calificar evidencia" :style="{ width: '40rem', maxWidth: '95vw' }">
      <div class="p-fluid" v-if="imgSeleccionada">
        <div class="mb-3">
          <small class="tmeta">Imagen</small>
          <div class="flex items-center gap-2">
            <img :src="imgSeleccionada" alt="preview" style="width:72px;height:54px;object-fit:cover;border-radius:8px" />
            <span class="text-secondary" style="word-break: break-all">{{ imgSeleccionada }}</span>
          </div>
        </div>

        <div class="mb-3">
          <label class="font-bold mb-1 block">Puntuación: {{ nota }}/10</label>
          <Slider v-model="nota" :min="1" :max="10" :step="1" />
        </div>

        <div class="mb-3">
          <label class="font-bold mb-1 block">Motivo / Observaciones</label>
          <Textarea v-model="motivo" rows="5" autoResize placeholder="Ej. Antena desalineada, cableado flojo, mala fijación..." />
        </div>

        <div class="flex justify-end gap-2">
          <Button label="Cancelar" severity="secondary" outlined @click="calificadorAbierto = false" />
          <Button label="Guardar" icon="pi pi-check" severity="success" @click="guardarCalificacion" />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
@import 'animate.css';

/* variables globales aunque el estilo esté scoped */
:global(:root) {
  --primary: #2563eb;
  --card-bg: var(--card-bg, #fff);
  --text-strong: var(--text-color, #0f172a);
  --text-soft: color-mix(in oklab, var(--text-color, #0f172a) 65%, transparent);
  --border: rgba(148,163,184,.26);
  --ring: 0 0 0 3px rgba(37,99,235,.28);
  --shadow-1: 0 10px 24px rgba(2,6,23,.08);
}

.acciones-container { padding: 2rem; min-height: 100vh; background: radial-gradient(900px 380px at 10% -10%, rgba(37,99,235,.06), transparent 60%), var(--content-bg, var(--bg)); color: var(--text-strong); }
.glass-card { background: color-mix(in oklab, var(--card-bg) 98%, transparent); border: 1px solid var(--border); border-radius: 18px; padding: 1.25rem; box-shadow: var(--shadow-1); backdrop-filter: blur(6px); }
.acciones-header { display: grid; grid-template-columns: 1fr auto; gap: 1rem; align-items: end; margin-bottom: 1rem; }
.acciones-title { font-size: 1.8rem; font-weight: 900; margin: 0; color: var(--primary); display: flex; align-items: center; gap: .6rem; }
.acciones-subtitle { margin-top: .3rem; color: var(--text-soft); font-weight: 600; }
.filtros { display: flex; flex-wrap: wrap; gap: .6rem; justify-content: flex-end; }
.filtro-item :deep(.p-inputtext), .filtro-item :deep(.p-dropdown), .filtro-item :deep(.p-calendar) { min-width: 220px; }
.filtro-item :deep(.p-inputtext), .filtro-item :deep(.p-dropdown .p-dropdown-label), .filtro-item :deep(.p-calendar .p-inputtext) { border-radius: 999px; background: color-mix(in oklab, var(--card-bg) 98%, transparent); border-color: var(--border); }
.filtro-item :deep(.p-inputtext:focus), .filtro-item :deep(.p-focus .p-dropdown-label), .filtro-item :deep(.p-calendar .p-inputtext:focus) { box-shadow: var(--ring); }
.skeleton-wrap { padding: .25rem; }

.acciones-table :deep(.p-datatable-thead > tr > th) {
  background: var(--card-bg); color: var(--text-strong); font-weight: 900; border: none; padding: .9rem .9rem;
}
.acciones-table :deep(.p-datatable-tbody > tr) {
  background: color-mix(in oklab, var(--card-bg) 96%, transparent); border: 1px solid var(--border); border-radius: 14px;
  transition: transform .18s ease, box-shadow .18s ease;
}
.acciones-table :deep(.p-datatable-tbody > tr:hover) { transform: translateY(-1px); box-shadow: 0 12px 26px rgba(2,6,23,.10); }
.acciones-table :deep(td) { border: none; padding: .95rem 1rem; }

.cell-tecnico { display: grid; grid-template-columns: 42px 1fr; align-items: center; gap: .65rem; }
.avatar { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; background: #e0f2fe; color: #1e3a8a; font-weight: 900; }
.tmeta { color: var(--text-soft); }
.desc-text { opacity: .96; }
.fecha { font-weight: 800; }

.empty-state { text-align: center; padding: 2rem 1rem; color: var(--text-soft); }
.empty-state i { font-size: 2rem; display: block; margin-bottom: .5rem; color: var(--primary); }

.evidencia-dialog { border-radius: 16px; background: var(--card-bg); border: 1px solid var(--border); position: relative; }
.imagenes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 1.1rem; }
.thumb-wrap { position: relative; overflow: hidden; border-radius: 14px; background: #0b1220; }
.evidencia-img { width: 100%; aspect-ratio: 4/3; object-fit: cover; display: block; border-radius: 14px; transition: transform .22s ease; }
.thumb-wrap:hover .evidencia-img { transform: scale(1.045); }
.badge { position: absolute; right: 10px; top: 10px; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 800; background: #0ea5e9; color: #fff; }

.calificar-btn {
  position: absolute; inset: auto 10px 10px auto;
  background: rgba(15, 23, 42, .7); color: #fff; border: 1px solid rgba(255,255,255,.2);
  padding: .35rem .7rem; border-radius: 999px; font-weight: 800;
  opacity: 0; transform: translateY(4px); transition: .18s ease; cursor: pointer;
  backdrop-filter: blur(4px);
}
.thumb-wrap:hover .calificar-btn { opacity: 1; transform: none; }

@media (max-width: 1024px) { .acciones-header { grid-template-columns: 1fr; } .filtros { justify-content: flex-start; } }
@media (max-width: 640px) { .acciones-container { padding: 1rem; } .glass-card { padding: 1rem; } }
</style>
