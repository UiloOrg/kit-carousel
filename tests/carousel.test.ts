import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

import { UCarousel } from '../src';

const items = ['a.png', 'b.png', 'c.png'];

const firePointer = (element: Element, type: string, x: number, y: number): void => {
  element.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }));
};

const firePointerWithId = (
  element: Element,
  type: string,
  position: { x: number; y: number },
  pointerId: number,
): void => {
  const event = new MouseEvent(type, {
    clientX: position.x,
    clientY: position.y,
    bubbles: true,
  });
  Object.defineProperty(event, 'pointerId', { value: pointerId });
  element.dispatchEvent(event);
};

describe('UCarousel', () => {
  it('渲染全部轮播项、循环克隆与指示器', () => {
    const wrapper = mount(UCarousel, { props: { items, indicators: 'number' } });
    expect(wrapper.findAll('.u-carousel__slide:not(.is-clone)')).toHaveLength(3);
    expect(wrapper.findAll('.u-carousel__slide.is-clone')).toHaveLength(4);
    expect(wrapper.find('.u-carousel__indicators').text()).toBe('1 / 3');
    expect(wrapper.attributes('aria-roledescription')).toBe('carousel');
  });

  it('首尾切换通过克隆滑入并无缝复位', async () => {
    const wrapper = mount(UCarousel, { props: { items, arrows: true } });
    const track = wrapper.find('.u-carousel__track');
    expect(track.attributes('style')).toContain('calc(-200% + 0px)');

    await wrapper.findAll('.u-carousel__point')[2]!.trigger('click');
    expect(track.attributes('style')).toContain('calc(-400% + 0px)');

    await wrapper.find('.u-carousel__arrow--next').trigger('click');
    expect(wrapper.emitted('change')?.at(-1)).toEqual([0]);
    expect(track.attributes('style')).toContain('calc(-500% + 0px)');

    await track.trigger('transitionend');
    expect(track.attributes('style')).toContain('calc(-200% + 0px)');

    await wrapper.find('.u-carousel__arrow--prev').trigger('click');
    expect(wrapper.emitted('change')?.at(-1)).toEqual([2]);
    expect(track.attributes('style')).toContain('calc(-100% + 0px)');

    await track.trigger('transitionend');
    expect(track.attributes('style')).toContain('calc(-400% + 0px)');
  });

  it('拖动超过阈值切换，未超过回弹', async () => {
    const wrapper = mount(UCarousel, { props: { items } });
    firePointer(wrapper.element, 'pointerdown', 200, 50);
    firePointer(wrapper.element, 'pointermove', 185, 50);
    firePointer(wrapper.element, 'pointerup', 185, 50);
    await nextTick();
    expect(wrapper.emitted('change')).toBeUndefined();

    firePointer(wrapper.element, 'pointerdown', 200, 50);
    firePointer(wrapper.element, 'pointermove', 100, 50);
    firePointer(wrapper.element, 'pointerup', 100, 50);
    await nextTick();
    expect(wrapper.emitted('change')?.[0]).toEqual([1]);
  });

  it('纵向轮播使用 translateY 并支持上下拖动', async () => {
    const wrapper = mount(UCarousel, { props: { items, vertical: true, duration: 500 } });
    const track = wrapper.find('.u-carousel__track');
    expect(wrapper.find('.u-carousel').classes()).toContain('u-carousel--vertical');
    expect(track.attributes('style')).toContain('translateY(calc(-200% + 0px))');
    expect(track.attributes('style')).toContain('transition-duration: 500ms');

    firePointer(wrapper.element, 'pointerdown', 50, 200);
    firePointer(wrapper.element, 'pointermove', 50, 100);
    firePointer(wrapper.element, 'pointerup', 50, 100);
    await nextTick();
    expect(wrapper.emitted('change')?.[0]).toEqual([1]);
  });

  it('peek 露出相邻图片并缩放非当前项', () => {
    const wrapper = mount(UCarousel, { props: { items, peek: 10, scale: 0.8 } });
    const style = wrapper.attributes('style') ?? '';
    expect(style).toContain('--u-carousel-slide-size: 80%');
    expect(style).toContain('--u-carousel-scale: 0.8');
    expect(wrapper.find('.u-carousel__track').attributes('style')).toContain('calc(-150% + 0px)');
    const active = wrapper
      .findAll('.u-carousel__slide:not(.is-clone)')
      .filter((slide) => slide.classes().includes('is-active'));
    expect(active).toHaveLength(1);
  });

  it('peek 与 scale 在首尾切换前后保持两侧邻居一致', async () => {
    const wrapper = mount(UCarousel, {
      props: { items, peek: 12, scale: 0.86, arrows: true },
    });
    const track = wrapper.find('.u-carousel__track');
    const neighbors = (): { left?: string; right?: string; active: number } => {
      const slides = wrapper.findAll('.u-carousel__slide');
      const activeIndex = slides.findIndex((slide) => slide.classes().includes('is-active'));
      const src = (index: number): string | undefined =>
        slides[index]?.find('img').attributes('src');
      return {
        left: src(activeIndex - 1),
        right: src(activeIndex + 1),
        active: slides.filter((slide) => slide.classes().includes('is-active')).length,
      };
    };

    expect(neighbors()).toEqual({ left: 'c.png', right: 'b.png', active: 1 });

    await wrapper.find('.u-carousel__arrow--prev').trigger('click');
    const duringWrap = neighbors();
    expect(duringWrap).toEqual({ left: 'b.png', right: 'a.png', active: 1 });
    expect(track.attributes('style')).toContain('calc(-64% + 0px)');

    await track.trigger('transitionend');
    expect(neighbors()).toEqual(duringWrap);
    expect(track.attributes('style')).toContain('calc(-292% + 0px)');
  });

  it('子元素 transitionend 不提前触发复位', async () => {
    const wrapper = mount(UCarousel, { props: { items, arrows: true, peek: 10 } });
    const track = wrapper.find('.u-carousel__track');

    await wrapper.findAll('.u-carousel__point')[2]!.trigger('click');
    await wrapper.find('.u-carousel__arrow--next').trigger('click');
    const duringWrap = track.attributes('style');
    expect(duringWrap).toContain('calc(-390% + 0px)');

    wrapper
      .findAll('.u-carousel__slide')[0]!
      .element.dispatchEvent(new Event('transitionend', { bubbles: true }));
    await nextTick();
    expect(track.attributes('style')).toBe(duringWrap);

    await track.trigger('transitionend');
    expect(track.attributes('style')).toContain('calc(-150% + 0px)');
  });

  it('关闭循环时不渲染克隆并限制边界', async () => {
    const wrapper = mount(UCarousel, { props: { items, loop: false, arrows: true } });
    expect(wrapper.findAll('.u-carousel__slide')).toHaveLength(3);
    await wrapper.find('.u-carousel__arrow--prev').trigger('click');
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('键盘左右切换并循环', async () => {
    const wrapper = mount(UCarousel, { props: { items } });
    await wrapper.trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.emitted('change')?.[0]).toEqual([2]);
    await wrapper.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('change')?.[1]).toEqual([0]);
  });

  it('纵向轮播使用上下方向键', async () => {
    const wrapper = mount(UCarousel, { props: { items, vertical: true } });
    await wrapper.trigger('keydown', { key: 'ArrowUp' });
    expect(wrapper.emitted('change')?.[0]).toEqual([2]);
    await wrapper.trigger('keydown', { key: 'ArrowDown' });
    expect(wrapper.emitted('change')?.[1]).toEqual([0]);
    await wrapper.trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.emitted('change')).toHaveLength(2);
  });

  it('暴露区域与箭头可访问名称', () => {
    const wrapper = mount(UCarousel, {
      props: {
        items,
        arrows: true,
        label: '推荐内容',
        prevLabel: '上一张',
        nextLabel: '下一张',
      },
    });
    expect(wrapper.attributes('aria-label')).toBe('推荐内容');
    expect(wrapper.find('.u-carousel__arrow--prev').attributes('aria-label')).toBe('上一张');
    expect(wrapper.find('.u-carousel__arrow--next').attributes('aria-label')).toBe('下一张');
    expect(wrapper.findAll('.u-carousel__point')[0]!.attributes('aria-current')).toBe('true');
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

  it('关闭循环时可向前切换且到达末项后不再变化', async () => {
    const wrapper = mount(UCarousel, { props: { items, loop: false } });
    await wrapper.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('update:index')?.[0]).toEqual([1]);
    expect(wrapper.emitted('change')?.[0]).toEqual([1]);
    expect(wrapper.find('.u-carousel__track').attributes('style')).toContain('calc(-100% + 0px)');

    await wrapper.trigger('keydown', { key: 'ArrowRight' });
    await wrapper.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('change')).toHaveLength(2);
    expect(wrapper.find('.u-carousel__track').attributes('style')).toContain('calc(-200% + 0px)');
  });

  it('关闭循环时边界拖动按阻尼显示且不越界切换', async () => {
    const wrapper = mount(UCarousel, { props: { items, loop: false } });
    firePointer(wrapper.element, 'pointerdown', 100, 100);
    firePointer(wrapper.element, 'pointermove', 180, 100);
    await nextTick();
    expect(wrapper.find('.u-carousel__track').attributes('style')).toContain('28px');

    firePointer(wrapper.element, 'pointerup', 180, 100);
    await nextTick();
    expect(wrapper.emitted('change')).toBeUndefined();
    expect(wrapper.find('.u-carousel__track').attributes('style')).not.toContain('28px');
  });

  it('多指按下时取消拖动', async () => {
    const wrapper = mount(UCarousel, { props: { items } });
    firePointerWithId(wrapper.element, 'pointerdown', { x: 100, y: 100 }, 1);
    await nextTick();
    expect(wrapper.classes()).toContain('is-dragging');

    firePointerWithId(wrapper.element, 'pointerdown', { x: 120, y: 100 }, 2);
    await nextTick();
    expect(wrapper.classes()).not.toContain('is-dragging');
    firePointerWithId(wrapper.element, 'pointerup', { x: 120, y: 100 }, 2);
    firePointerWithId(wrapper.element, 'pointerup', { x: 100, y: 100 }, 1);
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('拖动方向与轮播轴向不一致时取消拖动', async () => {
    const wrapper = mount(UCarousel, { props: { items } });
    firePointer(wrapper.element, 'pointerdown', 200, 100);
    firePointer(wrapper.element, 'pointermove', 200, 140);
    await nextTick();
    expect(wrapper.classes()).not.toContain('is-dragging');

    firePointer(wrapper.element, 'pointermove', 120, 100);
    firePointer(wrapper.element, 'pointerup', 120, 100);
    await nextTick();
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('pointercancel 清理拖动状态', async () => {
    const wrapper = mount(UCarousel, { props: { items } });
    firePointerWithId(wrapper.element, 'pointercancel', { x: 0, y: 0 }, 9);
    firePointerWithId(wrapper.element, 'pointerdown', { x: 100, y: 100 }, 1);
    firePointerWithId(wrapper.element, 'pointermove', { x: 20, y: 100 }, 1);
    await nextTick();
    expect(wrapper.classes()).toContain('is-dragging');

    firePointerWithId(wrapper.element, 'pointercancel', { x: 20, y: 100 }, 1);
    await nextTick();
    expect(wrapper.classes()).not.toContain('is-dragging');
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('拖动切换后抑制一次点击', async () => {
    const wrapper = mount(UCarousel, { props: { items } });
    const host = document.createElement('div');
    host.appendChild(wrapper.element);
    const clicks = vi.fn();
    host.addEventListener('click', clicks);

    firePointer(wrapper.element, 'pointerdown', 200, 100);
    firePointer(wrapper.element, 'pointermove', 100, 100);
    firePointer(wrapper.element, 'pointerup', 100, 100);

    wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(clicks).not.toHaveBeenCalled();
    wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(clicks).toHaveBeenCalledTimes(1);
    await nextTick();
    expect(wrapper.emitted('change')?.[0]).toEqual([1]);
  });

  it('受控索引变化同步轨道位置并忽略复位期间的同步', async () => {
    const wrapper = mount(UCarousel, { props: { items, index: 0, arrows: true } });
    const track = wrapper.find('.u-carousel__track');
    await wrapper.setProps({ index: 2 });
    expect(track.attributes('style')).toContain('calc(-400% + 0px)');
    await wrapper.setProps({ index: 0 });
    expect(track.attributes('style')).toContain('calc(-200% + 0px)');
    await wrapper.setProps({ index: undefined });
    expect(track.attributes('style')).toContain('calc(-200% + 0px)');
    wrapper.unmount();

    const wrapping = mount(UCarousel, { props: { items, arrows: true } });
    const wrappingTrack = wrapping.find('.u-carousel__track');
    await wrapping.find('.u-carousel__arrow--prev').trigger('click');
    const during = wrappingTrack.attributes('style');
    expect(during).toContain('calc(-100% + 0px)');

    await wrapping.setProps({ index: 2 });
    expect(wrappingTrack.attributes('style')).toBe(during);
    await wrappingTrack.trigger('transitionend');
    expect(wrappingTrack.attributes('style')).toContain('calc(-400% + 0px)');
    await vi.waitFor(() => {
      expect(wrappingTrack.classes()).not.toContain('is-instant');
    });
    wrapping.unmount();
  });

  it('列表数量或循环模式变化时立即定位并支持无 requestAnimationFrame 回退', async () => {
    const wrapper = mount(UCarousel, { props: { items, arrows: true } });
    const track = wrapper.find('.u-carousel__track');
    vi.stubGlobal('requestAnimationFrame', undefined);
    try {
      await wrapper.setProps({ items: [...items, 'd.png'] });
      expect(track.classes()).toContain('is-instant');
    } finally {
      vi.unstubAllGlobals();
    }
    await vi.waitFor(() => {
      expect(track.classes()).not.toContain('is-instant');
    });

    await wrapper.setProps({ loop: false });
    expect(wrapper.findAll('.u-carousel__slide')).toHaveLength(4);
    await vi.waitFor(() => {
      expect(track.classes()).not.toContain('is-instant');
    });
    wrapper.unmount();
  });
});

describe('UCarousel autoplay', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('自动切换并在悬停时暂停', async () => {
    vi.useFakeTimers();
    const wrapper = mount(UCarousel, {
      props: { items, autoplay: true, interval: 1000, pauseOnHover: true },
    });
    vi.advanceTimersByTime(1000);
    await nextTick();
    expect(wrapper.emitted('change')?.at(-1)).toEqual([1]);

    await wrapper.trigger('mouseenter');
    vi.advanceTimersByTime(3000);
    await nextTick();
    expect(wrapper.emitted('change')).toHaveLength(1);

    await wrapper.trigger('mouseleave');
    vi.advanceTimersByTime(1000);
    await nextTick();
    expect(wrapper.emitted('change')?.at(-1)).toEqual([2]);
    wrapper.unmount();
  });

  it('关闭 pauseOnHover 时悬停继续切换', async () => {
    vi.useFakeTimers();
    const wrapper = mount(UCarousel, {
      props: { items, autoplay: true, interval: 1000, pauseOnHover: false },
    });
    await wrapper.trigger('mouseenter');
    vi.advanceTimersByTime(2000);
    await nextTick();
    expect(wrapper.emitted('change')?.at(-1)).toEqual([2]);
    wrapper.unmount();
  });
});
