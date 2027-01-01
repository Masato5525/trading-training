import {test,expect} from '@playwright/test';
test('市場環境と実践問題',async({page})=>{await page.goto('/');await page.getByRole('button',{name:'トレード画面',exact:true}).click();await page.getByRole('button',{name:'市場環境',exact:true}).click();await expect(page.locator('.index-grid button').filter({hasText:'日経平均'})).toBeVisible();await expect(page.getByText('セクター別ヒートマップ')).toBeVisible();await page.getByRole('button',{name:'スクイーズ',exact:true}).click();await expect(page.locator('.pattern-row button.active')).toHaveText('スクイーズ');await expect(page.locator('.market-explain strong')).toHaveText('市場環境');await page.getByRole('button',{name:'セクターとチャート指標も確認する',exact:true}).click();await expect(page.getByRole('status')).toContainText('正解');});



