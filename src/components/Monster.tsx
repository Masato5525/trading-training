import { useId } from 'react';
import { EXP_PER_CORRECT, EXP_PER_LEVEL, monsterGrowth } from '../domain/monster';

export function MonsterSprite({ stage, celebrating = false }: { stage: number; celebrating?: boolean }) {
  const id = useId().replace(/:/g, '');
  const colors = ['#5cdbd0', '#95dc74', '#8ea6ff', '#f3cf69'];
  const color = colors[stage] ?? colors[0];
  return <svg viewBox="0 0 240 200" className={`monster-sprite ${celebrating ? 'celebrating' : ''}`} role="img" aria-label={['小さなカブドラ','ツノと小さな翼が育ったカブドラ','大きな翼が育ったカブドラ','星の冠をつけたカブドラ'][stage]}>
    <defs><radialGradient id={`${id}-glow`}><stop stopColor={color} stopOpacity=".26"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient><linearGradient id={`${id}-body`} x2=".3" y2="1"><stop stopColor={color}/><stop offset="1" stopColor={['#258eaa','#409c80','#5268c7','#c68b3d'][stage]}/></linearGradient></defs>
    <ellipse cx="120" cy="108" rx="112" ry="88" fill={`url(#${id}-glow)`}/>
    <ellipse cx="120" cy="179" rx="65" ry="9" fill="#000" opacity=".3"/>
    <g className="monster-body" stroke="#182944" strokeWidth="3" strokeLinejoin="round">
      {stage >= 1 && <g fill={color}><path d={stage>=2?'M78 100 28 49 32 107 15 121 58 137 85 122Z':'M80 114 44 83 48 124 78 138Z'}/><path d={stage>=2?'M162 100 212 49 208 107 225 121 182 137 155 122Z':'M160 114 196 83 192 124 162 138Z'}/>{stage>=2&&<g fill="none" stroke="#e4edff" strokeOpacity=".4"><path d="m32 62 28 57-37 0m185-57-28 57 37 0"/></g>}</g>}
      <path d="M156 147q43 15 42-21 25 36-7 44-17 5-42-2" fill={color}/>
      <ellipse cx="92" cy="172" rx="23" ry="11" fill={color}/><ellipse cx="147" cy="172" rx="23" ry="11" fill={color}/>
      <path d="M73 155Q56 125 70 86q10-32 50-31 42-1 52 31 14 40-3 69-12 20-49 20-35 0-47-20Z" fill={`url(#${id}-body)`}/>
      <ellipse cx="120" cy="143" rx="29" ry="25" fill="#e0f7e7" opacity=".8" stroke="none"/>
      <path d={stage===0?'M108 58q-13-28-27-24 1 24 27 29m4-5q0-28 26-32-2 25-26 32':'M84 68 78 40 101 57m55 11 6-28-23 17'} fill={stage===0?'#a7eb91':'#e4edff'}/>
      <path d="M74 124q-22 0-18 18 7 12 21-1m89-17q22 0 18 18-7 12-21-1" fill={color}/>
      <ellipse cx="99" cy="100" rx="8" ry="12" fill="#101d33" stroke="none"/><ellipse cx="141" cy="100" rx="8" ry="12" fill="#101d33" stroke="none"/>
      <circle cx="102" cy="96" r="3" fill="white" stroke="none"/><circle cx="144" cy="96" r="3" fill="white" stroke="none"/>
      <path d="M110 116q10 10 20 0" fill="none" strokeLinecap="round"/><ellipse cx="83" cy="115" rx="8" ry="4" fill="#ffb5cb" opacity=".65" stroke="none"/><ellipse cx="157" cy="115" rx="8" ry="4" fill="#ffb5cb" opacity=".65" stroke="none"/>
      {stage>=2&&<path d="m120 126 10 13-10 13-10-13Z" fill={stage===3?'#ffd849':'#7e8eff'} strokeWidth="2"/>}
      {stage===3&&<path d="m92 52-4-26 20 12 12-25 12 25 20-12-4 26Z" fill="#ffdc76"/>}
    </g>
    <g className="monster-sparkles" fill={color}><path d="m37 35 3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM204 143l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>{stage>=2&&<path d="m191 20 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/>}</g>
  </svg>;
}

export function MonsterPanel({ correct, hidden = false, gained, previousCorrect }: { correct: number; hidden?: boolean; gained?: number; previousCorrect?: number }) {
  const growth = monsterGrowth(correct);
  const previous = monsterGrowth(previousCorrect ?? correct);
  const leveledUp = growth.level > previous.level;
  const evolved = growth.stage > previous.stage;
  return <section className={`monster-panel ${leveledUp ? 'monster-level-up' : ''}`} aria-label="モンスターの成長">
    <div className="monster-portrait"><span className="monster-tag">LEARNING PARTNER</span><MonsterSprite stage={growth.stage} celebrating={leveledUp}/><span className="monster-level">Lv. {growth.level}</span></div>
    <div className="monster-info"><div className="monster-heading"><div><p className="eyebrow">正解するたび、一緒に成長</p><h2>{growth.evolution.name}</h2></div>{gained !== undefined && <strong className="monster-gain">+{gained * EXP_PER_CORRECT} EXP</strong>}</div>
      <p className="monster-message">{evolved ? '進化しました！新しい姿になったよ。' : leveledUp ? `LEVEL UP！ Lv.${previous.level} → Lv.${growth.level}` : growth.evolution.description}</p>
      <div className="monster-exp-label"><span>次のレベルまで <strong>あと{growth.remaining}正解</strong></span><span>{growth.inLevel} / {EXP_PER_LEVEL} EXP</span></div>
      <progress className="monster-exp" value={growth.inLevel} max={EXP_PER_LEVEL} aria-label="次のレベルまでの経験値"/>
      <div className="monster-totals"><span>累計 <b>{growth.correct}</b> 正解</span><span>合計 <b>{growth.exp}</b> EXP</span></div>
      <p className="monster-next">{growth.nextEvolution ? `Lv.${growth.nextEvolution.level}で次の姿に進化 · あと${(growth.nextEvolution.level - 1) * 5 - growth.correct}正解` : '最終進化に到達！レベルはこの先も上がります。'}</p>
      <div className="monster-badges" aria-label="正解数バッジ">{[1,5,20,50,100].map(target=><span key={target} className={correct>=target?'unlocked':''} aria-label={`${target}正解バッジ：${correct>=target?'獲得済み':'未獲得'}`}>{correct>=target?'★':'☆'} {target}正解</span>)}</div>
      <p className="monster-rules">{hidden ? 'テスト中の経験値は結果発表まで非表示です。ここには開始前の成長を表示しています。' : '1正解＝10 EXP。5正解でレベルアップ。間違えても経験値は減りません。'}</p>
    </div>
  </section>;
}

export function MonsterReward({correct, totalCorrect}:{correct:boolean;totalCorrect:number}) {
  const growth=monsterGrowth(totalCorrect),previous=monsterGrowth(totalCorrect-1);
  const leveled=correct&&growth.level>previous.level;
  return <div className={`monster-reward ${leveled?'monster-level-up':''}`} role="status">
    <MonsterSprite stage={growth.stage} celebrating={leveled}/><div><strong>{!correct?'カブドラは応援しているよ':growth.stage>previous.stage?'進化しました！':leveled?`LEVEL UP！ Lv.${growth.level}`:'正解！ +10 EXP'}</strong><p>{!correct?'解説を読んで、次の一問へ。経験値は減りません。':leveled?`+10 EXP獲得 · ${growth.evolution.name}に成長！`:`経験値を獲得 · 次のレベルまであと${growth.remaining}正解`}</p></div>
  </div>;
}
