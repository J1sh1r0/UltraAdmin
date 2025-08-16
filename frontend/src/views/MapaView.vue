<!-- frontend/src/views/MapaView.vue -->
<template>
  <div class="mapa-container animate__animated animate__fadeIn">
    <h1 class="mapa-title">
      <i class="pi pi-map-marker"></i> Mapa de Ubicaciones Técnicas
    </h1>

    <Card class="glass-card">
      <template #content>
        <l-map
          style="height: 550px; width: 100%; border-radius: 1rem; overflow: hidden"
          :zoom="13"
          :center="[27.4763, -99.5164]"
        >
          <l-tile-layer url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png" />
          <l-marker
            v-for="(accion, i) in accionesConUbicacion"
            :key="i"
            :lat-lng="[accion.lat, accion.lng]"
          >
            <l-popup>
              <div class="popup-content">
                <strong>{{ accion.tecnico }}</strong><br />
                {{ accion.tipo }}<br />
                <span class="fecha">{{ new Date(accion.fecha).toLocaleString() }}</span>
              </div>
            </l-popup>
          </l-marker>
        </l-map>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import Card from 'primevue/card'
import { LMap, LTileLayer, LMarker, LPopup } from '@vue-leaflet/vue-leaflet'

// 🔧 Fix de íconos de Leaflet (Vite)
import L from 'leaflet'
import markerUrl from 'leaflet/dist/images/marker-icon.png'
import marker2xUrl from 'leaflet/dist/images/marker-icon-2x.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'

L.Icon.Default.mergeOptions({
  iconUrl: markerUrl,
  iconRetinaUrl: marker2xUrl,
  shadowUrl
})

type AccionConUbicacion = {
  tecnico: string
  tipo: string
  fecha: string | Date
  lat: number
  lng: number
}

// 📍 Centro: Nuevo Laredo, Tamaulipas
const NL_CENTER = { lat: 27.4763, lng: -99.5164 }

// Pequeña variación para simular puntos cercanos (~2 km máx.)
const jitter = (range = 0.02) => (Math.random() * 2 - 1) * range

const accionesConUbicacion = ref<AccionConUbicacion[]>([])

const obtenerAcciones = async () => {
  try {
    const res = await axios.get('http://localhost:3000/api/actions')
    accionesConUbicacion.value = res.data.map((accion: any) => ({
      tecnico: accion.tecnico,
      tipo: accion.tipo,
      fecha: accion.fecha,
      // 📍 Coordenadas simuladas alrededor de Nuevo Laredo
      lat: NL_CENTER.lat + jitter(0.02),
      lng: NL_CENTER.lng + jitter(0.02)
    }))
  } catch (error) {
    console.error('Error al obtener acciones para el mapa:', error)
  }
}

onMounted(() => {
  obtenerAcciones()
})
</script>

<style scoped>
@import 'animate.css';

/* ===== Contenedor principal con acentos suaves ===== */
.mapa-container {
  padding: 2rem;
  min-height: 100vh;
  background:
    radial-gradient(800px 300px at 15% 0%, rgba(59, 130, 246, 0.08), transparent 60%),
    radial-gradient(900px 360px at 100% 20%, rgba(14, 165, 233, 0.08), transparent 60%),
    linear-gradient(to right, #f1f5f9, #e0f2fe);
  color: #1e293b;
}

/* ===== Título con realce ===== */
.mapa-title {
  font-size: 1.85rem;
  font-weight: 800;
  margin-bottom: 1.2rem;
  color: #0ea5e9;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  letter-spacing: .2px;
  text-shadow: 0 2px 6px rgba(2, 6, 23, 0.06);
  position: relative;
}

.mapa-title::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -8px;
  width: 180px;
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(14, 165, 233, .35), rgba(59, 130, 246, .35));
  filter: blur(1px);
}

/* ===== Tarjeta estilo glass con borde glow sutil ===== */
.glass-card {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(148, 163, 184, .28);
  border-radius: 1.25rem;
  padding: 1rem;
  box-shadow: 0 10px 28px rgba(2, 6, 23, 0.08);
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
  transition: transform .25s ease, box-shadow .25s ease;
}

.glass-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 38px rgba(2, 6, 23, 0.10);
}

.glass-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(135deg, rgba(14, 165, 233, .35), rgba(59, 130, 246, .25), rgba(16, 185, 129, .2));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  opacity: .7;
}

/* ===== Leaflet (scoped): contenedor y controles ===== */
:deep(.leaflet-container) {
  border-radius: 1rem;
  box-shadow: 0 8px 26px rgba(2, 6, 23, 0.10);
  outline: 1px solid rgba(148, 163, 184, .25);
}

:deep(.leaflet-control-zoom),
:deep(.leaflet-control-layers) {
  border: none !important;
  box-shadow: 0 6px 18px rgba(2, 6, 23, 0.12) !important;
  border-radius: 12px !important;
  overflow: hidden;
}

:deep(.leaflet-control-zoom a),
:deep(.leaflet-control-layers a) {
  background: rgba(255, 255, 255, .95) !important;
  color: #0f172a !important;
  border: none !important;
}

:deep(.leaflet-control-zoom a:hover) {
  background: #e2e8f0 !important;
}

/* Atribución más discreta */
:deep(.leaflet-control-attribution) {
  background: rgba(255, 255, 255, .9);
  border-radius: 8px;
  padding: 2px 6px;
  font-size: 11px;
  color: #475569;
  box-shadow: 0 4px 12px rgba(2, 6, 23, .08);
}

/* ===== Popup personalizado ===== */
.popup-content {
  font-size: 0.92rem;
  color: #0f172a;
  line-height: 1.35;
}

.popup-content .fecha {
  color: #64748b;
  font-size: 0.82rem;
}

/* Envolver del popup y “tip” */
:deep(.leaflet-popup-content-wrapper) {
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, .28);
  box-shadow: 0 12px 28px rgba(2, 6, 23, .16);
  background: linear-gradient(180deg, #ffffff, #f8fafc);
}

:deep(.leaflet-popup-tip) {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, .28);
}

/* ===== Soporte opcional para dark-mode del layout ===== */
:global(.dark-mode) .mapa-container {
  color: #e5e7eb;
  background:
    radial-gradient(800px 300px at 15% 0%, rgba(59, 130, 246, 0.12), transparent 60%),
    radial-gradient(900px 360px at 100% 20%, rgba(14, 165, 233, 0.12), transparent 60%),
    linear-gradient(135deg, #0b1220, #0f172a);
}

:global(.dark-mode) .glass-card {
  background: rgba(17, 24, 39, 0.7);
  border-color: rgba(148, 163, 184, .22);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
}

:global(.dark-mode) :deep(.leaflet-container) {
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
  outline-color: rgba(148, 163, 184, .22);
}

:global(.dark-mode) :deep(.leaflet-control-zoom a),
:global(.dark-mode) :deep(.leaflet-control-layers a),
:global(.dark-mode) :deep(.leaflet-control-attribution) {
  background: rgba(30, 41, 59, .95) !important;
  color: #e5e7eb !important;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
}

:global(.dark-mode) :deep(.leaflet-popup-content-wrapper) {
  background: linear-gradient(180deg, #111827, #0f172a);
  color: #e5e7eb;
  border-color: rgba(148, 163, 184, .22);
}

:global(.dark-mode) :deep(.leaflet-popup-tip) {
  background: #0f172a;
  border-color: rgba(148, 163, 184, .22);
}
</style>
