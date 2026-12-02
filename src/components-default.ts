import type {
  Props as UCarouselProps,
  Emits as UCarouselEmits,
  Slots as UCarouselSlots,
} from './UCarousel.vue';
import type { UiloComponentDefault } from '@uilo/kit-config';

declare module '@uilo/kit-config' {
  interface UiloComponentDefaults {
    UCarousel?: UiloComponentDefault<UCarouselProps, UCarouselEmits, UCarouselSlots>;
  }
}
