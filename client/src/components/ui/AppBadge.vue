<template>
  <span
    class="badge"
    :class="`badge--${variant}`"
    role="status"
    :aria-label="text"
  >
    <span v-if="dot" class="badge__dot"></span>
    <span class="badge__label">
      <slot>{{ text }}</slot>
    </span>
  </span>
</template>

<script setup>
defineProps({
  variant: {
    type: String,
    default: 'success', // 'success' | 'warning' | 'danger' | 'neutral'
    validator: (v) => ['success', 'warning', 'danger', 'neutral'].includes(v),
  },
  dot: {
    type: Boolean,
    default: true,
  },
  text: {
    type: String,
    default: '',
  },
});
</script>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-family: var(--font-body, sans-serif);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  user-select: none;
}

.badge__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: currentColor;
  opacity: 0.5;
}

.badge--success {
  background-color: var(--color-success-bg);
  color: var(--color-success-text);
  border: 1px solid var(--color-success-border);
}

.badge--warning {
  background-color: var(--color-warning-bg);
  color: var(--color-warning-text);
  border: 1px solid var(--color-warning-border);
}

.badge--danger {
  background-color: var(--color-danger-bg);
  color: var(--color-danger-text);
  border: 1px solid var(--color-danger-border);
}

.badge--neutral {
  background-color: var(--color-neutral-bg);
  color: var(--color-neutral-text);
  border: 1px solid var(--color-neutral-border);
}
</style>
