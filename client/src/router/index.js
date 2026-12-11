import { createRouter, createWebHistory } from 'vue-router';
import CatalogView from '../views/CatalogView.vue';
import BookingsView from '../views/BookingsView.vue';
import CalendarView from '../views/CalendarView.vue';
import GalleryView from '../views/GalleryView.vue';
import ResourceDetailView from '../views/ResourceDetailView.vue';
import AuthPlaceholderView from '../views/AuthPlaceholderView.vue';
import { useAuthStore } from '../stores/auth';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { guestOnly: true, hideSidebar: true },
  },
  {
    path: '/help',
    name: 'help',
    component: AuthPlaceholderView,
    meta: {
      hideSidebar: true,
      public: true,
      title: 'Справка и регламент',
      description: 'Раздел справки пока представлен заглушкой. Обратитесь в ИТ-службу за регламентом доступа.',
    },
  },
  {
    path: '/forgot-password',
    name: 'forgot-password',
    component: AuthPlaceholderView,
    meta: {
      hideSidebar: true,
      public: true,
      title: 'Восстановление доступа',
      description: 'Восстановление пароля через корпоративную почту будет подключено вместе с сервером идентификации.',
    },
  },
  {
    path: '/',
    name: 'catalog',
    component: CatalogView,
  },
  {
    path: '/bookings',
    name: 'bookings',
    component: BookingsView,
  },
  {
    path: '/calendar',
    name: 'calendar',
    component: CalendarView,
  },
  {
    path: '/gallery',
    name: 'gallery',
    component: GalleryView,
  },
  {
    path: '/resources/:id',
    name: 'resource-detail',
    component: ResourceDetailView,
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  await auth.restoreSession();

  if (to.meta.public) return true;

  if (to.meta.guestOnly && auth.isAuthenticated) return { name: 'catalog' };

  if (!to.meta.guestOnly && !auth.isAuthenticated) {
    try {
      sessionStorage.setItem('spacehub_redirect', to.fullPath)
    } catch {
      // The redirect query still carries the destination.
    }
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  return true;
});

export default router;
