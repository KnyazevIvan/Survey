import { createRouter, createWebHistory } from 'vue-router'
import Admin from './views/Admin.vue'
import Survey from './views/Survey.vue'
import Results from './views/Results.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'admin',
      component: Admin
    },
    {
      path: '/results',
      name: 'results',
      component: Results
    },
    {
      path: '/test/:token',
      name: 'survey',
      component: Survey
    }
  ]
})

export default router