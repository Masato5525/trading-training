import { expect, it } from 'vitest';
import { correctCount, monsterGrowth } from '../src/domain/monster';
import type { Attempt } from '../src/domain/types';

it('0正解から始まり5正解ごとにレベルアップ、Lv3/6/10で進化する', () => {
  expect(monsterGrowth(0)).toMatchObject({level:1,exp:0,inLevel:0,remaining:5,stage:0});
  expect(monsterGrowth(4)).toMatchObject({level:1,exp:40,inLevel:40,remaining:1});
  expect(monsterGrowth(5)).toMatchObject({level:2,exp:50,inLevel:0,remaining:5});
  expect(monsterGrowth(9).stage).toBe(0);
  expect(monsterGrowth(10)).toMatchObject({level:3,stage:1});
  expect(monsterGrowth(25)).toMatchObject({level:6,stage:2});
  expect(monsterGrowth(45)).toMatchObject({level:10,stage:3});
  expect(monsterGrowth(1000)).toMatchObject({level:201,stage:3,nextEvolution:undefined});
});
it('過去の正解を集計し、誤答は減点せず、同一回答の重複と進行中テストを除く', () => {
  const attempt=(sessionId:string,questionId:string,correct:boolean)=>({sessionId,questionId,correct}) as Attempt;
  const history=[attempt('s1','q1',true),attempt('s1','q1',true),attempt('s1','q2',false),attempt('s2','q1',true),attempt('test','q1',true)];
  expect(correctCount(history)).toBe(3);
  expect(correctCount(history,'test')).toBe(2);
  expect(correctCount([])).toBe(0);
  expect(monsterGrowth(correctCount(history,'test')).exp).toBe(20);
});
