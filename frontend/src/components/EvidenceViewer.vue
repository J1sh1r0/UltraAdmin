<!-- frontend/src/components/EvidenceViewer.vue -->
<template>
  <Dialog
    v-model:visible="visibleLocal"
    header="Evidencia"
    modal
    class="evidence-viewer"
    :style="{ width: '75vw', maxWidth: '1250px' }"
    maximizable
  >
    <div class="viewer-grid animate__animated animate__fadeIn">
      <!-- Lado de la imagen -->
      <div class="image-side" @mousemove="onMouseMove">
        <div class="image-toolbar">
          <Button class="tb-btn" icon="pi pi-search-plus" @click="zoomIn" />
          <Button class="tb-btn" icon="pi pi-search-minus" @click="zoomOut" />
          <Button class="tb-btn" icon="pi pi-refresh" @click="rotateImage" />
          <Button class="tb-btn" icon="pi pi-download" @click="downloadImage" />
        </div>

        <img
          :src="imageUrl"
          alt="Evidencia"
          class="big-image"
          :style="{
            transform: `scale(${zoom}) rotate(${rotation}deg)`,
            '--ox': hoverX + '%',
            '--oy': hoverY + '%'
          }"
        />

        <!-- Glow sutil inferior -->
        <div class="image-glow"></div>
      </div>

      <!-- Lado de comentarios -->
      <div class="comments-side">
        <header class="comments-header">
          <div class="ch-left">
            <h3>Comentarios</h3>
            <small v-if="comments.length">{{ comments.length }} en total</small>
          </div>
          <div class="ch-right" v-if="loading">
            <span class="dot"></span><span class="dot"></span><span class="dot"></span>
          </div>
        </header>

        <!-- Lista / Skeleton -->
        <div class="comments-list" v-if="loading">
          <div class="skeleton-line"></div>
          <div class="skeleton-line w-80"></div>
          <div class="skeleton-line"></div>
        </div>

        <div class="comments-list" v-else>
          <div v-if="!comments.length" class="empty">
            <i class="pi pi-comments"></i>
            <p>Sin comentarios aún.</p>
          </div>

          <!-- Animación escalonada de comentarios -->
          <TransitionGroup name="stagger" tag="ul">
            <li
              v-for="(c, idx) in comments"
              :key="c._id"
              class="comment-item"
              :style="{ '--delay': (idx * 60) + 'ms' }"
            >
              <div class="avatar">{{ c.authorName?.charAt(0)?.toUpperCase() || 'U' }}</div>
              <div class="comment-bubble">
                <div class="meta">
                  <b class="author">{{ c.authorName }}</b>
                  <span class="date">{{ formatDate(c.createdAt) }}</span>
                </div>
                <p class="text">{{ c.comment }}</p>
              </div>
            </li>
          </TransitionGroup>
        </div>

        <!-- Nuevo comentario -->
        <div class="new-comment">
          <span class="p-input-icon-left w-full">
            <i class="pi pi-pencil" />
            <InputText
              v-model="newComment"
              placeholder="Escribe un comentario..."
              class="w-full"
              @keyup.enter="postComment"
            />
          </span>
          <Button
            label="Publicar"
            icon="pi pi-send"
            :disabled="!newComment.trim() || posting"
            :loading="posting"
            @click="postComment"
            class="publish-btn"
          />
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import axios from 'axios'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import 'animate.css'

type Comment = {
  _id: string
  actionId: string
  imageUrl: string
  authorName: string
  authorId?: string
  comment: string
  createdAt: string | Date
}

const props = defineProps<{ modelValue: boolean; actionId: string; imageUrl: string }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'comment-added', imageUrl: string): void
}>()

const visibleLocal = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v),
})

const comments = ref<Comment[]>([])
const loading = ref(false)
const posting = ref(false)
const newComment = ref('')

/* ===== Interacciones de imagen ===== */
const zoom = ref(1)
const rotation = ref(0)
const hoverX = ref(50) // 0–100
const hoverY = ref(50)

const zoomIn = () => (zoom.value = +(zoom.value + 0.1).toFixed(2))
const zoomOut = () => (zoom.value = Math.max(0.5, +(zoom.value - 0.1).toFixed(2)))
const rotateImage = () => (rotation.value = (rotation.value + 90) % 360)
const downloadImage = () => {
  const a = document.createElement('a')
  a.href = props.imageUrl
  a.download = 'evidencia.jpg'
  a.click()
}
const onMouseMove = (e: MouseEvent) => {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  hoverX.value = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))
  hoverY.value = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100))
}

/* ===== API comentarios ===== */
const loadComments = async () => {
  if (!props.actionId) return
  loading.value = true
  try {
    const url = `http://localhost:3000/api/evidence-comments/${props.actionId}`
    const { data } = await axios.get(url, { params: { imageUrl: props.imageUrl } })
    comments.value = data || []
  } catch (e) {
    console.error('Error cargando comentarios:', e)
  } finally {
    loading.value = false
  }
}

const postComment = async () => {
  const text = newComment.value.trim()
  if (!text || posting.value) return
  posting.value = true
  try {
    const admin = JSON.parse(localStorage.getItem('adminUser') || '{}')
    const payload = {
      actionId: props.actionId,
      imageUrl: props.imageUrl,
      authorName: admin?.nombre || 'Supervisor',
      authorId: admin?.id || undefined,
      comment: text,
    }
    const { data } = await axios.post('http://localhost:3000/api/evidence-comments', payload)
    comments.value.unshift(data)
    newComment.value = ''
    emit('comment-added', props.imageUrl)
  } catch (e) {
    console.error('Error publicando comentario:', e)
  } finally {
    posting.value = false
  }
}

const formatDate = (v: string | Date) =>
  new Date(v).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })

watch(() => props.modelValue, (open) => { if (open) loadComments() })
watch(() => props.imageUrl, () => { if (visibleLocal.value) loadComments() })
</script>

<style scoped>
/* ===== Dialog (PrimeVue) – glass + glow ===== */
:deep(.p-dialog.evidence-viewer) {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 28px 72px rgba(2,6,23,.38);
}
:deep(.p-dialog.evidence-viewer .p-dialog-header) {
  padding: .9rem 1rem;
  background: linear-gradient(90deg, rgba(59,130,246,.12), rgba(139,92,246,.10), rgba(16,185,129,.08));
  border-bottom: 1px solid rgba(148,163,184,.25);
  font-weight: 800;
  letter-spacing: .2px;
}
:deep(.p-dialog.evidence-viewer .p-dialog-content) {
  background: var(--card-bg, #fff);
  padding: 1rem;
}

/* ===== Layout ===== */
.viewer-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 1rem;
}

/* ===== Imagen con zoom + pan por hover ===== */
.image-side {
  position: relative;
  background:
    radial-gradient(800px 320px at 15% 0%, rgba(59,130,246,.12), transparent 60%),
    radial-gradient(900px 360px at 100% 20%, rgba(139,92,246,.10), transparent 60%),
    #0b1220;
  border: 1px solid rgba(148,163,184,.28);
  border-radius: 14px;
  display: grid;
  place-items: center;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.03);
}
.image-toolbar {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  gap: .4rem;
  z-index: 10;
  background: rgba(2,6,23,.55);
  padding: .28rem .36rem;
  border-radius: 10px;
  backdrop-filter: blur(8px);
  box-shadow: 0 8px 22px rgba(0,0,0,.3);
  border: 1px solid rgba(148,163,184,.25);
}
.tb-btn {
  --btn-bg: transparent;
  --btn-fg: #e5e7eb;
  background: var(--btn-bg);
  color: var(--btn-fg);
  border: none;
  width: 34px; height: 34px;
  border-radius: 10px;
  transition: transform .18s ease, background .2s ease;
}
.tb-btn:hover { transform: translateY(-1px); background: rgba(255,255,255,.08); }
.tb-btn:active { transform: translateY(0); }

.big-image {
  width: 100%;
  height: 70vh;
  object-fit: contain;
  transition: transform .25s ease, filter .2s ease;
  transform-origin: var(--ox, 50%) var(--oy, 50%);
  will-change: transform;
  cursor: zoom-in;
}
.big-image:hover { filter: drop-shadow(0 10px 28px rgba(0,0,0,.35)); }

/* Glow suave abajo de la imagen */
.image-glow {
  position: absolute;
  bottom: -40px; left: 10%; right: 10%;
  height: 80px;
  background: radial-gradient(60% 60% at 50% 0%, rgba(59,130,246,.28), transparent 70%);
  filter: blur(14px);
  pointer-events: none;
}

/* ===== Panel de comentarios ===== */
.comments-side {
  display: grid;
  grid-template-rows: auto 1fr auto;
  background: color-mix(in oklab, var(--card-bg, #fff) 94%, transparent);
  border: 1px solid rgba(148,163,184,.25);
  border-radius: 14px;
  padding: .9rem;
  gap: .7rem;
  box-shadow: 0 10px 24px rgba(2,6,23,.06);
  position: relative;
}
.comments-side::before {
  content: '';
  position: absolute; inset: 0; border-radius: 14px;
  padding: 1px;
  background: linear-gradient(135deg, rgba(59,130,246,.28), rgba(139,92,246,.22), rgba(16,185,129,.2));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none; opacity: .7;
}

.comments-header {
  display: flex; justify-content: space-between; align-items: center;
}
.comments-header h3 { margin: 0; font-weight: 900; letter-spacing: .2px; }
.comments-header small {
  color: color-mix(in oklab, var(--text-color, #0f172a) 65%, transparent);
  font-weight: 600;
}
.ch-right .dot {
  width: 6px; height: 6px; margin-left: 4px; display: inline-block;
  background: #3b82f6; border-radius: 50%;
  animation: bounceDot 1.2s infinite ease-in-out;
}
.ch-right .dot:nth-child(2) { animation-delay: .15s; }
.ch-right .dot:nth-child(3) { animation-delay: .3s; }
@keyframes bounceDot {
  0%, 80%, 100% { transform: scale(0.8); opacity: .6; }
  40% { transform: scale(1); opacity: 1; }
}

/* Lista y scrollbar */
.comments-list { overflow: auto; padding-right: .25rem; }
.comments-list::-webkit-scrollbar { width: 8px; }
.comments-list::-webkit-scrollbar-thumb { background: rgba(2,6,23,.16); border-radius: 8px; }

/* Burbujas con avatar */
.comment-item {
  display: flex; gap: .6rem; margin-bottom: .65rem;
}
.avatar {
  background: #3b82f6; color: white; font-weight: 800;
  width: 36px; height: 36px; border-radius: 50%;
  display: grid; place-items: center;
  box-shadow: 0 4px 12px rgba(59,130,246,.35);
}
.comment-bubble {
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  border: 1px solid rgba(148,163,184,.25);
  border-radius: 12px;
  padding: .6rem .75rem;
  flex: 1;
  box-shadow: 0 8px 18px rgba(2,6,23,.06);
}
.meta {
  display: flex; justify-content: space-between; align-items: baseline;
  font-size: .82rem; margin-bottom: .2rem; color: #475569;
}
.author { color: #0f172a; }
.text { margin: 0; line-height: 1.45; color: #0f172a; }

/* TransitionGroup (stagger) */
.stagger-enter-from { opacity: 0; transform: translateY(6px) scale(0.98); }
.stagger-enter-active {
  transition: transform .28s ease, opacity .28s ease;
  transition-delay: var(--delay, 0ms);
}
.stagger-enter-to { opacity: 1; transform: translateY(0) scale(1); }

/* Nuevo comentario */
.new-comment {
  display: grid; grid-template-columns: 1fr auto; gap: .6rem; align-items: center;
}
:deep(.p-inputtext) {
  border-radius: 12px; border: 1px solid rgba(148,163,184,.35);
  transition: box-shadow .2s ease, border-color .2s ease;
}
:deep(.p-inputtext:focus) {
  border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,.25);
}
.publish-btn {
  border-radius: 12px; font-weight: 700;
  box-shadow: 0 10px 22px rgba(37,99,235,.2);
}

/* Skeleton */
.skeleton-line {
  height: 16px; border-radius: 8px;
  background: linear-gradient(90deg, rgba(148,163,184,.25), rgba(148,163,184,.14), rgba(148,163,184,.25));
  background-size: 200% 100%;
  animation: shimmer 1.2s infinite; margin-bottom: .5rem;
}
.skeleton-line.w-80 { width: 80%; }
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Dark mode */
:global(.dark-mode) :deep(.p-dialog.evidence-viewer .p-dialog-content) { background: #0b1220; }
:global(.dark-mode) :deep(.p-dialog.evidence-viewer .p-dialog-header) {
  background: linear-gradient(90deg, rgba(37,99,235,.18), rgba(139,92,246,.14), rgba(16,185,129,.12));
  border-color: rgba(148,163,184,.22); color: #e5e7eb;
}
:global(.dark-mode) .comments-side { border-color: rgba(148,163,184,.22); }
:global(.dark-mode) .comment-bubble {
  background: linear-gradient(180deg, #0f172a, #111827);
  border-color: rgba(148,163,184,.22);
}
:global(.dark-mode) .text, :global(.dark-mode) .author { color: #e5e7eb; }

/* Responsive */
@media (max-width: 1024px) {
  .viewer-grid { grid-template-columns: 1fr; }
  .big-image { height: 58vh; }
}
@media (max-width: 640px) {
  :deep(.p-dialog.evidence-viewer) { width: 96vw !important; }
  .big-image { height: 48vh; }
}
</style>
