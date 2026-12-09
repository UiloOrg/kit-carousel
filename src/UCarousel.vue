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
   * 是否纵向轮播；纵向模式需父容器给定高度。
   * @default false
   * @en Whether to slide vertically; vertical mode requires a sized parent.
   */
  vertical?: boolean;
  /**
   * 切换动画时长（毫秒）。
   * @default 300
   * @en Transition duration in milliseconds.
   */
  duration?: number;
  /**
   * 是否允许拖动切换。
   * @default true
   * @en Whether dragging switches slides.
   */
  touchable?: boolean;
  /**
   * 前后相邻图片露出的范围（百分比，0–40）。
   * @default 0
   * @en Percentage of neighbouring slides to reveal on both sides (0–40).
   */
  peek?: number;
  /**
   * 非当前图片的缩放比例（0.5–1）。
   * @default 1
   * @en Scale of inactive slides (0.5–1).
   */
  scale?: number;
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
  /**
   * 轮播区域可访问名称。
   * @en Accessible name for the carousel region.
   */
  label?: string;
  /**
   * 上一张按钮的可访问名称。
   * @default 'Previous slide'
   * @en Accessible name for the previous button.
   */
  prevLabel?: string;
  /**
   * 下一张按钮的可访问名称。
   * @default 'Next slide'
   * @en Accessible name for the next button.
   */
  nextLabel?: string;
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

/** 轮播暴露的方法。
 * @en Carousel exposed methods. */
export interface Expose {
  /** 前进或后退指定步数。
   * @en Move by the given number of slides. */
  next: (step?: number) => void;
  /** 上一张。
   * @en Go to the previous slide. */
  prev: () => void;
  /** 跳到指定索引。
   * @en Jump to a specific index. */
  jump: (index: number) => void;
}

/** 轮播插槽。
 * @en Carousel slots. */
export interface Slots {
  /** 自定义轮播项。
   * @en Custom item. */
  item?: (scope: {
    item: CarouselItem;
    index: number;
    /** 是否为当前显示项；循环克隆项恒为 false。
     * @en Whether this is the active slide; loop clones are always false. */
    active: boolean;
    /** 是否为循环克隆项。
     * @en Whether this is a loop clone. */
    clone: boolean;
  }) => unknown;
}
</script>

<script setup lang="ts">
import { useComponentProps } from '@uilo/kit-config';
import { UImage } from '@uilo/kit-image';
import { useControllableState } from '@uilo/kit-use-controllable-state';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const rawProps = withDefaults(defineProps<Props>(), {
  autoplay: false,
  interval: 3000,
  loop: true,
  vertical: false,
  duration: 300,
  touchable: true,
  peek: 0,
  scale: 1,
  indicators: 'point',
  arrows: false,
  pauseOnHover: true,
  label: '',
  prevLabel: 'Previous slide',
  nextLabel: 'Next slide',
});
const emit = defineEmits<Emits>();
const props = useComponentProps('UCarousel', rawProps);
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

const resolvedLoop = computed(() => props.loop && list.value.length > 1);
const offset = computed(() => (resolvedLoop.value ? 2 : 0));

interface Slide {
  item: { src: string; alt?: string };
  realIndex: number;
  clone: boolean;
}

const slides = computed<Slide[]>(() => {
  const real = list.value.map((item, realIndex) => ({ item, realIndex, clone: false }));
  if (!resolvedLoop.value) return real;
  const count = list.value.length;
  const tail = list.value.slice(-offset.value).map((item, index) => ({
    item,
    realIndex: count - offset.value + index,
    clone: true,
  }));
  const head = list.value.slice(0, offset.value).map((item, index) => ({
    item,
    realIndex: index,
    clone: true,
  }));
  return [...tail, ...real, ...head];
});

const position = ref(normalize(current.value) + offset.value);
const instant = ref(false);
const trackRef = ref<HTMLElement | null>(null);
const drag = ref(0);
const dragging = ref(false);
const axis = computed<'x' | 'y'>(() => (props.vertical ? 'y' : 'x'));
let dragStart: { x: number; y: number; id: number; axis: 'x' | 'y' | null } | null = null;
const activePointers = new Set<number>();
let suppressClick = false;
const DRAG_THRESHOLD = 48;

const peekPercent = computed(() => Math.min(40, Math.max(0, props.peek)));
const slideSize = computed(() => 100 - peekPercent.value * 2);
const scaleValue = computed(() => Math.min(1, Math.max(0.5, props.scale)));

const rootStyle = computed(() => ({
  '--u-carousel-slide-size': `${slideSize.value}%`,
  '--u-carousel-scale': String(scaleValue.value),
  '--u-carousel-duration': `${props.duration}ms`,
}));

const trackStyle = computed(() => {
  const base = -position.value * slideSize.value;
  const duration = dragging.value || instant.value ? 0 : props.duration;
  return {
    transform: `translate${props.vertical ? 'Y' : 'X'}(calc(${base}% + ${peekPercent.value}% + ${drag.value}px))`,
    transitionDuration: `${duration}ms`,
  };
});
let settleTimer: ReturnType<typeof setTimeout> | null = null;
let suppressIndexSync = false;

const nextFrame = (callback: () => void): void => {
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => requestAnimationFrame(callback));
    return;
  }
  setTimeout(callback, 0);
};

const clearSettle = (): void => {
  if (settleTimer) clearTimeout(settleTimer);
  settleTimer = null;
};

const instantTo = (virtual: number): void => {
  instant.value = true;
  position.value = virtual;
  nextFrame(() => {
    instant.value = false;
  });
};

const onTransitionEnd = (event: TransitionEvent): void => {
  if (event.target !== trackRef.value) return;
  if (event.propertyName && event.propertyName !== 'transform') return;
  settle();
};

const settle = (): void => {
  clearSettle();
  if (resolvedLoop.value) {
    const firstReal = offset.value;
    const lastReal = offset.value + list.value.length - 1;
    if (position.value < firstReal) instantTo(lastReal);
    else if (position.value > lastReal) instantTo(firstReal);
  }
  suppressIndexSync = false;
};

const scheduleSettle = (): void => {
  clearSettle();
  settleTimer = setTimeout(settle, props.duration + 60);
};

const go = (step: number): void => {
  if (list.value.length < 2) return;
  if (settleTimer) settle();
  const next = normalize(current.value + step);
  if (!resolvedLoop.value) {
    if (next === current.value) return;
    setCurrent(next);
    position.value = next;
    return;
  }
  const firstReal = offset.value;
  const lastReal = offset.value + list.value.length - 1;
  const target = position.value + step;
  const wraps = target < firstReal || target > lastReal;
  if (wraps) {
    suppressIndexSync = true;
    position.value = target;
    setCurrent(next);
    scheduleSettle();
    return;
  }
  setCurrent(next);
  position.value = target;
};

const jump = (index: number): void => {
  if (settleTimer) settle();
  const next = normalize(index);
  setCurrent(next);
  position.value = next + offset.value;
};

const atEdge = (delta: number): boolean =>
  !resolvedLoop.value &&
  ((position.value === 0 && delta > 0) || (position.value === list.value.length - 1 && delta < 0));

const onPointerDown = (event: PointerEvent): void => {
  activePointers.add(event.pointerId);
  if (activePointers.size > 1) {
    dragStart = null;
    dragging.value = false;
    drag.value = 0;
    return;
  }
  if (!props.touchable || list.value.length < 2 || event.button > 0) return;
  if ((event.target as Element | null)?.closest?.('button')) return;
  suppressClick = false;
  if (settleTimer) settle();
  dragStart = { x: event.clientX, y: event.clientY, id: event.pointerId, axis: null };
  dragging.value = true;
  try {
    (event.currentTarget as Element | null)?.setPointerCapture?.(event.pointerId);
  } catch {
    // 合成事件没有活动指针时忽略
  }
};

const onPointerMove = (event: PointerEvent): void => {
  if (!dragStart || event.pointerId !== dragStart.id) return;
  const dx = event.clientX - dragStart.x;
  const dy = event.clientY - dragStart.y;
  if (!dragStart.axis) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
    dragStart.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    if (dragStart.axis !== axis.value) {
      dragStart = null;
      dragging.value = false;
      drag.value = 0;
      return;
    }
  }
  const delta = axis.value === 'x' ? dx : dy;
  drag.value = atEdge(delta) ? delta * 0.35 : delta;
};

const onPointerUp = (event: PointerEvent): void => {
  activePointers.delete(event.pointerId);
  if (!dragStart || event.pointerId !== dragStart.id) return;
  const delta = drag.value;
  dragStart = null;
  dragging.value = false;
  drag.value = 0;
  if (Math.abs(delta) >= DRAG_THRESHOLD) {
    suppressClick = true;
    setTimeout(() => {
      suppressClick = false;
    }, 0);
    go(delta < 0 ? 1 : -1);
  }
};

const onPointerCancel = (event: PointerEvent): void => {
  activePointers.delete(event.pointerId);
  if (!dragStart || event.pointerId !== dragStart.id) {
    return;
  }
  dragStart = null;
  dragging.value = false;
  drag.value = 0;
};

const onClick = (event: MouseEvent): void => {
  if (!suppressClick) return;
  suppressClick = false;
  event.stopPropagation();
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
  const prevKey = props.vertical ? 'ArrowUp' : 'ArrowLeft';
  const nextKey = props.vertical ? 'ArrowDown' : 'ArrowRight';
  if (event.key !== prevKey && event.key !== nextKey) return;
  event.stopPropagation();
  go(event.key === prevKey ? -1 : 1);
};

const onMouseEnter = (): void => {
  if (!props.pauseOnHover) return;
  paused.value = true;
  clearTimer();
};

const onMouseLeave = (): void => {
  if (!props.pauseOnHover) return;
  paused.value = false;
  startTimer();
};

watch(
  [() => props.autoplay, () => props.interval, () => list.value.length, reducedMotion],
  startTimer,
);

watch(
  () => props.index,
  (value) => {
    if (value === undefined || suppressIndexSync) return;
    const target = normalize(value) + offset.value;
    if (position.value !== target) position.value = target;
  },
);

watch([() => list.value.length, offset], () => {
  suppressIndexSync = false;
  clearSettle();
  instantTo(normalize(current.value) + offset.value);
});

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  startTimer();
});

onBeforeUnmount(() => {
  clearTimer();
  clearSettle();
});

defineExpose({
  next: (step = 1) => go(step),
  prev: () => go(-1),
  jump,
});
</script>

<template>
  <div
    class="u-carousel"
    :class="{ 'u-carousel--vertical': vertical, 'is-dragging': dragging }"
    :style="rootStyle"
    role="region"
    aria-roledescription="carousel"
    v-bind="label ? { 'aria-label': label } : {}"
    tabindex="0"
    @keydown="onKeydown"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @click="onClick"
    @dragstart.prevent
  >
    <div class="u-carousel__viewport">
      <div
        ref="trackRef"
        class="u-carousel__track"
        :class="{ 'is-instant': instant }"
        :style="trackStyle"
        @transitionend="onTransitionEnd"
      >
        <div
          v-for="(slide, slideIndex) in slides"
          :key="`${slide.item.src}-${slideIndex}`"
          class="u-carousel__slide"
          :class="{ 'is-clone': slide.clone, 'is-active': slideIndex === position }"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${slide.realIndex + 1} / ${list.length}`"
          :aria-hidden="slide.clone || slideIndex !== position ? 'true' : undefined"
        >
          <slot
            name="item"
            :item="slide.item"
            :index="slide.realIndex"
            :active="slideIndex === position"
            :clone="slide.clone"
          >
            <UImage
              class="u-carousel__img"
              :src="slide.item.src"
              :alt="slide.item.alt"
              fit="cover"
            />
          </slot>
        </div>
      </div>
    </div>
    <template v-if="arrows && list.length > 1">
      <button
        type="button"
        class="u-carousel__arrow u-carousel__arrow--prev"
        :aria-label="prevLabel"
        @click="go(-1)"
      >
        ‹
      </button>
      <button
        type="button"
        class="u-carousel__arrow u-carousel__arrow--next"
        :aria-label="nextLabel"
        @click="go(1)"
      >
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
          :aria-current="itemIndex === current ? 'true' : undefined"
          @click="jump(itemIndex)"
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
  cursor: grab;
  touch-action: pan-y;
}

.u-carousel.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.u-carousel :deep(img) {
  -webkit-user-drag: none;
}

.u-carousel--vertical {
  height: 100%;
  touch-action: pan-x;
}

.u-carousel--vertical .u-carousel__viewport,
.u-carousel--vertical .u-carousel__track {
  height: 100%;
}

.u-carousel--vertical .u-carousel__slide {
  height: var(--u-carousel-slide-size, 100%);
}

.u-carousel--vertical .u-carousel__track {
  flex-direction: column;
}

.u-carousel__viewport {
  overflow: hidden;
}

.u-carousel__track {
  display: flex;
  transition-duration: var(--u-carousel-duration, var(--uilo-duration-slow));
  transition-property: transform;
  transition-timing-function: var(--uilo-ease-out);
}

.u-carousel__track.is-instant {
  transition: none;
}

.u-carousel__slide {
  flex: 0 0 var(--u-carousel-slide-size, 100%);
  min-width: 0;
  transform: scale(var(--u-carousel-scale, 1));
  transition-duration: var(--u-carousel-duration, var(--uilo-duration-slow));
  transition-property: transform;
  transition-timing-function: var(--uilo-ease-out);
}

.u-carousel__slide.is-active {
  transform: scale(1);
}

.u-carousel__track.is-instant .u-carousel__slide {
  transition: none;
}

.u-carousel__img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 0;
}

.u-carousel__arrow {
  position: absolute;
  top: 50%;
  padding: var(--uilo-space-1) var(--uilo-space-2);
  color: var(--uilo-color-media-fg);
  font-size: var(--uilo-font-size-20);
  cursor: pointer;
  background: var(--uilo-color-media-arrow-bg);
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
  color: var(--uilo-color-media-fg);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-12);
  transform: translateX(-50%);
}

.u-carousel__point {
  width: var(--uilo-media-dot-size);
  height: var(--uilo-media-dot-size);
  padding: 0;
  cursor: pointer;
  background: var(--uilo-color-media-fg-muted);
  border: 0;
  border-radius: var(--uilo-radius-full);
}

.u-carousel__point.is-active {
  background: var(--uilo-color-media-fg);
}

.u-carousel--vertical .u-carousel__indicators {
  inset: 50% var(--uilo-space-2) auto auto;
  flex-direction: column;
  transform: translateY(-50%);
}

.u-carousel--vertical .u-carousel__arrow {
  top: auto;
  right: var(--uilo-space-2);
  left: auto;
  transform: rotate(90deg);
}

.u-carousel--vertical .u-carousel__arrow--prev {
  top: var(--uilo-space-2);
}

.u-carousel--vertical .u-carousel__arrow--next {
  bottom: var(--uilo-space-2);
}

@media (prefers-reduced-motion: reduce) {
  .u-carousel__track {
    transition: none;
  }
}

@media (pointer: coarse), (width <= 640px) {
  .u-carousel__arrow {
    width: var(--uilo-control-height-touch-min);
    height: var(--uilo-control-height-touch-min);
  }

  .u-carousel__point {
    position: relative;
    width: var(--uilo-media-dot-size);
    height: var(--uilo-media-dot-size);
  }

  .u-carousel__point::after {
    position: absolute;
    inset: calc((var(--uilo-media-dot-size) - var(--uilo-control-height-touch-min)) / 2);
    content: '';
  }
}
</style>
