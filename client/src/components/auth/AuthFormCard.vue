<template>
  <div class="auth-card">
    <h1 class="auth-card__title">Добро пожаловать в СпейсХаб</h1>
    <p class="auth-card__subtitle">
      Вход в единую корпоративную систему бронирования ресурсов
    </p>

    <div class="auth-tabs" role="tablist" aria-label="Режим входа">
      <button
        type="button"
        role="tab"
        :aria-selected="!isRegister"
        :class="['auth-tabs__btn', { 'is-active': !isRegister }]"
        @click="switchTab('login')"
      >
        Авторизация
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="isRegister"
        :class="['auth-tabs__btn', { 'is-active': isRegister }]"
        @click="switchTab('register')"
      >
        Регистрация сотрудника
      </button>
    </div>

    <button type="button" class="sso-button" :disabled="loading" @click="emit('sso')">
      <span class="sso-button__main">
        <span class="sso-button__icon" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor">
            <path d="M5 3.2v9.6L12.5 8 5 3.2z" />
          </svg>
        </span>
        <span>Войти через Корпоративный SSO (AD / Keycloak)</span>
      </span>
      <span class="sso-button__badge">1-Click</span>
    </button>

    <div class="auth-divider">
      <span>ИЛИ ПО РАБОЧЕЙ ПОЧТЕ</span>
    </div>

    <form class="auth-form" novalidate @submit.prevent="onSubmit">
      <div v-if="isRegister" class="auth-field">
        <label class="auth-field__label" for="auth-fullname">ФИО сотрудника</label>
        <AppInput
          id="auth-fullname"
          v-model="form.fullName"
          placeholder="Романов Дмитрий Сергеевич"
          autocomplete="name"
          :error="fieldErrors.fullName"
        />
      </div>

      <div v-if="!isRegister && recentAccounts.length" class="auth-recent" aria-label="Недавние аккаунты">
        <button
          v-for="account in recentAccounts"
          :key="account.email"
          type="button"
          class="auth-recent__account"
          @click="emit('select-account', account.email)"
        >
          {{ account.name || account.email }}
          <span>{{ account.email }}</span>
        </button>
      </div>

      <div class="auth-field">
        <label class="auth-field__label" for="auth-email">Корпоративный email</label>
        <EmailInput
          id="auth-email"
          v-model="form.email"
          placeholder="d.romanov@spacehub.corp"
          autocomplete="email"
          :error="fieldErrors.email"
          :hint="isRegister ? 'Разрешены только домены @spacehub.corp и аккредитованных партнеров' : ''"
        />
      </div>

      <div class="auth-field">
        <div class="auth-field__label-row">
          <label class="auth-field__label" for="auth-password">Пароль</label>
          <router-link v-if="!isRegister" to="/forgot-password" class="auth-field__forgot">
            Забыли пароль?
          </router-link>
        </div>
        <PasswordInput
          id="auth-password"
          v-model="form.password"
          placeholder="••••••••••••"
          :autocomplete="isRegister ? 'new-password' : 'current-password'"
          :error="fieldErrors.password"
        />
      </div>

      <AppCheckbox
        v-if="!isRegister"
        v-model="form.remember"
        label="Запомнить на этом устройстве (30 дней)"
      />

      <div v-if="successMessage" class="auth-alert auth-alert--success" role="status">
        {{ successMessage }}
      </div>

      <div v-if="serverError" class="auth-alert" role="alert">
        {{ serverError }}
      </div>

      <AppButton
        type="submit"
        variant="primary"
        block
        class="auth-submit"
        :loading="loading"
      >
        {{ isRegister ? 'Создать учётную запись' : 'Войти в систему →' }}
      </AppButton>
    </form>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppCheckbox from '../ui/AppCheckbox.vue'
import AppInput from '../ui/AppInput.vue'
import EmailInput from '../ui/EmailInput.vue'
import PasswordInput from '../ui/PasswordInput.vue'

const props = defineProps({
  tab: {
    type: String,
    default: 'login',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  serverError: {
    type: String,
    default: '',
  },
  successMessage: {
    type: String,
    default: '',
  },
  lastEmail: { type: String, default: '' },
  recentAccounts: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:tab', 'submit', 'sso', 'select-account'])

const ALLOWED_DOMAIN = '@spacehub.corp'

const form = reactive({
  fullName: '',
  email: '',
  password: '',
  remember: true,
})

form.email = props.lastEmail

watch(() => props.lastEmail, (email) => {
  form.email = email
})

const fieldErrors = reactive({
  fullName: '',
  email: '',
  password: '',
})

const isRegister = computed(() => props.tab === 'register')

function clearFieldErrors() {
  fieldErrors.fullName = ''
  fieldErrors.email = ''
  fieldErrors.password = ''
}

function switchTab(nextTab) {
  clearFieldErrors()
  emit('update:tab', nextTab)
}

function validate() {
  clearFieldErrors()
  let valid = true

  const email = form.email.trim().toLowerCase()
  if (!email || !email.includes('@')) {
    fieldErrors.email = 'Введите корректный корпоративный email'
    valid = false
  } else if (!email.endsWith(ALLOWED_DOMAIN)) {
    fieldErrors.email = `Доступен вход только с доменом ${ALLOWED_DOMAIN}`
    valid = false
  }

  if (form.password.length < 8) {
    fieldErrors.password = 'Минимум 8 символов'
    valid = false
  }

  if (isRegister.value && form.fullName.trim().length < 2) {
    fieldErrors.fullName = 'Укажите ФИО сотрудника'
    valid = false
  }

  return valid
}

function onSubmit() {
  if (!validate()) return

  emit('submit', {
    fullName: form.fullName.trim(),
    email: form.email.trim().toLowerCase(),
    password: form.password,
    remember: form.remember,
  })
}
</script>

<style scoped>
.auth-card {
  padding: 36px 32px;
  background: var(--color-surface);
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
}

.auth-card__title {
  margin: 0;
  text-align: center;
  font-family: var(--font-heading);
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--color-text-main);
}

.auth-card__subtitle {
  margin: 8px 0 24px;
  text-align: center;
  font-size: 13.5px;
  color: var(--color-text-secondary);
}

.auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  margin-bottom: 18px;
  background: var(--color-surface-subtle);
  border-radius: var(--radius-md);
}

.auth-tabs__btn {
  padding: 9px 12px;
  border: 0;
  border-radius: var(--radius-8);
  background: transparent;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast);
}

.auth-tabs__btn.is-active {
  background: var(--color-surface);
  color: var(--color-primary);
  font-weight: 600;
  box-shadow: var(--shadow-sm);
}

.sso-button {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-main);
  cursor: pointer;
  transition: border-color var(--transition-fast), background var(--transition-fast);
}

.sso-button:hover:not(:disabled) {
  background: var(--color-select-surface);
  border-color: var(--color-select-hover-ring);
}

.sso-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.sso-button__main {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.sso-button__icon {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: var(--radius-full);
  background: var(--color-primary);
  color: var(--color-text-on-primary);
}

.sso-button__badge {
  flex-shrink: 0;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
  color: var(--color-success-text);
  background: var(--color-accent-matcha-light);
  border: 1px solid var(--color-accent-matcha);
}

.auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
}

.auth-divider::before,
.auth-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--color-border-subtle);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.auth-recent {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: -8px;
}

.auth-recent__account {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 100%;
  padding: 7px 9px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text-main);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.auth-recent__account span {
  max-width: 100%;
  overflow: hidden;
  color: var(--color-text-muted);
  text-overflow: ellipsis;
}

.auth-field__label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.auth-field__label {
  display: block;
  margin-bottom: 6px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--color-text-main);
}

.auth-field__forgot {
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-primary);
  text-decoration: none;
}

.auth-field__forgot:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.auth-alert {
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-danger-border);
  background: var(--color-danger-bg);
  color: var(--color-danger-text);
  font-size: 12.5px;
  line-height: 1.4;
}

.auth-alert--success {
  border-color: var(--color-success-border);
  background: var(--color-success-bg);
  color: var(--color-success-text);
}

.auth-submit {
  width: 100%;
  min-height: 46px;
  margin-top: 4px;
  border-radius: var(--radius-md);
}

@media (prefers-reduced-motion: reduce) {
  .auth-tabs__btn,
  .sso-button {
    transition: none;
  }
}
</style>
