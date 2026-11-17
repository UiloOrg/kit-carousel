<script setup lang="ts">
import { useControllableState } from '@uilo/kit-use-controllable-state';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import type { CarouselItem, Emits, Props, Slots } from './carousel.types';

const props = withDefaults(defineProps<Props>(), {
  autoplay: false,
  interval: 3000,
  loop: true,
  indicators: 'point',
  arrows: false,
  pauseOnHover: true,
});
const emit = defineEmits<Emits>();
defineSlots<Slots>();

const { state: current, setState: setCurrent } = useControllableState<number>({
  value: computed(() => props.index),
  defaultValue: 0,
  onChange: (index) => {
    emit('update:index', index);
    emit('change', index);
  },
});

const paused = ref(false);
const reducedMotion = ref(false);
let timer: ReturnType<typeof setInterval> | null = null;

const list = computed<{ src: string; alt?: string }[]>(() =>
  props.items.map((item: CarouselItem) =>
    typeof item === 'string' ? { src: item } : { src: item.src, alt: item.alt },
  ),
);

const normalize = (index: number): number => {
  if (list.value.length === 0) return 0;
  if (props.loop) return ((index % list.value.length) + list.value.length) % list.value.length;
  return Math.min(Math.max(index, 0), list.value.length - 1);
};

const go = (step: number): void => {
  setCurrent(normalize(current.value + step));
};

const clearTimer = (): void => {
  if (timer) clearInterval(timer);
  timer = null;
};

const startTimer = (): void => {
  clearTimer();
  if (!props.autoplay || reducedMotion.value || paused.value || list.value.length < 2) return;
  timer = setInterval(() => go(1), props.interval);
};

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'ArrowLeft') go(-1);
  else if (event.key === 'ArrowRight') go(1);
};

const onMouseEnter = (): void => {
  if (props.pauseOnHover) paused.value = true;
};

const onMouseLeave = (): void => {
  if (props.pauseOnHover) paused.value = false;
};

watch([() => props.autoplay, () => props.interval, paused, reducedMotion], startTimer);

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  startTimer();
});

onBeforeUnmount(clearTimer);
</script>

<template>
  <div
    class="u-carousel"
    role="region"
    aria-roledescription="carousel"
    tabindex="0"
    @keydown="onKeydown"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <div class="u-carousel__viewport">
      <div class="u-carousel__track" :style="{ transform: `translateX(-${current * 100}%)` }">
        <div
          v-for="(item, index) in list"
          :key="item.src"
          class="u-carousel__slide"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${index + 1} / ${list.length}`"
          :aria-hidden="index === current ? undefined : 'true'"
        >
          <slot name="item" :item="item" :index="index">
            <img class="u-carousel__img" :src="item.src" :alt="item.alt" />
          </slot>
        </div>
      </div>
    </div>
    <template v-if="arrows && list.length > 1">
      <button type="button" class="u-carousel__arrow u-carousel__arrow--prev" @click="go(-1)">
        ‹
      </button>
      <button type="button" class="u-carousel__arrow u-carousel__arrow--next" @click="go(1)">
        ›
      </button>
    </template>
    <div v-if="indicators !== 'none' && list.length > 1" class="u-carousel__indicators">
      <template v-if="indicators === 'number'">
        <span>{{ current + 1 }} / {{ list.length }}</span>
      </template>
      <template v-else>
        <button
          v-for="(item, index) in list"
          :key="item.src"
          type="button"
          class="u-carousel__point"
          :class="{ 'is-active': index === current }"
          :aria-label="`${index + 1} / ${list.length}`"
          @click="setCurrent(index)"
        />
      </template>
    </div>
  </div>
</template>

<style scoped>
.u-carousel {
  position: relative;
  overflow: hidden;
  background: var(--uilo-color-bg-subtle);
  border-radius: var(--uilo-radius-md);
}

.u-carousel:focus-visible {
  outline: 2px solid var(--uilo-color-action-primary);
  outline-offset: -2px;
}

.u-carousel__viewport {
  overflow: hidden;
}

.u-carousel__track {
  display: flex;
  transition: transform 300ms ease;
}

.u-carousel__slide {
  flex: 0 0 100%;
  min-width: 0;
}

.u-carousel__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.u-carousel__arrow {
  position: absolute;
  top: 50%;
  padding: var(--uilo-space-1) var(--uilo-space-2);
  color: var(--uilo-color-text-inverse);
  font-size: var(--uilo-font-size-20);
  cursor: pointer;
  background: rgb(0 0 0 / 32%);
  border: 0;
  border-radius: var(--uilo-radius-full);
  transform: translateY(-50%);
}

.u-carousel__arrow--prev {
  left: var(--uilo-space-2);
}

.u-carousel__arrow--next {
  right: var(--uilo-space-2);
}

.u-carousel__indicators {
  position: absolute;
  bottom: var(--uilo-space-2);
  left: 50%;
  display: flex;
  gap: var(--uilo-space-1);
  color: var(--uilo-color-text-inverse);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-12);
  transform: translateX(-50%);
}

.u-carousel__point {
  width: 6px;
  height: 6px;
  padding: 0;
  cursor: pointer;
  background: rgb(255 255 255 / 40%);
  border: 0;
  border-radius: var(--uilo-radius-full);
}

.u-carousel__point.is-active {
  background: var(--uilo-color-text-inverse);
}

@media (prefers-reduced-motion: reduce) {
  .u-carousel__track {
    transition: none;
  }
}
</style>
