<script lang="ts">
/** 轮播项：图片地址或带替代文本的对象。
 * @en Carousel item: a URL or an object with alt text. */
export type CarouselItem = string | { src: string; alt?: string };

/** 指示器形态。
 * @en Indicator type. */
export type CarouselIndicators = 'point' | 'number' | 'none';

/** 轮播属性。
 * @en Carousel props. */
export interface Props {
  /** 轮播项。
   * @en Carousel items. */
  items: CarouselItem[];
  /** 当前索引。
   * @en Current index. */
  index?: number;
  /**
   * 是否自动播放。
   * @default false
   * @en Whether to autoplay.
   */
  autoplay?: boolean;
  /**
   * 自动播放间隔（毫秒）。
   * @default 3000
   * @en Autoplay interval in milliseconds.
   */
  interval?: number;
  /**
   * 是否循环。
   * @default true
   * @en Whether to loop.
   */
  loop?: boolean;
  /**
   * 指示器形态。
   * @default 'point'
   * @en Indicator type.
   */
  indicators?: CarouselIndicators;
  /**
   * 是否显示左右箭头。
   * @default false
   * @en Whether to show arrows.
   */
  arrows?: boolean;
  /**
   * 悬停时是否暂停自动播放。
   * @default true
   * @en Whether hovering pauses autoplay.
   */
  pauseOnHover?: boolean;
}

/** 轮播事件。
 * @en Carousel events. */
export interface Emits {
  /** 索引变化。
   * @en Emitted when the index changes. */
  'update:index': [index: number];
  /** 索引变化。
   * @en Emitted when the index changes. */
  change: [index: number];
}

/** 轮播插槽。
 * @en Carousel slots. */
export interface Slots {
  /** 自定义轮播项。
   * @en Custom item. */
  item?: (scope: { item: CarouselItem; index: number }) => unknown;
}
</script>

<script setup lang="ts">
import { useControllableState } from '@uilo/kit-use-controllable-state';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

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
          v-for="(item, itemIndex) in list"
          :key="item.src"
          class="u-carousel__slide"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${itemIndex + 1} / ${list.length}`"
          :aria-hidden="itemIndex === current ? undefined : 'true'"
        >
          <slot name="item" :item="item" :index="itemIndex">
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
          v-for="(item, itemIndex) in list"
          :key="item.src"
          type="button"
          class="u-carousel__point"
          :class="{ 'is-active': itemIndex === current }"
          :aria-label="`${itemIndex + 1} / ${list.length}`"
          @click="setCurrent(itemIndex)"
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
