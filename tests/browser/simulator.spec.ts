import {test,expect} from '@playwright/test';
test('シミュレーター各機能の導線と操作',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'シミュレーター',exact:true}).click();
 await expect(page.getByRole('heading',{name:'シミュレーター',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'テクニカル指標',exact:true}).click();
 await expect(page.getByRole('heading',{name:'テクニカル指標シミュレーター',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'RCI',exact:true}).click();
 await expect(page.getByText('RCIの目盛りはどの範囲ですか？')).toBeVisible();
 await page.getByRole('slider').fill('14');
 await page.getByRole('button',{name:'説明を見る',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('正解');
 await page.getByRole('button',{name:'ローソク足',exact:true}).click();
 await page.getByRole('slider').first().fill('3000');
 await expect(page.getByRole('img',{name:'4本値が整合したローソク足'}).getByText('始値 3000円')).toBeVisible();
});
