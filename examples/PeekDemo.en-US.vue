<script setup lang="ts">
import { UCarousel } from '@uilo/kit-carousel';

const cover = (from: string, to: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
      `</linearGradient></defs>` +
      `<rect width="640" height="400" fill="url(#g)"/>` +
      `</svg>`,
  )}`;

const items = [
  cover('#4F7CFF', '#22C55E'),
  cover('#F59E0B', '#F43F5E'),
  cover('#8B5CF6', '#0EA5E9'),
];
</script>

<template>
  <div class="example-stack">
    <section class="demo-item">
      <h3 class="demo-item__title">Reveal neighbours</h3>
      <div class="peek-carousel">
        <UCarousel :items="items" :peek="12" arrows indicators="number" />
      </div>
      <p class="demo-note">Shows 12% of the previous and next slides.</p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">Scaled neighbours</h3>
      <div class="peek-carousel">
        <UCarousel :items="items" :peek="12" :scale="0.86" arrows indicators="point" />
      </div>
      <p class="demo-note">Inactive slides shrink to 86% to emphasise the current one.</p>
    </section>
  </div>
</template>

<style scoped>
.example-stack {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--uilo-space-6);
}

.demo-item {
  display: grid;
  justify-items: start;
  gap: var(--uilo-space-2);
  min-width: 0;
}

.demo-item__title {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-13);
  font-weight: var(--uilo-font-weight-medium);
}

.peek-carousel {
  width: min(100%, var(--uilo-size-480));
  max-width: 100%;
}

.demo-note {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
