import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

import UCarousel from '../src/UCarousel.vue';

const items = ['a.png', 'b.png', 'c.png'];

describe('UCarousel', () => {
  it('渲染全部轮播项与指示器', () => {
    const wrapper = mount(UCarousel, { props: { items, indicators: 'number' } });
    expect(wrapper.findAll('.u-carousel__slide')).toHaveLength(3);
    expect(wrapper.find('.u-carousel__indicators').text()).toBe('1 / 3');
    expect(wrapper.attributes('aria-roledescription')).toBe('carousel');
  });

  it('键盘左右切换并循环', async () => {
    const wrapper = mount(UCarousel, { props: { items } });
    await wrapper.trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.emitted('change')?.[0]).toEqual([2]);
    await wrapper.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('change')?.[1]).toEqual([0]);
  });

  it('箭头切换', async () => {
    const wrapper = mount(UCarousel, { props: { items, arrows: true } });
    await wrapper.find('.u-carousel__arrow--next').trigger('click');
    expect(wrapper.emitted('change')?.[0]).toEqual([1]);
  });

  it('点击指示点切换', async () => {
    const wrapper = mount(UCarousel, { props: { items } });
    await wrapper.findAll('.u-carousel__point')[2]!.trigger('click');
    expect(wrapper.emitted('change')?.[0]).toEqual([2]);
  });

  it('自动播放按间隔前进', async () => {
    const wrapper = mount(UCarousel, { props: { items, autoplay: true, interval: 40 } });
    await vi.waitFor(() => {
      expect(wrapper.emitted('change')?.length ?? 0).toBeGreaterThan(0);
    });
  });

  it('悬停时暂停自动播放', async () => {
    const wrapper = mount(UCarousel, { props: { items, autoplay: true, interval: 40 } });
    await wrapper.trigger('mouseenter');
    const count = wrapper.emitted('change')?.length ?? 0;
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(wrapper.emitted('change')?.length ?? 0).toBe(count);
  });
});
