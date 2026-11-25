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
```

## Examples

- `BasicDemo.en-US.vue`: Carousel with autoplay

## API

### Props

| Prop            | Type                 | Default   | Description                        |
| --------------- | -------------------- | --------- | ---------------------------------- |
| `items`         | `CarouselItem[]`     | `—`       | Carousel items.                    |
| `index?`        | `number`             | `—`       | Current index.                     |
| `autoplay?`     | `boolean`            | `false`   | Whether to autoplay.               |
| `interval?`     | `number`             | `3000`    | Autoplay interval in milliseconds. |
| `loop?`         | `boolean`            | `true`    | Whether to loop.                   |
| `indicators?`   | `CarouselIndicators` | `'point'` | Indicator type.                    |
| `arrows?`       | `boolean`            | `false`   | Whether to show arrows.            |
| `pauseOnHover?` | `boolean`            | `true`    | Whether hovering pauses autoplay.  |

### Events

| Event          | Payload           | Description                     |
| -------------- | ----------------- | ------------------------------- |
| `update:index` | `[index: number]` | Emitted when the index changes. |
| `change`       | `[index: number]` | Emitted when the index changes. |

### Slots

| Slot   | Payload                                 | Description  |
| ------ | --------------------------------------- | ------------ |
| `item` | `item: CarouselItem`<br>`index: number` | Custom item. |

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
