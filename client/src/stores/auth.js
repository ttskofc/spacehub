import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authApi } from '../api/auth'
import { useUserStore } from './user'

export const useAuthStore = defineStore('auth', () => {
  const LAST_EMAIL_KEY = 'spacehub_last_email'
  const RECENT_ACCOUNTS_KEY = 'spacehub_recent_accounts'
  const user = ref(null)
  const loading = ref(false)
  const error = ref('')
  const initialized = ref(false)
  const lastEmail = ref(readLastEmail())
  const recentAccounts = ref(readRecentAccounts())

  const isAuthenticated = computed(() => Boolean(user.value))

  async function login({ email, password, remember }) {
    loading.value = true
    error.value = ''

    try {
      const data = await authApi.login({ email, password, remember })
      setUser(data?.user, email)
      saveAccount(user.value)
      return data
    } catch (err) {
      error.value = err?.message || 'Не удалось выполнить вход'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function register({ fullName, email, password }) {
    loading.value = true
    error.value = ''

    try {
      return await authApi.register({
        full_name: fullName,
        email,
        password,
      })
    } catch (err) {
      error.value = err?.message || 'Не удалось завершить регистрацию'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function restoreSession() {
    if (initialized.value) return isAuthenticated.value

    try {
      const data = await authApi.me()
      setUser(data?.user ?? data)
      return isAuthenticated.value
    } catch {
      setUser(null)
      return false
    } finally {
      initialized.value = true
    }
  }

  async function logout() {
    loading.value = true

    try {
      await authApi.logout()
    } catch {
      // Локальную сессию очищаем даже при недоступном API.
    } finally {
      setUser(null)
      initialized.value = true
      loading.value = false
    }
  }

  function selectAccount(email) {
    lastEmail.value = email
    persistLocal(LAST_EMAIL_KEY, email)
  }

  function sessionExpired() {
    setUser(null)
    initialized.value = true
    error.value = 'Сессия завершилась. Войдите снова, чтобы продолжить.'
  }

  function saveAccount(profile) {
    if (!profile?.email) return
    lastEmail.value = profile.email
    recentAccounts.value = [
      { email: profile.email, name: profile.name },
      ...recentAccounts.value.filter((account) => account.email !== profile.email),
    ].slice(0, 5)
    persistLocal(LAST_EMAIL_KEY, lastEmail.value)
    persistLocal(RECENT_ACCOUNTS_KEY, recentAccounts.value)
  }

  function loginWithSso() {
    error.value = 'Корпоративный SSO пока не подключён. Используйте вход по рабочей почте.'
  }

  function clearError() {
    error.value = ''
  }

  function setUser(rawUser, fallbackEmail = '') {
    if (!rawUser) {
      user.value = null
      syncUserStore(null)
      return
    }

    const email = rawUser.email || fallbackEmail
    const normalized = {
      id: rawUser.id ?? email,
      name: rawUser.name || rawUser.full_name || email,
      email,
      role: rawUser.role || 'Сотрудник',
      avatarUrl: rawUser.avatarUrl || rawUser.avatar_url || '',
    }

    user.value = normalized
    syncUserStore(normalized)
  }

  function syncUserStore(profile) {
    const userStore = useUserStore()
    userStore.name = profile?.name ?? ''
    userStore.email = profile?.email ?? ''
    userStore.role = profile?.role ?? ''
    userStore.avatarUrl = profile?.avatarUrl ?? ''
  }

  return {
    user,
    loading,
    error,
    initialized,
    isAuthenticated,
    login,
    register,
    restoreSession,
    logout,
    loginWithSso,
    lastEmail,
    recentAccounts,
    selectAccount,
    sessionExpired,
    clearError,
  }
})

function readLastEmail() {
  try {
    return localStorage.getItem('spacehub_last_email') || ''
  } catch {
    return ''
  }
}

function readRecentAccounts() {
  try {
    const accounts = JSON.parse(localStorage.getItem('spacehub_recent_accounts') || '[]')
    return Array.isArray(accounts)
      ? accounts.filter((account) => typeof account?.email === 'string').slice(0, 5)
      : []
  } catch {
    return []
  }
}

function persistLocal(key, value) {
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value))
  } catch {
    // Authentication remains usable when browser storage is disabled.
  }
}
