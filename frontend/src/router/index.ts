import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '@/views/Dashboard.vue'
import ControlPanel from '@/views/ControlPanel.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: Dashboard,
      meta: {
        title: '设备仪表板',
        icon: 'Odometer',
      },
    },
    {
      path: '/control/:id?',
      name: 'control',
      component: ControlPanel,
      meta: {
        title: '设备控制',
        icon: 'Operation',
      },
      props: true,
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  document.title = to.meta.title 
    ? `智能家居 - ${to.meta.title}` 
    : '智能家居系统'
  next()
})

export default router