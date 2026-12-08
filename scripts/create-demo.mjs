import {mkdirSync,writeFileSync} from 'node:fs';
mkdirSync('public',{recursive:true});
const source={title:'独自デモ教材・架空の練習ルール v1.0',locator:'各問題文の条件',note:'動作確認専用。実在の投資家の見解や売買推奨ではありません。手数料・税金・滑りは計算対象外。'};
const entries=[
 ['相場環境','swing','text',1,'仮ルールでは「指数が25日移動平均線より上なら買い候補を検討する」とします。指数が線より下です。どうしますか？',['買い候補の検討を見送る','必ず買う','保有資金を全額投入する','指数の位置を無視する'],0,'検討条件を満たさないため、見送ります。'],
 ['相場環境','day','text',2,'仮ルールでは「寄り付き後15分は観察のみ」とします。寄り付きから5分後の行動は？',['すぐ新規購入する','観察を続ける','価格だけで買う','ルールを取り消す'],1,'15分が経過していないため観察を続けます。'],
 ['テクニカル','common','calculation',1,'終値が100円、110円、120円の3日間です。単純平均はいくらですか？',['100円','105円','110円','120円'],2,'(100＋110＋120)÷3＝110円です。'],
 ['テクニカル','swing','text',2,'仮ルールは「終値が前日高値を上回ったときだけ候補にする」です。前日高値1,000円、当日終値990円の場合は？',['条件を満たす','上昇を保証する','全額買う','条件を満たさない'],3,'990円は1,000円を上回っていません。'],
 ['エントリー','swing','text',2,'仮ルールは「条件Aと条件Bの両方が成立した場合だけエントリー」です。Aのみ成立しています。',['見送る','エントリーする','倍の数量にする','Bは無視する'],0,'両方の成立が必要です。'],
 ['エントリー','day','text',2,'仮ルールでは売買代金が基準以上、かつ価格条件を満たすことが必要です。価格条件のみ成立しています。',['少額なら必ず買う','見送る','数量を増やす','無条件で買う'],1,'売買代金の条件が満たされていません。'],
 ['利確・損切り','swing','calculation',2,'仮ルールでは買値1,000円から5%下を損切り目安にします。目安はいくらですか？',['900円','995円','950円','1,050円'],2,'1,000×(1−0.05)＝950円です。'],
 ['利確・損切り','day','calculation',2,'仮ルールでは買値2,000円から3%上を利確目安にします。目安はいくらですか？',['2,003円','2,030円','1,940円','2,060円'],3,'2,000×1.03＝2,060円です。'],
 ['資金管理','common','calculation',2,'練習用資金100万円の1%を1回の許容損失とします。許容損失はいくらですか？',['1万円','1,000円','10万円','100万円'],0,'1,000,000×0.01＝10,000円です。'],
 ['資金管理','common','calculation',3,'許容損失1万円、1株あたりの想定損失50円です。費用を除く最大株数は？',['100株','200株','500株','1,000株'],1,'10,000÷50＝200株です。'],
 ['投資心理','common','text',1,'仮ルールでは「損失の直後は5分休憩する」とします。損失を確定した直後は？',['直ちに倍の数量で取引','根拠なく買い直す','5分休憩する','損失を記録しない'],2,'決めた休憩を実行します。'],
 ['投資心理','common','text',2,'仮ルールでは「毎回、判断根拠を記録する」とします。利益で終わった取引は？',['記録不要','金額だけ隠す','記憶だけに頼る','判断根拠も記録する'],3,'利益・損失にかかわらず毎回記録します。'],
 ['エントリー','day','text',3,'仮ルールは「10時以降、出来高条件成立、価格条件成立」のすべてが必要です。9時50分で他の2条件が成立しています。',['時間条件が未達なので見送る','購入する','数量を2倍にする','時間条件を無視する'],0,'10時以降という条件が未達です。'],
 ['利確・損切り','common','calculation',2,'1,200円で100株購入し、1,150円で全株売却。費用を除いた損益は？',['5,000円の利益','5,000円の損失','50円の損失','50,000円の損失'],1,'(1,150−1,200)×100＝−5,000円です。'],
 ['利確・損切り','common','calculation',2,'800円で200株購入し、850円で全株売却。費用を除いた損益は？',['100円の利益','5,000円の利益','10,000円の利益','10,000円の損失'],2,'(850−800)×200＝10,000円です。'],
 ['資金管理','swing','calculation',3,'想定利益150円、想定損失50円（いずれも1株あたり）。利益÷損失の比率は？',['1倍','2倍','0.3倍','3倍'],3,'150÷50＝3倍です。'],
 ['相場環境','swing','text',3,'仮ルールでは「翌日に決算発表がある銘柄を新規購入しない」とします。翌日に決算予定の銘柄は？',['新規購入を見送る','必ず新規購入する','全額投入する','予定を無視する'],0,'この問題のルールでは新規購入を見送ります。'],
 ['テクニカル','common','calculation',1,'始値1,000円、高値1,050円、安値980円、終値1,020円です。高値と安値の差は？',['20円','70円','50円','30円'],1,'1,050−980＝70円です。'],
 ['エントリー','swing','text',4,'仮ルールは「指数条件・銘柄条件が成立し、許容損失内」の場合に限り購入検討。前2条件は成立、想定損失は上限超過です。',['そのまま買う','損失上限を無視する','その数量での購入を見送る','数量をさらに増やす'],2,'許容損失の条件を満たさない数量では購入しません。'],
 ['投資心理','common','text',1,'この練習では将来の値動きではなく提示ルールへの適合を採点します。正しく評価する基準は？',['結果だけで判断する','偶然の利益だけを見る','他人の利益と比較する','当時の情報と提示ルールを照合する'],3,'提示されたルールと当時利用可能な情報で判断します。']
];
const questions=entries.map(([category,style,type,difficulty,prompt,choices,correct,explanation],i)=>({id:`demo-${String(i+1).padStart(3,'0')}`,revision:1,authorId:'demo-author',ruleSetId:'demo-rules',ruleVersion:'1.0',style,category,difficulty,type,prompt,options:choices.map((text,j)=>({id:`o${j+1}`,text,explanation:j===correct?explanation:`「${text}」は問題文の条件・計算に一致しません。${explanation}`})),correctOptionId:`o${correct+1}`,explanation,sources:[source],imageId:null,explanationImageId:null,createdAt:'2026-12-04T00:00:00.000Z',updatedAt:'2026-12-04T00:00:00.000Z',active:true}));
writeFileSync('public/demo-material.json',JSON.stringify({schemaVersion:1,authors:[{id:'demo-author',name:'デモ教材（架空ルール）',type:'self',description:'アプリの動作確認用に独自作成。実在の投資家には帰属しません。'}],ruleSets:[{id:'demo-rules',authorId:'demo-author',title:'架空の練習ルール',style:'common',version:'1.0',summary:'各問題で提示する条件だけを使って判断。実際の売買推奨ではありません。',sources:[source],active:true}],questions,assets:[]},null,2)+'\n');
const str={type:'string',minLength:1},nullable={type:['string','null']};
const object=(properties,required=Object.keys(properties))=>({type:'object',additionalProperties:false,required,properties});
const sourceSchema=object({title:str,url:{type:'string',pattern:'^https?://'},locator:{type:'string'},note:{type:'string'}},['title','locator','note']);
const sources={type:'array',minItems:1,items:sourceSchema};const style={enum:['swing','day','common']};
const author=object({id:str,name:str,type:{enum:['general','external','self']},description:{type:'string'}});
const rule=object({id:str,authorId:str,title:str,style,version:str,summary:str,sources,active:{type:'boolean'}});
const question=object({id:str,revision:{type:'integer',minimum:1},authorId:str,ruleSetId:nullable,ruleVersion:str,style,category:str,difficulty:{type:'integer',minimum:1,maximum:5},type:{enum:['text','calculation','chart']},prompt:str,options:{type:'array',minItems:4,maxItems:4,items:object({id:str,text:str,explanation:str})},correctOptionId:str,explanation:str,sources,imageId:nullable,explanationImageId:nullable,createdAt:str,updatedAt:str,active:{type:'boolean'}});
const asset=object({id:str,mimeType:{enum:['image/png','image/jpeg','image/webp']},base64:str,alt:str});
writeFileSync('public/material.schema.json',JSON.stringify({$schema:'http://json-schema.org/draft-07/schema#',title:'株の学び場 教材 v1',...object({schemaVersion:{const:1},authors:{type:'array',items:author},ruleSets:{type:'array',items:rule},questions:{type:'array',items:question},assets:{type:'array',items:asset}})},null,2)+'\n');
