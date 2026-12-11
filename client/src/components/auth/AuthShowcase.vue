<template>
  <aside class="auth-showcase">
    <div class="auth-showcase__glow" aria-hidden="true" />

    <div class="auth-showcase__brand">
      <div class="auth-showcase__logo" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
        </svg>
      </div>

      <div>
        <div class="auth-showcase__brand-row">
          <span class="auth-showcase__brand-name">Спейсхаб</span>
          <span class="auth-showcase__badge">ENTERPRISE</span>
        </div>
        <p class="auth-showcase__brand-sub">Smart Workplace &amp; Resource Booking</p>
      </div>
    </div>

    <div class="auth-showcase__body">
      <div class="auth-showcase__pill">
        <span class="auth-showcase__dot" aria-hidden="true" />
        Единая среда бронирования для 12 000+ сотрудников
      </div>

      <h1 class="auth-showcase__title">
        Пространства для ваших идей и командных побед
      </h1>

      <p class="auth-showcase__lead">
        Бронируйте трансформируемые залы, тихие переговорные и hot-desk места за 15 секунд
        с мгновенной синхронизацией с Google Calendar и Outlook.
      </p>

      <article class="showcase-room">
        <header class="showcase-room__header">
          <span class="showcase-room__status">
            <span class="auth-showcase__dot" aria-hidden="true" />
            {{ featuredRoom.statusLabel }}
          </span>
          <span class="showcase-room__location">{{ featuredRoom.location }}</span>
        </header>

        <div class="showcase-room__main">
          <div>
            <h2 class="showcase-room__title">{{ featuredRoom.title }}</h2>
            <p class="showcase-room__meta">{{ featuredRoom.meta }}</p>
          </div>
          <span class="showcase-room__slot">{{ featuredRoom.slotLabel }}</span>
        </div>

        <ul class="showcase-room__features">
          <li v-for="feature in featuredRoom.features" :key="feature" class="showcase-room__chip">
            {{ feature }}
          </li>
        </ul>
      </article>

      <dl class="showcase-metrics">
        <div v-for="item in metrics" :key="item.label" class="showcase-metrics__item">
          <dt class="showcase-metrics__value">{{ item.value }}</dt>
          <dd class="showcase-metrics__label">{{ item.label }}</dd>
        </div>
      </dl>
    </div>

    <footer class="auth-showcase__footer">
      <span class="auth-showcase__compliance">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
          <path d="M9.5 12l1.8 1.8 3.5-3.8" />
        </svg>
        {{ complianceItems.join(' • ') }}
      </span>
      <span>{{ version }}</span>
    </footer>
  </aside>
</template>

<script setup>
defineProps({
  featuredRoom: {
    type: Object,
    required: true,
  },
  metrics: {
    type: Array,
    default: () => [],
  },
  version: {
    type: String,
    default: 'v2.4 Enterprise',
  },
})

const complianceItems = ['SSO / AD', 'RBAC', 'Аудит 1С']
</script>

<style scoped>
.auth-showcase {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 36px 44px 32px;
  color: var(--color-text-on-primary);
  background: linear-gradient(
    155deg,
    var(--color-primary-active) 0%,
    var(--color-primary-hover) 48%,
    var(--color-primary) 100%
  );
}

.auth-showcase__glow {
  position: absolute;
  inset: auto -10% -14% -10%;
  height: 360px;
  background: radial-gradient(circle, rgba(247, 228, 232, 0.16) 0%, transparent 70%);
  pointer-events: none;
}

.auth-showcase__brand {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 14px;
}

.auth-showcase__logo {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  color: var(--color-accent-matcha);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.auth-showcase__brand-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.auth-showcase__brand-name {
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.auth-showcase__badge {
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--color-accent-matcha);
  background: rgba(186, 215, 151, 0.16);
  border: 1px solid rgba(186, 215, 151, 0.35);
}

.auth-showcase__brand-sub {
  margin: 2px 0 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.72);
}

.auth-showcase__body {
  position: relative;
  z-index: 1;
  margin: 36px 0;
}

.auth-showcase__pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.92);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.auth-showcase__dot {
  width: 7px;
  height: 7px;
  border-radius: var(--radius-full);
  background: var(--color-accent-matcha);
}

.auth-showcase__title {
  margin: 22px 0 14px;
  font-family: var(--font-heading);
  font-size: clamp(32px, 3vw, 44px);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.025em;
}

.auth-showcase__lead {
  margin: 0 0 28px;
  max-width: 480px;
  font-size: 15px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.78);
}

.showcase-room {
  padding: 18px 20px;
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);
}

.showcase-room__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  margin-bottom: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 11.5px;
}

.showcase-room__status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--color-accent-matcha);
}

.showcase-room__location {
  color: rgba(255, 255, 255, 0.72);
}

.showcase-room__main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.showcase-room__title {
  margin: 0 0 4px;
  font-family: var(--font-heading);
  font-size: 17px;
  font-weight: 700;
}

.showcase-room__meta {
  margin: 0;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.72);
}

.showcase-room__slot {
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: var(--radius-8);
  font-size: 12px;
  font-weight: 700;
  color: var(--color-accent-matcha-dark);
  background: var(--color-accent-matcha);
}

.showcase-room__features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}

.showcase-room__chip {
  padding: 5px 10px;
  border-radius: var(--radius-8);
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.88);
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.showcase-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin: 28px 0 0;
}

.showcase-metrics__item {
  padding-left: 14px;
  border-left: 2px solid var(--color-accent-matcha);
}

.showcase-metrics__value {
  font-family: var(--font-heading);
  font-size: 24px;
  font-weight: 800;
  line-height: 1.1;
}

.showcase-metrics__label {
  margin: 4px 0 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.72);
}

.auth-showcase__footer {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.68);
}

.auth-showcase__compliance {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
