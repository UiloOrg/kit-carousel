<script setup lang="ts">
import { ref } from 'vue';

import { UCarousel, type CarouselExpose } from '@uilo/kit-carousel';

const cover = (color: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="640" height="320" fill="${color}"/></svg>`,
  )}`;

const items = [cover('#4F7CFF'), cover('#22C55E'), cover('#F59E0B')];
const singleItems = items.slice(0, 1);

const singleRef = ref<CarouselExpose | null>(null);
const controlledIndex = ref<number | undefined>(0);
const dynamicItems = ref<string[]>([...items]);
const loopEnabled = ref(true);
const showDynamic = ref(true);

const addItem = (): void => {
  dynamicItems.value = [...dynamicItems.value, items[0]];
};

const resetItems = (): void => {
  dynamicItems.value = dynamicItems.value.slice(0, 3);
};
</script>

<template>
  <div id="carousel-coverage" class="demo-stack">
    <section class="demo-section">
      <h2>循环与非循环覆盖</h2>
      <div id="carousel-loop" class="carousel-box">
        <UCarousel :items="items" :duration="120" arrows indicators="point" label="循环覆盖" />
      </div>
      <div id="carousel-nonloop" class="carousel-box">
        <UCarousel
          :items="items"
          :loop="false"
          :duration="120"
          arrows
          indicators="point"
          label="非循环覆盖"
        />
      </div>
      <div id="carousel-static" class="carousel-box">
        <UCarousel
          :items="items"
          :touchable="false"
          :duration="120"
          arrows
          indicators="point"
          label="禁拖覆盖"
        />
      </div>
    </section>

    <section class="demo-section">
      <h2>动态与受控覆盖</h2>
      <div id="carousel-dynamic" class="carousel-box">
        <UCarousel
          v-if="showDynamic"
          v-model:index="controlledIndex"
          :items="dynamicItems"
          :loop="loopEnabled"
          :duration="80"
          arrows
          indicators="point"
          label="动态覆盖"
        />
      </div>
      <div class="demo-actions">
        <button id="carousel-toggle-loop" type="button" @click="loopEnabled = !loopEnabled">
          切换循环
        </button>
        <button id="carousel-add-item" type="button" @click="addItem">增加项</button>
        <button id="carousel-remove-item" type="button" @click="resetItems">恢复项</button>
        <button id="carousel-set-index" type="button" @click="controlledIndex = 2">
          外部索引二
        </button>
        <button id="carousel-clear-index" type="button" @click="controlledIndex = undefined">
          清空索引
        </button>
        <button id="carousel-toggle-show" type="button" @click="showDynamic = !showDynamic">
          卸载轮播
        </button>
        <button id="carousel-single-next" type="button" @click="singleRef?.next()">单项前进</button>
      </div>
      <div id="carousel-single" class="carousel-box">
        <UCarousel ref="singleRef" :items="singleItems" label="单项覆盖" />
      </div>
    </section>

    <section id="carousel-autoplay" class="demo-section">
      <h2>自动播放覆盖</h2>
      <div id="carousel-autoplay-pause" class="carousel-box">
        <UCarousel
          :items="items"
          autoplay
          :interval="180"
          :pause-on-hover="true"
          arrows
          indicators="number"
          label="悬停暂停覆盖"
        />
      </div>
      <div id="carousel-autoplay-continue" class="carousel-box">
        <UCarousel
          :items="items"
          autoplay
          :interval="180"
          :pause-on-hover="false"
          arrows
          indicators="number"
          label="悬停继续覆盖"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.demo-stack {
  display: grid;
  gap: var(--uilo-space-4);
}

.demo-section {
  display: grid;
  gap: var(--uilo-space-3);
}

.demo-section h2 {
  margin: 0;
  font-size: var(--uilo-font-size-14);
  font-weight: var(--uilo-font-weight-medium);
}

.demo-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--uilo-space-2);
}

.carousel-box {
  width: min(100%, var(--uilo-size-480));
  max-width: 100%;
}
</style>
