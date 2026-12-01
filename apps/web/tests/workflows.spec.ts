import { test, expect } from '@playwright/test';

test('customer route is clearly labeled navigation context', async ({page})=>{
  await page.goto('/customer');
  await expect(page.getByRole('heading',{name:'Customer workspace'})).toBeVisible();
  await expect(page.getByText(/navigation context, not a separate dashboard/i)).toBeVisible();
  await expect(page.getByRole('link',{name:'Open verified wallet workspace'})).toBeVisible();
});

test('operations route is clearly labeled navigation context', async ({page})=>{
  await page.goto('/operations');
  await expect(page.getByRole('heading',{name:'Operations console'})).toBeVisible();
  await expect(page.getByText(/navigation context, not a full operations dashboard/i)).toBeVisible();
  await expect(page.getByRole('link',{name:'Open verified operations workspace'})).toBeVisible();
});
