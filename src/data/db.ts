import Dexie, { type Table } from 'dexie';
import type {Asset,Attempt,Author,Material,Progress,Question,RuleSet,Session,Mode} from '../domain/types';
import {shuffle,updateProgress} from '../domain/learning';
import type {ChartMaterial,ChartPractice} from '../domain/chartPractice';
export class TrainingDB extends Dexie {
 questions!:Table<Question,string>; authors!:Table<Author,string>; ruleSets!:Table<RuleSet,string>; assets!:Table<Asset,string>;
 attempts!:Table<Attempt,string>; progress!:Table<Progress,string>; sessions!:Table<Session,string>;
 bookmarks!:Table<{questionId:string},string>; settings!:Table<{key:string;value:unknown},string>;
 charts!:Table<ChartMaterial,string>; chartPractices!:Table<ChartPractice,string>;
 constructor(name='trading-training'){super(name);this.version(1).stores({questions:'id,category,authorId,ruleSetId',authors:'id',ruleSets:'id,authorId',assets:'id',attempts:'id,&[sessionId+questionId],sessionId,questionId,answeredAt',progress:'questionId,dueDate',sessions:'id,status',bookmarks:'questionId',settings:'key'});this.version(2).stores({charts:'id,createdAt',chartPractices:'id,status,updatedAt'});}
}
export const db=new TrainingDB();
export async function installMaterial(material:Material,key:string,database=db){await database.transaction('rw',[database.authors,database.ruleSets,database.questions,database.assets,database.settings],async()=>{
 if(await database.settings.get(key))return;
 for(const row of material.authors){if(await database.authors.get(row.id))throw new Error('追加教材のIDが既存教材と重複しています。');} await database.authors.bulkAdd(material.authors);
 for(const row of material.ruleSets){if(await database.ruleSets.get(row.id))throw new Error('追加教材のIDが既存教材と重複しています。');} await database.ruleSets.bulkAdd(material.ruleSets);
 for(const row of material.questions){if(await database.questions.get(row.id))throw new Error('追加教材のIDが既存教材と重複しています。');} await database.questions.bulkAdd(material.questions);
 for(const a of material.assets){if(await database.assets.get(a.id))throw new Error('追加画像のIDが重複しています。');const bytes=Uint8Array.from(atob(a.base64),c=>c.charCodeAt(0));await database.assets.add({id:a.id,mimeType:a.mimeType,alt:a.alt,blob:new Blob([bytes],{type:a.mimeType})});}
 await database.settings.put({key,value:true});
})}
export async function seed(material:Material,database=db){await database.transaction('rw',database.tables,async()=>{if(await database.settings.get('initialized'))return;await database.authors.bulkPut(material.authors);await database.ruleSets.bulkPut(material.ruleSets);await database.questions.bulkPut(material.questions);await database.settings.put({key:'initialized',value:true})})}
export async function startSession(questions:Question[],mode:Mode,mix=true,database=db,replaceSessionId?:string){
 if(!questions.length)throw new Error('出題する問題がありません。');
 const session:Session={id:crypto.randomUUID(),mode,orderedQuestionIds:questions.map(q=>q.id),questions:structuredClone(questions),optionOrders:questions.map(q=>mix?shuffle(q.options.map(o=>o.id)):q.options.map(o=>o.id)),currentIndex:0,status:'active',startedAt:new Date().toISOString()};
 await database.transaction('rw',database.sessions,async()=>{
  const active=await database.sessions.where('status').equals('active').toArray();
  if(replaceSessionId){
   if(active.length!==1||active[0].id!==replaceSessionId)throw new Error('学習状態が変更されました。再読み込みしてください。');
   await database.sessions.update(replaceSessionId,{status:'abandoned'});
  }else if(active.length)throw new Error('中断中の学習を先に再開してください。');
  await database.sessions.add(session);
 });return session;
}
export async function answer(sessionId:string,chosenOptionId:string,database=db,expectedQuestionId?:string){return database.transaction('rw',[database.sessions,database.attempts,database.progress,database.questions],async()=>{
 const s=await database.sessions.get(sessionId);if(!s||s.status!=='active')throw new Error('学習が見つかりません。');const q=s.questions[s.currentIndex];
 if(expectedQuestionId&&q.id!==expectedQuestionId)throw new Error('別のタブで学習が進みました。ホームから再読み込みして再開してください。');
 const existing=await database.attempts.where('[sessionId+questionId]').equals([sessionId,q.id]).first();if(existing)return existing;
 if(!q.options.some(o=>o.id===chosenOptionId))throw new Error('選択肢を選んでください。');
 const a:Attempt={id:crypto.randomUUID(),sessionId,questionId:q.id,questionRevision:q.revision,chosenOptionId,correct:chosenOptionId===q.correctOptionId,answeredAt:new Date().toISOString(),category:q.category,style:q.style,questionSnapshot:q};
 await database.attempts.add(a);const current=await database.questions.get(q.id);if(current?.revision===q.revision)await database.progress.put(updateProgress(q,a.correct,await database.progress.get(q.id),new Date(a.answeredAt)));return a;
})}
export async function nextQuestion(id:string,database=db,expectedQuestionId?:string){return database.transaction('rw',[database.sessions,database.attempts],async()=>{const s=await database.sessions.get(id);if(!s)throw new Error('学習が見つかりません。');if(s.status==='completed')return s;
 if(s.status!=='active')throw new Error('この学習は終了しています。');
 if(expectedQuestionId&&s.questions[s.currentIndex].id!==expectedQuestionId)throw new Error('別のタブで学習が進みました。再読み込みして再開してください。');
 if(!await database.attempts.where('[sessionId+questionId]').equals([id,s.questions[s.currentIndex].id]).first())throw new Error('先に回答を確定してください。');
 if(s.currentIndex===s.questions.length-1)s.status='completed';else s.currentIndex++;await database.sessions.put(s);return s;})}
