import Ajv from 'ajv';
import schema from '../../public/material.schema.json';
import type {Material} from '../domain/types';
const validate=new Ajv({allErrors:true}).compile<Material>(schema);
export function validateMaterial(value:unknown):Material{
 if(!validate(value))throw new Error('教材形式エラー: '+validate.errors?.map(e=>`${e.instancePath} ${e.message}`).join(' / '));
 const m=value as Material;for(const group of [m.authors,m.ruleSets,m.questions,m.assets]){if(new Set(group.map(x=>x.id)).size!==group.length)throw new Error('IDが重複しています。')}
 const authors=new Set(m.authors.map(x=>x.id)),rules=new Map(m.ruleSets.map(x=>[x.id,x])),assets=new Set(m.assets.map(x=>x.id));
 for(const r of m.ruleSets){if(!authors.has(r.authorId))throw new Error('ルールの投資家参照がありません。')}
 for(const q of m.questions){if(!authors.has(q.authorId))throw new Error('投資家参照がありません。');const rule=q.ruleSetId?rules.get(q.ruleSetId):undefined;
 if(q.ruleSetId&&(!rule||rule.authorId!==q.authorId||rule.version!==q.ruleVersion))throw new Error('ルール参照または版が一致しません。');
 if(new Set(q.options.map(o=>o.id)).size!==4||!q.options.some(o=>o.id===q.correctOptionId))throw new Error('選択肢IDまたは正解IDが不正です。');
 if(q.type==='chart'&&!q.imageId)throw new Error('チャート問題には画像が必要です。');
 for(const id of [q.imageId,q.explanationImageId])if(id&&!assets.has(id))throw new Error('画像参照がありません。');
 if(!q.ruleSetId&&m.authors.find(a=>a.id===q.authorId)?.type!=='general')throw new Error('自分のルール・外部投資家にはルール記録が必要です。');
 for(const date of [q.createdAt,q.updatedAt])if(!/^\d{4}-\d{2}-\d{2}T/.test(date)||!Number.isFinite(Date.parse(date)))throw new Error('日時はISO 8601形式にしてください。');
 }
 for(const a of m.assets){if(a.base64.length*3/4>5*1024*1024)throw new Error('画像は5MB以下にしてください。');if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(a.base64))throw new Error('画像のbase64が不正です。')}
 if(JSON.stringify(m).length>50*1024*1024)throw new Error('教材は50MB以下にしてください。');return m;
}
