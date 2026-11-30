import { test, expect } from '@playwright/test';

test('customer route is separate and linked to the wallet workspace', async ({page})=>{
  await page.goto('/customer');
  await expect(page.getByRole('heading',{name:'Customer workspace'})).toBeVisible();
  await expect(page.getByRole('link',{name:'the FinCore wallet dashboard'})).toBeVisible();
});

test('operations route is separate and role-aware', async ({page})=>{
  await page.goto('/operations');
  await expect(page.getByRole('heading',{name:'Operations console'})).toBeVisible();
  await expect(page.getByRole('link',{name:'the role-aware dashboard'})).toBeVisible();
});
