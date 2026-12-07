<script setup lang="ts">
import { UCarousel } from '@uilo/kit-carousel';

const items = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='320'%3E%3Crect width='640' height='320' fill='%234F7CFF'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='320'%3E%3Crect width='640' height='320' fill='%2322C55E'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='320'%3E%3Crect width='640' height='320' fill='%23F59E0B'/%3E%3C/svg%3E",
];
</script>

<template>
  <div class="example-stack">
    <section class="demo-item">
      <h3 class="demo-item__title">无限循环</h3>
      <div class="demo-carousel">
        <UCarousel
          :items="items"
          autoplay
          :interval="2500"
          arrows
          indicators="number"
          :pause-on-hover="true"
          label="推荐图片"
          prev-label="上一张"
          next-label="下一张"
        />
      </div>
      <p class="demo-note">首尾切换通过克隆项无缝衔接，支持拖动；悬停时暂停自动播放。</p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">关闭循环</h3>
      <div class="demo-carousel">
        <UCarousel
          :items="items"
          :loop="false"
          arrows
          indicators="point"
          label="非循环图片"
          prev-label="上一张"
          next-label="下一张"
        />
      </div>
      <p class="demo-note">到达边界后停止，不渲染克隆项。</p>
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

.demo-carousel {
  width: min(100%, var(--uilo-size-480));
  max-width: 100%;
}

.demo-note {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
