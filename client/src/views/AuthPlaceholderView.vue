<template>
  <main class="placeholder-page">
    <section class="placeholder-card">
      <span class="placeholder-card__brand">СпейсХаб Enterprise</span>
      <h1 class="placeholder-card__title">{{ title }}</h1>
      <p class="placeholder-card__text">{{ description }}</p>
      <router-link to="/login" class="placeholder-card__link">
        Вернуться ко входу
      </router-link>
    </section>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const title = computed(() => route.meta.title || 'Раздел в разработке')
const description = computed(
  () => route.meta.description || 'Этот раздел появится в следующих версиях платформы.',
)
</script>

<style scoped>
.placeholder-page {
  display: grid;
  place-items: center;
  min-height: 100dvh;
  padding: 24px;
  background: var(--color-bg-app);
  font-family: var(--font-body);
}

.placeholder-card {
  width: 100%;
  max-width: 520px;
  padding: 40px;
  border: 1px solid var(--color-border-subtle);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-lg);
}

.placeholder-card__brand {
  display: inline-flex;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.placeholder-card__title {
  margin: 18px 0 10px;
  font-family: var(--font-heading);
  font-size: 28px;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.placeholder-card__text {
  margin: 0 0 24px;
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 1.6;
}

.placeholder-card__link {
  color: var(--color-primary);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.placeholder-card__link:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}
</style>
