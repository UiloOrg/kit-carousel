# UCarousel 轮播

[English](https://github.com/UiloOrg/kit-carousel/blob/main/README.md) | 简体中文

> 自动生成，请修改组件 `<script>` 块的 TSDoc、`src/i18n/*.json` 文案或 `package.json` 的 `uilo` 后运行 `pnpm docs:gen`。

图片轮播：自动播放、循环、指示器、箭头、悬停暂停与键盘切换，尊重减少动画偏好。

- 分类：数据展示
- 起始版本：0.1.0
- 仓库：[UiloOrg/kit-carousel](https://github.com/UiloOrg/kit-carousel)

## 安装

```bash
pnpm add @uilo/kit-carousel
```

## 使用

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

## 示例

- `BasicDemo.vue`：基础用法

## API

### 属性

| 属性            | 类型                 | 默认值    | 说明                     |
| --------------- | -------------------- | --------- | ------------------------ |
| `items`         | `CarouselItem[]`     | `—`       | 轮播项。                 |
| `index?`        | `number`             | `—`       | 当前索引。               |
| `autoplay?`     | `boolean`            | `false`   | 是否自动播放。           |
| `interval?`     | `number`             | `3000`    | 自动播放间隔（毫秒）。   |
| `loop?`         | `boolean`            | `true`    | 是否循环。               |
| `indicators?`   | `CarouselIndicators` | `'point'` | 指示器形态。             |
| `arrows?`       | `boolean`            | `false`   | 是否显示左右箭头。       |
| `pauseOnHover?` | `boolean`            | `true`    | 悬停时是否暂停自动播放。 |

### 事件

| 事件           | 参数              | 说明       |
| -------------- | ----------------- | ---------- |
| `update:index` | `[index: number]` | 索引变化。 |
| `change`       | `[index: number]` | 索引变化。 |

### 插槽

| 插槽   | 参数                                    | 说明           |
| ------ | --------------------------------------- | -------------- |
| `item` | `item: CarouselItem`<br>`index: number` | 自定义轮播项。 |

### 类型定义

#### `CarouselItem`

轮播项：图片地址或带替代文本的对象。

```ts
string | { src: string; alt?: string }
```

#### `CarouselIndicators`

指示器形态。

```ts
'point' | 'number' | 'none';
```
