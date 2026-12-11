<template>
  <div v-if="route.meta.hideSidebar" class="app-auth-shell">
    <RouterView />
  </div>

  <div v-else class="app-shell">
    <AppSidebar />

    <main class="app-content">
      <AppHeader :unread-count="unreadCount" @logout="onLogout" />
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import AppHeader from './components/layout/AppHeader.vue';
import AppSidebar from './components/layout/AppSidebar.vue';
import { useAuthStore } from './stores/auth';

const unreadCount = ref(3);
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

function onSessionExpired() {
  const redirect = route.fullPath.startsWith('/login') ? '/' : route.fullPath;
  auth.sessionExpired();
  router.push({ name: 'login', query: { redirect } });
}

onMounted(() => window.addEventListener('spacehub:session-expired', onSessionExpired));
onBeforeUnmount(() => window.removeEventListener('spacehub:session-expired', onSessionExpired));

async function onLogout() {
  await auth.logout();
  await router.push({ name: 'login' });
}
</script>

<style>
.app-shell {
  display: flex;
  align-items: flex-start;
  min-height: 100vh;
}

.app-content {
  flex: 1;
  min-width: 0;
}
</style>
