import {useEffect,useRef,useState} from 'react';
import {db} from '../data/db';
export function QuestionImage({id,explanation=false}:{id:string;explanation?:boolean}){
 const [asset,setAsset]=useState<{url:string;alt:string}>();const [error,setError]=useState(false);const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{let live=true;let url='';setAsset(undefined);setError(false);db.assets.get(id).then(a=>{if(!live)return;if(!a){setError(true);return}url=URL.createObjectURL(a.blob);setAsset({url,alt:a.alt})}).catch(()=>{if(live)setError(true)});return()=>{live=false;if(url)URL.revokeObjectURL(url)}},[id]);
 if(error)return <p role="alert">問題画像を読み込めません。画像が確認できない場合は回答せず、中断してください。</p>;
 if(!asset)return <p role="status">画像を読み込み中…</p>;
 return <figure className="quiz-image"><figcaption>{explanation?'解説図':'問題画像'} <span>タップで拡大</span></figcaption><button type="button" className="quiz-image-button" aria-label={explanation?'解説図を拡大':'問題画像を拡大'} onClick={()=>dialog.current?.showModal()}><img src={asset.url} alt={asset.alt}/></button><dialog ref={dialog} aria-label="画像の拡大表示"><button autoFocus onClick={()=>dialog.current?.close()}>閉じる</button><div><img src={asset.url} alt={asset.alt}/></div></dialog></figure>;
}
