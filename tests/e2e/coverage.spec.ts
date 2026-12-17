import { expect, test, type Locator } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

const centerOf = async (locator: Locator): Promise<{ x: number; y: number }> => {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error('轮播区域不可见，无法计算坐标');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const expectPoint = async (carousel: Locator, index: number): Promise<void> => {
  await expect(carousel.locator('.u-carousel__point').nth(index)).toHaveAttribute(
    'aria-current',
    'true',
  );
};

test('carousel：循环回绕、非循环边界与指示点跳转', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');

  const loop = page.locator('#carousel-loop .u-carousel');
  await expect(loop.locator('.u-carousel__slide')).toHaveCount(7);
  const next = loop.getByRole('button', { name: 'Next slide' });
  const prev = loop.getByRole('button', { name: 'Previous slide' });

  await next.click();
  await expectPoint(loop, 1);
  await next.click();
  await expectPoint(loop, 2);
  await next.click();
  await expectPoint(loop, 0);
  await expect(loop.locator('.u-carousel__slide.is-active')).not.toHaveClass(/is-clone/);
  await expect(loop.locator('.u-carousel__track')).not.toHaveClass(/is-instant/);

  await prev.click();
  await expectPoint(loop, 2);
  await expect(loop.locator('.u-carousel__slide.is-active')).not.toHaveClass(/is-clone/);
  await expect(loop.locator('.u-carousel__track')).not.toHaveClass(/is-instant/);

  await loop.locator('.u-carousel__point').nth(1).click();
  await expectPoint(loop, 1);
  await captureStep(page, testInfo, '01-carousel-loop', { selector: '#carousel-loop' });

  const nonLoop = page.locator('#carousel-nonloop .u-carousel');
  await expect(nonLoop.locator('.u-carousel__slide')).toHaveCount(3);
  const nonNext = nonLoop.getByRole('button', { name: 'Next slide' });
  const nonPrev = nonLoop.getByRole('button', { name: 'Previous slide' });
  await nonNext.click();
  await expectPoint(nonLoop, 1);
  await nonNext.click();
  await expectPoint(nonLoop, 2);
  await nonNext.click();
  await expectPoint(nonLoop, 2);
  await nonPrev.click();
  await expectPoint(nonLoop, 1);
  await nonLoop.locator('.u-carousel__point').nth(0).click();
  await expectPoint(nonLoop, 0);
  await nonPrev.click();
  await expectPoint(nonLoop, 0);
  await captureStep(page, testInfo, '02-carousel-nonloop', { selector: '#carousel-nonloop' });

  expect(errors).toEqual([]);
});

test('carousel：拖动、多指针、取消与禁拖', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');

  const nonLoop = page.locator('#carousel-nonloop .u-carousel');
  const center = await centerOf(nonLoop);

  await page.mouse.move(center.x, center.y);
  await nonLoop.evaluate((element) => {
    element.dispatchEvent(
      new PointerEvent('pointerup', { bubbles: true, pointerId: 55, clientX: 10, clientY: 10 }),
    );
    element.dispatchEvent(
      new PointerEvent('pointercancel', { bubbles: true, pointerId: 56, clientX: 10, clientY: 10 }),
    );
  });

  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  await nonLoop.evaluate((element) => {
    element.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerId: 77, clientX: 20, clientY: 20 }),
    );
  });
  await expect(nonLoop).not.toHaveClass(/is-dragging/);
  await nonLoop.evaluate((element) => {
    element.dispatchEvent(
      new PointerEvent('pointerup', { bubbles: true, pointerId: 77, clientX: 20, clientY: 20 }),
    );
  });
  await page.mouse.up();
  await expectPoint(nonLoop, 0);

  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  await page.mouse.move(center.x + 2, center.y);
  await page.mouse.up();
  await expectPoint(nonLoop, 0);

  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  await page.mouse.move(center.x + 100, center.y, { steps: 3 });
  await page.mouse.up();
  await expectPoint(nonLoop, 0);

  await nonLoop.evaluate((element) => {
    (element as unknown as { setPointerCapture: () => void }).setPointerCapture = () => {
      throw new Error('synthetic capture failure');
    };
  });
  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  await page.mouse.move(center.x - 80, center.y, { steps: 4 });
  await expect(nonLoop).toHaveClass(/is-dragging/);
  await page.mouse.up();
  await nonLoop.evaluate((element) => {
    Reflect.deleteProperty(element, 'setPointerCapture');
  });
  await expectPoint(nonLoop, 1);

  await nonLoop.locator('.u-carousel__point').nth(0).click();
  await expectPoint(nonLoop, 0);
  await nonLoop.locator('.u-carousel__point').nth(2).click();
  await expectPoint(nonLoop, 2);
  await page.mouse.move(center.x + 150, center.y);
  await page.mouse.down();
  await page.mouse.move(center.x - 50, center.y, { steps: 4 });
  await page.mouse.up();
  await expectPoint(nonLoop, 2);

  const staticCarousel = page.locator('#carousel-static .u-carousel');
  const staticCenter = await centerOf(staticCarousel);
  await page.mouse.move(staticCenter.x, staticCenter.y);
  await page.mouse.down();
  await page.mouse.move(staticCenter.x - 80, staticCenter.y, { steps: 3 });
  await page.mouse.up();
  await expectPoint(staticCarousel, 0);

  await page.evaluate(() => {
    const state = globalThis as typeof globalThis & { __carouselPointerId?: number };
    state.__carouselPointerId = undefined;
    document.addEventListener(
      'pointerdown',
      (event) => {
        state.__carouselPointerId = event.pointerId;
      },
      { capture: true, once: true },
    );
  });
  const cancelCenter = await centerOf(nonLoop);
  await page.mouse.move(cancelCenter.x, cancelCenter.y);
  await page.mouse.down();
  await expect(nonLoop).toHaveClass(/is-dragging/);
  const pointerId = await page.evaluate(() => {
    const state = globalThis as typeof globalThis & { __carouselPointerId?: number };
    return state.__carouselPointerId;
  });
  if (typeof pointerId !== 'number') throw new Error('未捕获到指针标识');
  await nonLoop.evaluate((element, id) => {
    element.dispatchEvent(
      new PointerEvent('pointercancel', { bubbles: true, pointerId: id, clientX: 60, clientY: 60 }),
    );
  }, pointerId);
  await expect(nonLoop).not.toHaveClass(/is-dragging/);
  await page.mouse.up();
  await expectPoint(nonLoop, 2);

  const vertical = page.locator('#vertical .u-carousel');
  const verticalCenter = await centerOf(vertical);
  await page.mouse.move(verticalCenter.x, verticalCenter.y);
  await page.mouse.down();
  await page.mouse.move(verticalCenter.x + 80, verticalCenter.y, { steps: 3 });
  await expect(vertical).not.toHaveClass(/is-dragging/);
  await page.mouse.up();

  await page.mouse.move(verticalCenter.x, verticalCenter.y);
  await page.mouse.down();
  await page.mouse.move(verticalCenter.x, verticalCenter.y + 80, { steps: 3 });
  await page.mouse.up();
  await expectPoint(vertical, 2);
  await expect(vertical.locator('.u-carousel__slide.is-active')).not.toHaveClass(/is-clone/);
  await expect(vertical.locator('.u-carousel__track')).not.toHaveClass(/is-instant/);

  await captureStep(page, testInfo, '03-carousel-drag', { selector: '#carousel-nonloop' });
  expect(errors).toEqual([]);
});

test('carousel：自动播放暂停与恢复', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');

  const paused = page.locator('#carousel-autoplay-pause .u-carousel');
  const continued = page.locator('#carousel-autoplay-continue .u-carousel');
  const indicator = (carousel: Locator): Locator => carousel.locator('.u-carousel__indicators');
  const textOf = async (carousel: Locator): Promise<string> =>
    ((await indicator(carousel).textContent()) ?? '').trim();

  await paused.hover();
  const pausedText = await textOf(paused);
  await continued.hover();
  await expect
    .poll(async () => textOf(paused), { timeout: 5000, message: '悬停结束后应恢复自动播放' })
    .not.toBe(pausedText);

  const continuedText = await textOf(continued);
  await expect
    .poll(async () => textOf(continued), { timeout: 5000, message: '关闭悬停暂停后应持续自动播放' })
    .not.toBe(continuedText);
  await page.mouse.move(2, 2);
  await captureStep(page, testInfo, '04-carousel-autoplay', { selector: '#carousel-autoplay' });

  expect(errors).toEqual([]);
});

test('carousel：受控索引、动态数据、rAF 回退与卸载', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');

  const scope = page.locator('#carousel-coverage');
  const dynamic = page.locator('#carousel-dynamic');
  const carousel = dynamic.locator('.u-carousel');
  await expect(carousel.locator('.u-carousel__slide')).toHaveCount(7);

  await scope.locator('#carousel-set-index').click();
  await expectPoint(carousel, 2);
  await scope.locator('#carousel-clear-index').click();
  await expectPoint(carousel, 2);

  await page.evaluate(() => {
    const state = globalThis as typeof globalThis & {
      __savedRequestAnimationFrame?: typeof requestAnimationFrame;
    };
    state.__savedRequestAnimationFrame = window.requestAnimationFrame;
    const windowWithFrame = window as unknown as {
      requestAnimationFrame: typeof requestAnimationFrame;
    };
    windowWithFrame.requestAnimationFrame = undefined as unknown as typeof requestAnimationFrame;
  });
  await scope.locator('#carousel-toggle-loop').click();
  await expect(carousel.locator('.u-carousel__slide')).toHaveCount(3);
  await expect(carousel.locator('.u-carousel__track')).not.toHaveClass(/is-instant/);
  await page.evaluate(() => {
    const state = globalThis as typeof globalThis & {
      __savedRequestAnimationFrame?: typeof requestAnimationFrame;
    };
    if (state.__savedRequestAnimationFrame) {
      window.requestAnimationFrame = state.__savedRequestAnimationFrame;
    }
    delete state.__savedRequestAnimationFrame;
  });

  await scope.locator('#carousel-toggle-loop').click();
  await expect(carousel.locator('.u-carousel__slide')).toHaveCount(7);
  await expect(carousel.locator('.u-carousel__track')).not.toHaveClass(/is-instant/);

  await scope.locator('#carousel-add-item').click();
  await expect(carousel.locator('.u-carousel__slide')).toHaveCount(8);
  await scope.locator('#carousel-remove-item').click();
  await expect(carousel.locator('.u-carousel__slide')).toHaveCount(7);
  await expect(carousel.locator('.u-carousel__track')).not.toHaveClass(/is-instant/);

  await scope.locator('#carousel-toggle-show').click();
  await expect(dynamic.locator('.u-carousel')).toHaveCount(0);
  await scope.locator('#carousel-toggle-show').click();
  await expect(dynamic.locator('.u-carousel')).toHaveCount(1);

  await scope.locator('#carousel-single-next').click();
  await expect(scope.locator('#carousel-single .u-carousel__slide')).toHaveCount(1);

  await captureStep(page, testInfo, '05-carousel-dynamic', { selector: '#carousel-coverage' });
  expect(errors).toEqual([]);
});
