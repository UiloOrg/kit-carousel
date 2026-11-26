# UCarousel Carousel

English | [简体中文](https://github.com/UiloOrg/kit-carousel/blob/main/README.zh-CN.md)

> Auto-generated. Edit TSDoc in the component `<script>` block, copy in `src/i18n/*.json`, or `uilo` in `package.json`, then run `pnpm docs:gen`.

Image carousel with autoplay, loop, indicators, arrows, hover pause and keyboard navigation; respects reduced motion.

- Category：Data Display
- Since：0.1.0
- Repository：[UiloOrg/kit-carousel](https://github.com/UiloOrg/kit-carousel)

## Install

```bash
pnpm add @uilo/kit-carousel
```

## Usage

```vue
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
      <h3 class="demo-item__title">Infinite loop</h3>
      <div class="demo-carousel">
        <UCarousel
          :items="items"
          autoplay
          :interval="2500"
          arrows
          indicators="number"
          :pause-on-hover="true"
        />
      </div>
      <p class="demo-note">
        Wraps seamlessly through cloned slides; drag to switch, hover pauses autoplay.
      </p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">Loop off</h3>
      <div class="demo-carousel">
        <UCarousel :items="items" :loop="false" arrows indicators="point" />
      </div>
      <p class="demo-note">Stops at the edges and renders no cloned slides.</p>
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
  width: 480px;
  max-width: 100%;
}

.demo-note {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
```

## Examples

- `BasicDemo.en-US.vue`: Carousel with autoplay
- `AutoplayDemo.en-US.vue`: Autoplay
- `PeekDemo.en-US.vue`: Peek and scale
- `VerticalDemo.en-US.vue`: Vertical carousel
- `SlotDemo.en-US.vue`: Custom slides (live cards)

## API

### Props

| Prop            | Type                 | Default   | Description                                                         |
| --------------- | -------------------- | --------- | ------------------------------------------------------------------- |
| `items`         | `CarouselItem[]`     | `—`       | Carousel items.                                                     |
| `index?`        | `number`             | `—`       | Current index.                                                      |
| `autoplay?`     | `boolean`            | `false`   | Whether to autoplay.                                                |
| `interval?`     | `number`             | `3000`    | Autoplay interval in milliseconds.                                  |
| `loop?`         | `boolean`            | `true`    | Whether to loop.                                                    |
| `vertical?`     | `boolean`            | `false`   | Whether to slide vertically; vertical mode requires a sized parent. |
| `duration?`     | `number`             | `300`     | Transition duration in milliseconds.                                |
| `touchable?`    | `boolean`            | `true`    | Whether dragging switches slides.                                   |
| `peek?`         | `number`             | `0`       | Percentage of neighbouring slides to reveal on both sides (0–40).   |
| `scale?`        | `number`             | `1`       | Scale of inactive slides (0.5–1).                                   |
| `indicators?`   | `CarouselIndicators` | `'point'` | Indicator type.                                                     |
| `arrows?`       | `boolean`            | `false`   | Whether to show arrows.                                             |
| `pauseOnHover?` | `boolean`            | `true`    | Whether hovering pauses autoplay.                                   |

### Events

| Event          | Payload           | Description                     |
| -------------- | ----------------- | ------------------------------- |
| `update:index` | `[index: number]` | Emitted when the index changes. |
| `change`       | `[index: number]` | Emitted when the index changes. |

### Exposed API

| Method | Type                      | Description                         |
| ------ | ------------------------- | ----------------------------------- |
| `next` | `(step?: number) => void` | Move by the given number of slides. |
| `prev` | `() => void`              | Go to the previous slide.           |
| `jump` | `(index: number) => void` | Jump to a specific index.           |

### Slots

| Slot   | Payload                                                                          | Description  |
| ------ | -------------------------------------------------------------------------------- | ------------ |
| `item` | `item: CarouselItem`<br>`index: number`<br>`active: boolean`<br>`clone: boolean` | Custom item. |

### Type definitions

#### `CarouselItem`

Carousel item: a URL or an object with alt text.

```ts
string | { src: string; alt?: string }
```

#### `CarouselIndicators`

Indicator type.

```ts
'point' | 'number' | 'none';
```
