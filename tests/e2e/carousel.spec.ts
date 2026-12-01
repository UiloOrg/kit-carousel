import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('carousel：循环、标签、纵向键盘、自定义与缩放', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#app > *')).not.toHaveCount(0);

  const basic = page.locator('#basic .u-carousel').first();
  await expect(basic).toHaveAttribute('aria-label', '推荐图片');
  await expect(basic.getByRole('button', { name: '上一张' })).toHaveCount(1);
  await expect(basic.getByRole('button', { name: '下一张' })).toHaveCount(1);
  const points = page.locator('#basic .u-carousel').nth(1);
  await expect(points.locator('.u-carousel__point[aria-current="true"]')).toHaveCount(1);
  await basic.hover();
  await basic.getByRole('button', { name: '下一张' }).click();
  await expect(basic.locator('.u-carousel__indicators')).toContainText('2 / 3');
  await captureStep(page, testInfo, '01-basic');

  const vertical = page.locator('#vertical .u-carousel');
  await expect(vertical).toHaveClass(/u-carousel--vertical/);
  await vertical.focus();
  await vertical.press('ArrowDown');
  await expect(vertical.locator('.u-carousel__point.is-active')).toHaveAttribute(
    'aria-current',
    'true',
  );
  await captureStep(page, testInfo, '02-vertical');

  const slot = page.locator('#slot .u-carousel');
  await expect(
    slot.locator('.u-carousel__slide:not(.is-clone)').getByText('桌面端发布会'),
  ).toHaveCount(1);
  await expect(slot.locator('.u-carousel__slide:not(.is-clone)')).toHaveCount(3);
  await captureStep(page, testInfo, '03-slot');

  const peek = page.locator('#peek .u-carousel').first();
  await expect(peek).toHaveAttribute('style', /--u-carousel-slide-size: 76%/);
  await expect(peek).toHaveAttribute('style', /--u-carousel-scale: 1/);
  await expect(peek.locator('.u-carousel__slide')).toHaveCount(7);
  await captureStep(page, testInfo, '04-peek');

  expect(errors).toEqual([]);
});
