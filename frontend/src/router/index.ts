// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'

// ✅ Importa componentes necesarios
import BaseLayout from '@/components/layouts/BaseLayout.vue'
import DashboardView from '@/views/DashboardView.vue'
import AccionView from '@/views/AccionesView.vue'

const routes = [
  {
    path: '/',
    component: BaseLayout,
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: DashboardView,
        meta: { requiresAuth: true },
      },
      {
        path: 'acciones',
        name: 'Acciones',
        component: AccionView,
        meta: { requiresAuth: true },
      },
      {
        path: 'mapa',
        name: 'Mapa',
        component: () => import('@/views/MapaView.vue'),
        meta: { requiresAuth: true },
      },
      // {
      //   path: '/test',
      //   name: 'Test',
      //   component: () => import('@/pages/TestView.vue')
      // },
    ],
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// ✅ Protección de rutas privadas
router.beforeEach((to, from, next) => {
  const isLogged = localStorage.getItem('adminLogged') === 'true'

  if (to.meta.requiresAuth && !isLogged) {
    next('/login')
  } else {
    next()
  }
})

export default router
