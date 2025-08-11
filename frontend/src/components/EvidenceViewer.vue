<!-- frontend/src/components/EvidenceViewer.vue -->
<template>
  <Dialog
    v-model:visible="visibleLocal"
    :header="'Evidencia'"
    modal
    class="evidence-viewer"
    :style="{ width: '72vw', maxWidth: '1200px' }"
    maximizable
  >
    <div class="viewer-grid">
      <div class="image-side">
        <img :src="imageUrl" alt="Evidencia" class="big-image" />
      </div>

      <div class="comments-side">
        <header class="comments-header">
          <h3>Comentarios</h3>
          <small v-if="comments.length">{{ comments.length }} en total</small>
        </header>

        <div class="comments-list" v-if="loading">
          <p>Cargando comentarios...</p>
        </div>

        <div class="comments-list" v-else>
          <div v-if="!comments.length" class="empty">
            <i class="pi pi-comments"></i>
            <p>Sin comentarios aún.</p>
          </div>
          <ul v-else>
            <li v-for="c in comments" :key="c._id" class="comment-item">
              <div class="meta">
                <b>{{ c.authorName }}</b>
                <span class="date">{{ formatDate(c.createdAt) }}</span>
              </div>
              <p class="text">{{ c.comment }}</p>
            </li>
          </ul>
        </div>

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
          />
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
// Importaciones
import { ref, watch, computed } from 'vue'
import axios from 'axios'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'

// Tipos
type Comment = {
  _id: string
  actionId: string
  imageUrl: string
  authorName: string
  authorId?: string
  comment: string
  createdAt: string | Date
}

// Props
const props = defineProps<{
  modelValue: boolean
  actionId: string
  imageUrl: string
}>()

// Emits
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'comment-added', imageUrl: string): void
}>()

// Estado local
const visibleLocal = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v),
})

// Comentarios y estados
const comments = ref<Comment[]>([])
const loading = ref(false)
const posting = ref(false)
const newComment = ref('')

// Cargar comentarios al abrir el diálogo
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

// Publicar un nuevo comentario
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
    // Notifica al padre para actualizar contadores
    emit('comment-added', props.imageUrl)
  } catch (e) {
    console.error('Error publicando comentario:', e)
  } finally {
    posting.value = false
  }
}
// Formatear fecha
const formatDate = (v: string | Date) =>
  new Date(v).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })
// Observadores
watch(() => props.modelValue, (open) => { if (open) loadComments() })
watch(() => props.imageUrl, () => { if (visibleLocal.value) loadComments() })
</script>

<style scoped>
/*  Evidence Viewer Styles */
.viewer-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 1rem;
}
/* Responsive adjustments */
.image-side {
  background: #0b1220;
  border-radius: 12px;
  display: grid;
  place-items: center;
  overflow: hidden;
}
/* Large image */
.big-image {
  width: 100%;
  height: 70vh;
  object-fit: contain;
  background: #0b1220;
}
/* Comments side */
.comments-side {
  display: grid;
  grid-template-rows: auto 1fr auto;
  background: var(--card-bg, #fff);
  border: 1px solid rgba(148,163,184,.25);
  border-radius: 12px;
  padding: 0.75rem;
  gap: 0.6rem;
}
/* Comments header */
.comments-header { display: flex; align-items: baseline; justify-content: space-between; }
.comments-list { overflow: auto; padding-right: .25rem; }
.comment-item { padding: .5rem .25rem; border-bottom: 1px dashed rgba(148,163,184,.35); }
.comment-item:last-child { border-bottom: 0; }
.meta { display:flex; gap:.5rem; align-items: center; font-size: .85rem; color:#475569; }
.meta .date { opacity:.8; }
.text { margin: .25rem 0 0 0; }
.new-comment { display: grid; grid-template-columns: 1fr auto; gap: .5rem; }
</style>
