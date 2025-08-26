import { createRouter, createWebHistory } from 'vue-router'
import EstadoView from '../views/EstadoView.vue'
import CidadeView from '../views/CidadeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/estados',
      name: 'estados',
      component: EstadoView,
    },
    {
      path: '/cidades',
      name: 'cidades',
      component: CidadeView,
    },
  ],
})

export default router
