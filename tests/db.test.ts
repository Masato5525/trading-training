import 'fake-indexeddb/auto';
import {afterEach,describe,expect,it} from 'vitest';
import {TrainingDB,answer,nextQuestion,seed,startSession} from '../src/data/db';
import {validateMaterial} from '../src/data/validation';
import demo from '../public/demo-material.json';
const material=validateMaterial(demo);let db:TrainingDB;
afterEach(async()=>{await db?.delete()});
describe('IndexedDBでの中断再開・採点',()=>{
 it('新規開始は中断セッションだけを終了し、回答と習熟を保持する',async()=>{
  db=new TrainingDB('test-'+crypto.randomUUID());await seed(material,db);
  const old=await startSession(material.questions.slice(0,2),'random',true,db);
  await answer(old.id,old.questions[0].correctOptionId,db);
  const history=await db.attempts.toArray(),progress=await db.progress.toArray();
  await expect(startSession([], 'random',true,db,old.id)).rejects.toThrow();
  expect((await db.sessions.get(old.id))?.status).toBe('active');
  const next=await startSession(material.questions.slice(2,7),'test',true,db,old.id);
  expect((await db.sessions.get(old.id))?.status).toBe('abandoned');
  expect(next.currentIndex).toBe(0);expect(next.questions).toHaveLength(5);
  expect(await db.sessions.where('status').equals('active').primaryKeys()).toEqual([next.id]);
  expect(await db.attempts.toArray()).toEqual(history);expect(await db.progress.toArray()).toEqual(progress);
  await expect(answer(old.id,old.questions[0].correctOptionId,db)).rejects.toThrow();
  await expect(nextQuestion(old.id,db)).rejects.toThrow();
  await expect(startSession(material.questions,'random',true,db,old.id)).rejects.toThrow();
  expect((await db.sessions.get(next.id))?.status).toBe('active');
 });
 it('二重確定を防ぎ、回答前の次へを拒否、再オープン後も版と順序を保持',async()=>{db=new TrainingDB('test-'+crypto.randomUUID());await seed(material,db);const s=await startSession(material.questions.slice(0,2),'random',true,db);await expect(nextQuestion(s.id,db)).rejects.toThrow();await expect(answer(s.id,'bad-id',db)).rejects.toThrow();const q=s.questions[0];await Promise.all([answer(s.id,q.correctOptionId,db),answer(s.id,q.correctOptionId,db)]);expect(await db.attempts.count()).toBe(1);expect((await db.attempts.toArray())[0].correct).toBe(true);const name=db.name;db.close();db=new TrainingDB(name);expect((await db.sessions.get(s.id))?.optionOrders).toEqual(s.optionOrders);expect((await db.sessions.get(s.id))?.questions).toEqual(s.questions);expect((await nextQuestion(s.id,db)).currentIndex).toBe(1);await answer(s.id,s.questions[1].options.find(o=>o.id!==s.questions[1].correctOptionId)!.id,db);expect((await nextQuestion(s.id,db)).status).toBe('completed');expect(await db.attempts.count()).toBe(2)});
 it('初期化は冪等、現行版変更後も過去回答は保持、重複セッションを拒否',async()=>{db=new TrainingDB('test-'+crypto.randomUUID());await seed(material,db);await seed(material,db);expect(await db.questions.count()).toBe(20);const s=await startSession([material.questions[0]],'test',false,db);await expect(startSession([material.questions[0]],'random',false,db)).rejects.toThrow();await db.questions.update(material.questions[0].id,{revision:2,active:false});await answer(s.id,s.questions[0].correctOptionId,db);expect((await db.attempts.toArray())[0].questionRevision).toBe(1);expect(await db.progress.count()).toBe(0)});
});
