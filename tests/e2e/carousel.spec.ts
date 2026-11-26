import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('carousel：渲染与切换', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');

  const carousel = page.locator('.u-carousel').first();
  await expect(carousel).toBeVisible();
  await expect(carousel.locator('.u-carousel__slide:not(.is-clone)')).toHaveCount(3);
  await captureStep(page, testInfo, '01-entry');

  await carousel.locator('.u-carousel__arrow--next').click();
  await expect(carousel.locator('.u-carousel__indicators')).toContainText('2 / 3');
  await captureStep(page, testInfo, '02-result');
  expect(errors).toEqual([]);
});
