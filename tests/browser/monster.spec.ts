import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import type {Material} from '../../src/domain/types';
const demo=JSON.parse(readFileSync('public/demo-material.json','utf8')) as Material;
demo.questions.push(...JSON.parse(readFileSync('public/visual-material.json','utf8')).questions);
demo.questions.push(...JSON.parse(readFileSync('public/stock-study-questions-100.json','utf8')).questions);

test('正解で成長・再読み込み保持・テスト中は非公開・Lv3で進化',async({page},testInfo)=>{
  await page.goto('/');
  const panel=page.getByRole('region',{name:'モンスターの成長'});
  await expect(panel.getByText('Lv. 1',{exact:true})).toBeVisible();
  for(const mode of ['random','test']) {
    await page.getByRole('button',{name:'学習する',exact:true}).click();
    await page.getByRole('combobox',{name:'学習モード',exact:true}).selectOption(mode);
    await page.getByRole('combobox',{name:'問題数',exact:true}).selectOption('5');
    await page.getByRole('button',{name:'この条件で始める'}).click();
    for(let i=0;i<5;i++) {
      await expect(page.getByRole('heading',{name:`問題 ${i+1} / 5`,exact:true})).toBeVisible();
      const prompt=await page.locator('.question h2').first().textContent();
      const question=demo.questions.find(q=>q.prompt.trim()===prompt?.trim())!;
      const correct=question.options.find(o=>o.id===question.correctOptionId)!;
      const options=page.locator('.option');let answerRadio;for(let j=0;j<await options.count();j++){const label=(await options.nth(j).locator('span').last().textContent())?.trim();if(label===correct.text){answerRadio=options.nth(j).locator('input[type=radio]');break}}if(!answerRadio)throw new Error('正答の表示選択肢が見つかりません');await answerRadio.check();await expect(answerRadio).toBeChecked();
      await page.getByRole('button',{name:'回答を確定する',exact:true}).click();
      if(mode==='test') {
        await expect(page.locator('.monster-reward')).toHaveCount(0);
        if(i===0){
          await page.getByRole('button',{name:'中断してホームへ',exact:true}).click();
          await expect(panel.getByText('Lv. 2',{exact:true})).toBeVisible();
          await expect(panel.getByText('合計 50 EXP',{exact:true})).toBeVisible();
          await expect(panel.getByText('テスト中の経験値は結果発表まで非表示です。ここには開始前の成長を表示しています。')).toBeVisible();
          await page.getByRole('button',{name:'続きから再開',exact:true}).click();
        }
      }else await expect(page.locator('.monster-reward')).toContainText(i===4?'LEVEL UP！ Lv.2':'正解！ +10 EXP');
      await page.getByRole('button',{name:i===4?'結果を見る':'次の問題へ'}).click();
    }
    await expect(panel.getByText('+50 EXP',{exact:false})).toBeVisible();
    if(mode==='random'){
      await expect(panel.getByText('Lv. 2',{exact:true})).toBeVisible();
      await page.reload();await expect(panel.getByText('Lv. 2',{exact:true})).toBeVisible();
      await expect(panel.getByText('合計 50 EXP',{exact:true})).toBeVisible();
    }else{
      await expect(panel.getByText('Lv. 3',{exact:true})).toBeVisible();
      await expect(panel.getByText('進化しました！新しい姿になったよ。',{exact:true})).toBeVisible();
      await expect(panel.getByRole('heading',{name:'わかばカブドラ'})).toBeVisible();
      await panel.scrollIntoViewIfNeeded();
      await panel.screenshot({path:`docs/screenshots/monster-${testInfo.project.name}.png`,animations:'disabled'});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
  }
});





