// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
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
      },
      {
        path: 'acciones',
        name: 'Acciones',
        component: AccionView,
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
