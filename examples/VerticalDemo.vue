<script setup lang="ts">
import { UCarousel } from '@uilo/kit-carousel';

const items = ['notice-1', 'notice-2', 'notice-3'];
const colors = ['#4F7CFF', '#22C55E', '#F59E0B'];
</script>

<template>
  <div class="carousel-vertical">
    <UCarousel :items="items" vertical arrows indicators="point" :duration="350">
      <template #item="{ index }">
        <div class="notice" :style="{ background: colors[index] }">
          <strong>公告 {{ index + 1 }}</strong>
          <span>纵向轮播适合公告、活动与消息列表，可上下拖动切换。</span>
        </div>
      </template>
    </UCarousel>
  </div>
</template>

<style scoped>
.carousel-vertical {
  width: min(100%, var(--uilo-size-360));
  max-width: 100%;
  height: calc(260 * var(--uilo-unit));
}

.notice {
  display: grid;
  align-content: center;
  gap: var(--uilo-space-2);
  height: 100%;
  padding: var(--uilo-space-6);
  color: var(--uilo-color-media-fg);
}

.notice strong {
  font-size: var(--uilo-font-size-18);
  font-weight: var(--uilo-font-weight-semibold);
}

.notice span {
  font-size: var(--uilo-font-size-13);
  line-height: var(--uilo-line-height-body);
  opacity: 0.9;
}
</style>
