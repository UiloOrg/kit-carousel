<script setup lang="ts">
import { UCarousel } from '@uilo/kit-carousel';

const items = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='320'%3E%3Crect width='640' height='320' fill='%234F7CFF'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='320'%3E%3Crect width='640' height='320' fill='%2322C55E'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='320'%3E%3Crect width='640' height='320' fill='%23F59E0B'/%3E%3C/svg%3E",
];
</script>

<template>
  <div class="demo-carousel">
    <UCarousel :items="items" autoplay :interval="2000" arrows indicators="number" />
  </div>
</template>

<style scoped>
.demo-carousel {
  width: 480px;
  max-width: 100%;
}
</style>
