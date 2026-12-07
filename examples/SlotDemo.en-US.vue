<script setup lang="ts">
import { UImage } from '@uilo/kit-image';

import { UCarousel } from '@uilo/kit-carousel';

const cover = (from: string, to: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
      `</linearGradient></defs>` +
      `<rect width="960" height="540" fill="url(#g)"/>` +
      `</svg>`,
  )}`;

const items = [
  { src: cover('#4F7CFF', '#8B5CF6'), alt: 'Live cover one' },
  { src: cover('#0EA5E9', '#22C55E'), alt: 'Live cover two' },
  { src: cover('#F59E0B', '#F43F5E'), alt: 'Live cover three' },
];
const titles = ['Desktop launch', 'Plugin workshop', 'Launcher release notes'];
const metas = ['124k watching', '32k watching', '18k watching'];
</script>

<template>
  <div class="carousel-slot">
    <UCarousel :items="items" arrows indicators="number">
      <template #item="{ item, index }">
        <div class="live-slide">
          <UImage class="live-slide__media" :src="item.src" :alt="item.alt" fit="cover" />
          <div class="live-slide__overlay">
            <span class="live-slide__badge">Live</span>
            <strong>{{ titles[index] }}</strong>
            <span>{{ metas[index] }}</span>
          </div>
        </div>
      </template>
    </UCarousel>
  </div>
</template>

<style scoped>
.carousel-slot {
  width: min(100%, var(--uilo-size-480));
  max-width: 100%;
}

.live-slide {
  position: relative;
}

.live-slide__media {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
}

.live-slide__overlay {
  position: absolute;
  inset: auto 0 0;
  display: grid;
  justify-items: start;
  gap: var(--uilo-space-1);
  padding: var(--uilo-space-4);
  color: var(--uilo-color-media-fg);
  background: var(--uilo-color-media-toolbar-bg);
}

.live-slide__badge {
  padding: 0 var(--uilo-space-2);
  border-radius: var(--uilo-radius-full);
  background: var(--uilo-color-state-danger);
  font-size: var(--uilo-font-size-12);
  line-height: var(--uilo-line-height-snug);
}

.live-slide__overlay strong {
  font-size: var(--uilo-font-size-16);
  font-weight: var(--uilo-font-weight-semibold);
}

.live-slide__overlay span:last-child {
  font-size: var(--uilo-font-size-12);
  opacity: 0.85;
}
</style>
