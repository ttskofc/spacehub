<template>
  <main class="login-page">
    <AuthShowcase
      class="login-page__showcase"
      :featured-room="featuredRoom"
      :metrics="metrics"
      version="v2.4 Enterprise"
    />

    <section class="login-page__workspace">
      <header class="login-topbar">
        <span class="login-topbar__domain">
          <span class="login-topbar__dot" aria-hidden="true" />
          spacehub.corp
        </span>
        <span class="login-topbar__divider" aria-hidden="true" />
        <router-link to="/help" class="login-topbar__link">
          Справка и регламент
        </router-link>
      </header>

      <div class="login-page__center">
        <AuthFormCard
          v-model:tab="activeTab"
          :loading="auth.loading"
          :server-error="auth.error"
          :success-message="successMessage"
          :last-email="auth.lastEmail"
          :recent-accounts="auth.recentAccounts"
          @submit="onSubmit"
          @sso="auth.loginWithSso"
          @update:tab="onTabChange"
          @select-account="auth.selectAccount"
        />

        <p class="login-support">
          Возникли сложности со входом? Свяжитесь со службой поддержки:
          <a href="mailto:it-support@spacehub.corp" class="login-support__link">
            it-support@spacehub.corp
          </a>
        </p>
      </div>

      <footer class="login-footer">
        © {{ currentYear }} СпейсХаб Enterprise. Платформа бронирования корпоративных ресурсов.
        Все права защищены.
      </footer>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthFormCard from '../components/auth/AuthFormCard.vue'
import AuthShowcase from '../components/auth/AuthShowcase.vue'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const activeTab = ref('login')
const successMessage = ref('')
const currentYear = new Date().getFullYear()

const featuredRoom = ref({
  statusLabel: 'Прямо сейчас свободно',
  location: 'Корпус А • Этаж 3',
  title: 'VIP-переговорная «Сириус»',
  meta: 'Вместимость до 14 персон • Шумоизоляция А++',
  slotLabel: 'Слот 14:00 – 16:30',
  features: ['4K Дисплей', 'Cisco Webex', 'Климат-контроль'],
})

const metrics = [
  { value: '48+', label: 'пространств в сети' },
  { value: '< 15 с', label: 'на бронь в 2 клика' },
  { value: '99.8%', label: 'SLA без накладок' },
]

function onTabChange() {
  auth.clearError()
  successMessage.value = ''
}

async function onSubmit(payload) {
  successMessage.value = ''

  try {
    if (activeTab.value === 'login') {
      await auth.login(payload)
      const storedRedirect = readStoredRedirect()
      const queryRedirect = route.query.redirect
      const redirect = [queryRedirect, storedRedirect].find((value) =>
        typeof value === 'string' && value.startsWith('/') && !value.startsWith('//'),
      ) || '/'
      try {
        sessionStorage.removeItem('spacehub_redirect')
      } catch {
        // The query redirect remains available when browser storage is disabled.
      }
      await router.push(redirect)
      return
    }

    await auth.register(payload)
    activeTab.value = 'login'
    successMessage.value = 'Учётная запись создана. Теперь можно войти в систему.'
  } catch {
    // Текст ошибки уже сохранён в auth store.
  }
}

function readStoredRedirect() {
  try {
    return sessionStorage.getItem('spacehub_redirect')
  } catch {
    return null
  }
}
</script>

<style scoped>
.login-page {
  display: grid;
  grid-template-columns: minmax(420px, 46%) 1fr;
  min-height: 100dvh;
  background: var(--color-bg-app);
  color: var(--color-text-main);
  font-family: var(--font-body);
}

.login-page__workspace {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 28px 40px 32px;
  box-sizing: border-box;
}

.login-topbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 14px;
  font-size: 13px;
  color: var(--color-text-secondary);
}

.login-topbar__domain {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.login-topbar__dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
  background: var(--color-accent-matcha);
}

.login-topbar__divider {
  width: 1px;
  height: 14px;
  background: var(--color-border);
}

.login-topbar__link {
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.login-topbar__link:hover {
  color: var(--color-text-main);
}

.login-page__center {
  width: 100%;
  max-width: 460px;
  margin: 24px auto;
}

.login-support {
  margin: 20px 0 0;
  text-align: center;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--color-text-secondary);
}

.login-support__link {
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}

.login-support__link:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.login-footer {
  max-width: 460px;
  margin: 0 auto;
  text-align: center;
  font-size: 12px;
  line-height: 1.5;
  color: var(--color-text-muted);
}

@media (max-width: 980px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-page__showcase {
    display: none;
  }

  .login-page__workspace {
    padding: 20px;
  }
}
</style>
