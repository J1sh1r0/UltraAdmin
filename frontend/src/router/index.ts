// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'

// ✅ Importa componentes necesarios
import BaseLayout from '@/components/layouts/BaseLayout.vue'
import DashboardView from '@/views/DashboardView.vue'
import AccionesView from '@/views/AccionesView.vue' // nombre coherente

const routes = [
  {
    path: '/',
    component: BaseLayout,
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: DashboardView,
        meta: { requiresAuth: true, title: 'Dashboard' },
      },
      {
        path: 'acciones',
        name: 'Acciones',
        component: AccionesView,
        meta: { requiresAuth: true, title: 'Acciones' },
      },
      {
        path: 'mapa',
        name: 'Mapa',
        component: () => import('@/views/MapaView.vue'),
        meta: { requiresAuth: true, title: 'Mapa' },
      },
      {
        // ✅ hija del BaseLayout (sin slash inicial)
        path: 'calidad',
        name: 'Calidad',
        component: () => import('@/views/CalidadView.vue'),
        meta: { requiresAuth: true, title: 'Panel de calidad' },
      },
      // {
      //   path: 'test',
      //   name: 'Test',
      //   component: () => import('@/pages/TestView.vue')
      // },
    ],
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: 'Login' },
  },
  // (Opcional) 404
  // { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/NotFound.vue'), meta: { title: 'No encontrado' } },
]

const router = createRouter({
  // Usa BASE_URL si despliegas con subcarpeta
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // UX: vuelve al top en cada navegación
  scrollBehavior() {
    return { top: 0 }
  },
})

// ✅ Protección de rutas privadas (soporta anidadas)
router.beforeEach((to, _from, next) => {
  const isLogged = localStorage.getItem('adminLogged') === 'true'
  if (to.matched.some(r => r.meta.requiresAuth) && !isLogged) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

// 🏷️ Título por meta
router.afterEach((to) => {
  const base = 'UltraLink Panel'
  const title = (to.meta as { title?: string }).title
  document.title = title ? `${title} • ${base}` : base
})

export default router
