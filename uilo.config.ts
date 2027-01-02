import { defineUiloConfig } from '@uilo/config/docs';
import { component } from '@uilo/config/rules';

export default defineUiloConfig({
  rules: component,
  docs: {
    package: {
      kind: 'component',
      name: 'UCarousel',
      slug: 'carousel',
      siteId: 'kit',
      sitePath: 'components/carousel',
      category: { 'zh-CN': '数据', 'en-US': 'Data' },
      since: '1.0.1',
      examplesOrder: ['BasicDemo', 'AutoplayDemo', 'PeekDemo', 'VerticalDemo', 'SlotDemo'],
      readmeBanner: {
        light: '/brand/uilo-kit-lockup.svg',
        dark: '/brand/uilo-kit-lockup-dark.svg',
        alt: 'Uilo Kit',
        width: 168,
      },
    },
  },
});
