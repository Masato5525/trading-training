import type {Filters,Progress,Question} from './types';
export const today=(date=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
export function addDays(day:string,n:number){const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function shuffle<T>(values:T[]):T[]{const result=[...values];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}return result}
export function filterQuestions(questions:Question[],filters:Filters){return questions.filter(q=>q.active&&Object.entries(filters).every(([key,values])=>!values.length||values.includes(String(q[key as keyof Question]))))}
export function updateProgress(q:Question,correct:boolean,previous:Progress|undefined,now=new Date()):Progress{
 const day=today(now); const p=previous?.questionRevision===q.revision?previous:undefined;
 const streak=correct?(p?.streak??0)+(p?.lastCorrectDay===day?0:1):0;
 return {questionId:q.id,questionRevision:q.revision,streak,lastAnsweredAt:now.toISOString(),lastCorrectDay:correct?day:p?.lastCorrectDay??null,dueDate:addDays(day,!correct?1:streak===1?3:streak===2?7:streak>=3?30:1)};
}
export const rate=(items:{correct:boolean}[])=>items.length?Math.round(items.filter(a=>a.correct).length/items.length*100)+'%':'—';
