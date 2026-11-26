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
        />
      </div>
      <p class="demo-note">首尾切换通过克隆项无缝衔接，支持拖动；悬停时暂停自动播放。</p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">关闭循环</h3>
      <div class="demo-carousel">
        <UCarousel :items="items" :loop="false" arrows indicators="point" />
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

## 示例

- `BasicDemo.vue`：基础用法
- `AutoplayDemo.vue`：自动轮播
- `PeekDemo.vue`：侧边露出与缩放
- `VerticalDemo.vue`：纵向轮播
- `SlotDemo.vue`：自定义内容（直播卡片）

## API

### 属性

| 属性            | 类型                 | 默认值    | 说明                                     |
| --------------- | -------------------- | --------- | ---------------------------------------- |
| `items`         | `CarouselItem[]`     | `—`       | 轮播项。                                 |
| `index?`        | `number`             | `—`       | 当前索引。                               |
| `autoplay?`     | `boolean`            | `false`   | 是否自动播放。                           |
| `interval?`     | `number`             | `3000`    | 自动播放间隔（毫秒）。                   |
| `loop?`         | `boolean`            | `true`    | 是否循环。                               |
| `vertical?`     | `boolean`            | `false`   | 是否纵向轮播；纵向模式需父容器给定高度。 |
| `duration?`     | `number`             | `300`     | 切换动画时长（毫秒）。                   |
| `touchable?`    | `boolean`            | `true`    | 是否允许拖动切换。                       |
| `peek?`         | `number`             | `0`       | 前后相邻图片露出的范围（百分比，0–40）。 |
| `scale?`        | `number`             | `1`       | 非当前图片的缩放比例（0.5–1）。          |
| `indicators?`   | `CarouselIndicators` | `'point'` | 指示器形态。                             |
| `arrows?`       | `boolean`            | `false`   | 是否显示左右箭头。                       |
| `pauseOnHover?` | `boolean`            | `true`    | 悬停时是否暂停自动播放。                 |

### 事件

| 事件           | 参数              | 说明       |
| -------------- | ----------------- | ---------- |
| `update:index` | `[index: number]` | 索引变化。 |
| `change`       | `[index: number]` | 索引变化。 |

### 实例方法

| 方法   | 类型                      | 说明                 |
| ------ | ------------------------- | -------------------- |
| `next` | `(step?: number) => void` | 前进或后退指定步数。 |
| `prev` | `() => void`              | 上一张。             |
| `jump` | `(index: number) => void` | 跳到指定索引。       |

### 插槽

| 插槽   | 参数                                                                             | 说明           |
| ------ | -------------------------------------------------------------------------------- | -------------- |
| `item` | `item: CarouselItem`<br>`index: number`<br>`active: boolean`<br>`clone: boolean` | 自定义轮播项。 |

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
