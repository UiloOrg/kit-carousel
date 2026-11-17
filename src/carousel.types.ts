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
