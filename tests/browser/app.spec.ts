import {test,expect} from '@playwright/test';
test('中断後に再開と新規開始を選べる・キャンセルと履歴保持',async({page})=>{
 await page.goto('/');await expect(page.getByRole('heading',{name:'今日も、判断力を育てよう。'})).toBeVisible();
 await page.getByRole('button',{name:'学習する',exact:true}).click();
 await page.getByRole('combobox',{name:'学習モード',exact:true}).selectOption('test');
 await page.getByRole('button',{name:'この条件で始める'}).click();
 await page.getByRole('radio').first().check();await page.getByRole('button',{name:'回答を確定する'}).click();
 await expect(page.getByText('✓ 回答を保存しました', {exact:false})).toBeVisible();
 await page.getByRole('button',{name:'中断してホームへ'}).click();
 await page.getByRole('button',{name:'学習する',exact:true}).click();
 await expect(page.getByRole('button',{name:'続きから再開',exact:true})).toBeVisible();
 await page.getByRole('combobox',{name:'学習モード',exact:true}).selectOption('random');
 await page.getByRole('combobox',{name:'問題数',exact:true}).selectOption('5');
 page.once('dialog',dialog=>dialog.dismiss());await page.getByRole('button',{name:'新たに始める',exact:true}).click();
 await expect(page.getByRole('heading',{name:'学習を組み立てる'})).toBeVisible();
 await page.getByRole('button',{name:'続きから再開',exact:true}).click();
 await expect(page.getByRole('button',{name:'次の問題へ'})).toBeVisible();
 await page.getByRole('button',{name:'中断してホームへ'}).click();
 await page.getByRole('button',{name:'学習する',exact:true}).click();
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'新たに始める',exact:true}).click();
 await expect(page.getByRole('heading',{name:'問題 1 / 5',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'回答を確定する'})).toBeDisabled();
 await page.reload();await page.getByRole('button',{name:'続きから再開',exact:true}).click();
 await expect(page.getByRole('heading',{name:'問題 1 / 5',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'成績・履歴',exact:true}).click();
 await expect(page.locator('.metrics').getByText('1 回',{exact:true})).toBeVisible();
});
test('ホーム表示・外部送信なし・画面記録',async({page},testInfo)=>{
 const external:string[]=[];const errors:string[]=[];
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('data:'))external.push(r.url())});page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.getByRole('heading',{name:'今日も、判断力を育てよう。'})).toBeVisible();await page.screenshot({path:`docs/screenshots/home-${testInfo.project.name}.png`,fullPage:testInfo.project.name==='mobile'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);expect(external).toEqual([]);
});
test('通常学習・不足件数・中断再開・正誤解説・結果・履歴',async({page})=>{
 await page.goto('/');await expect(page.getByRole('heading',{name:'今日も、判断力を育てよう。'})).toBeVisible();
 await page.getByRole('button',{name:'学習する',exact:true}).click();await page.getByRole('combobox',{name:'問題数',exact:true}).selectOption('5');await page.getByRole('group',{name:'ジャンル'}).getByText('投資心理',{exact:true}).click();await expect(page.getByText('対象 3 問')).toBeVisible();await page.getByRole('button',{name:'この条件で始める'}).click();
 await expect(page.getByText('対象は3問のため、全3問を出題します。')).toBeVisible();await expect(page.getByRole('button',{name:'回答を確定する'})).toBeDisabled();
 const prompt=await page.locator('.question h2').first().textContent();const order=await page.locator('.option').allTextContents();await page.getByRole('radio').first().check();await page.getByRole('button',{name:'回答を確定する'}).click();await expect(page.getByRole('region',{name:'解説'})).toBeVisible();await page.reload();await page.getByRole('button',{name:'続きから再開'}).click();expect(await page.locator('.question h2').first().textContent()).toBe(prompt);expect(await page.locator('.option').allTextContents()).toEqual(order);await expect(page.getByRole('button',{name:'回答を確定する'})).toHaveCount(0);
 await page.getByRole('button',{name:'次の問題へ'}).click();for(let i=0;i<2;i++){await expect(page.getByRole('heading',{name:'問題 '+(i+2)+' / 3',exact:true})).toBeVisible();await page.getByRole('radio').first().check();await page.getByRole('button',{name:'回答を確定する'}).click();await page.getByRole('button',{name:i===1?'結果を見る':'次の問題へ'}).click()}
 await expect(page.getByRole('heading',{name:'おつかれさまでした。'})).toBeVisible();await expect(page.locator('details')).toHaveCount(3);await page.getByRole('button',{name:'成績・履歴',exact:true}).click();await expect(page.locator('.metrics').getByText('3 回',{exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('テストは終了まで解説を表示しない・オフラインで再開保存',async({page,context})=>{
 await page.goto('/');await page.getByRole('button',{name:'学習する',exact:true}).click();await page.getByLabel('学習モード').selectOption('test');await expect(page.getByRole('combobox',{name:'問題数',exact:true})).toHaveValue('20');await page.getByRole('combobox',{name:'問題数',exact:true}).selectOption('5');await page.getByRole('button',{name:'この条件で始める'}).click();
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await page.getByRole('button',{name:'続きから再開'}).click();await context.setOffline(true);await page.reload();await page.getByRole('button',{name:'続きから再開'}).click();for(let i=0;i<5;i++){await expect(page.getByRole('heading',{name:'問題 '+(i+1)+' / 5',exact:true})).toBeVisible();await page.getByRole('radio').first().check();await page.getByRole('button',{name:'回答を確定する'}).click();await expect(page.getByRole('region',{name:'解説'})).toHaveCount(0);await page.getByRole('button',{name:i===4?'結果を見る':'次の問題へ'}).click()}
 await expect(page.getByRole('heading',{name:'おつかれさまでした。'})).toBeVisible();await page.locator('summary').first().click();await expect(page.getByRole('region',{name:'解説'}).first()).toBeVisible();await context.setOffline(false);
});
