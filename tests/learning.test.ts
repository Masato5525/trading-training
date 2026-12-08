import {describe,it,expect} from 'vitest';
import {filterQuestions,rate,shuffle,today,updateProgress} from '../src/domain/learning';
import {validateMaterial} from '../src/data/validation';
import demo from '../public/demo-material.json';
const m=validateMaterial(demo),q=m.questions[0];
describe('教材と学習ロジック',()=>{
 it('独自教材は20問・4択・参照整合・出典あり',()=>{expect(m.questions).toHaveLength(20);expect(new Set(m.questions.map(q=>q.id)).size).toBe(20)});
 it('未知のスキーマ版と不正な正解ID・ID重複・参照欠落を拒否',()=>{for(const edit of [(x:any)=>x.schemaVersion=2,(x:any)=>x.questions[0].correctOptionId='missing',(x:any)=>x.questions[1].id=x.questions[0].id,(x:any)=>x.questions[0].authorId='missing',(x:any)=>x.questions[0].options.pop()]){const data=structuredClone(demo);edit(data);expect(()=>validateMaterial(data)).toThrow()}});
 it('フィルタは項目間AND、項目内OR・シャッフル後も重複なし',()=>{const filtered=filterQuestions(m.questions,{category:['相場環境','エントリー'],style:['day'],authorId:[],difficulty:[],type:[]});expect(filtered.length).toBeGreaterThan(0);expect(filtered.every(q=>q.style==='day'&&['相場環境','エントリー'].includes(q.category))).toBe(true);expect(new Set(shuffle(filtered).map(q=>q.id)).size).toBe(filtered.length)});
 it('JST日付境界',()=>{expect(today(new Date('2026-12-04T14:59:59Z'))).toBe('2026-12-04');expect(today(new Date('2026-12-04T15:00:00Z'))).toBe('2026-12-05')});
 it('復習間隔3/7/30日・同日非加算・誤答翌日・改訂リセット',()=>{const date=(day:number)=>new Date(`2026-12-${String(day).padStart(2,'0')}T01:00:00Z`);let p=updateProgress(q,true,undefined,date(4));expect([p.streak,p.dueDate]).toEqual([1,'2026-12-07']);p=updateProgress(q,true,p,date(4));expect(p.streak).toBe(1);p=updateProgress(q,true,p,date(5));expect([p.streak,p.dueDate]).toEqual([2,'2026-12-12']);p=updateProgress(q,true,p,date(6));expect([p.streak,p.dueDate]).toEqual([3,'2027-01-05']);const reset=updateProgress({...q,revision:2},true,p,date(7));expect(reset.streak).toBe(1);p=updateProgress(q,false,p,date(6));expect([p.streak,p.dueDate]).toEqual([0,'2026-12-07']);p=updateProgress(q,true,p,date(6));expect(p.streak).toBe(0)});
 it('回答0件は—、既知の成績を集計',()=>{expect(rate([])).toBe('—');expect(rate([{correct:true},{correct:false},{correct:true}])).toBe('67%')});
});
