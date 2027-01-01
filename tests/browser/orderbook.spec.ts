import {test,expect} from '@playwright/test';
test('板情報と歩み値の架空シナリオ操作',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'トレード画面',exact:true}).click();
 await page.getByRole('button',{name:'板情報',exact:true}).click();
 await expect(page.getByText('OVER')).toBeVisible();await expect(page.getByText('UNDER')).toBeVisible();await expect(page.getByText(/スプレッド/)).toBeVisible();
 await page.getByRole('button',{name:'板を消化',exact:true}).click();await expect(page.getByRole('status')).toContainText('消化');
 await page.getByRole('button',{name:'歩み値',exact:true}).click();await expect(page.getByText('09:00:12')).toBeVisible();await expect(page.getByText(/同じ架空シナリオ/)).toBeVisible();
});
