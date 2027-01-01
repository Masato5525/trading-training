import { useEffect, useRef, useState } from 'react';
import { db } from '../data/db';
import { registerChart, startChartPractice, submitChartAnswer, validateChartImage } from '../data/chartPractice';
import { chartFeedback, chartPrompt, chartSteps, type ChartMaterial, type ChartPractice as Practice } from '../domain/chartPractice';
import type { Asset } from '../domain/types';

function ChartImage({ assetId }: { assetId: string }) {
  const [asset, setAsset] = useState<Asset>();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let alive = true, objectUrl = '';
    setUrl(''); setError('');
    db.assets.get(assetId).then(value => {
      if (!alive) return;
      if (!value) throw new Error('保存された画像が見つかりません。');
      objectUrl = URL.createObjectURL(value.blob); setAsset(value); setUrl(objectUrl);
    }).catch(e => { if (alive) setError(String(e)); });
    return () => { alive = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [assetId]);
  return <>{error && <p role="alert">{error}</p>}{url && <>
    <button className="chart-image-button" onClick={() => dialog.current?.showModal()} aria-label="チャート画像を拡大">
      <img src={url} alt={asset?.alt} /><span>タップして拡大 ↗</span>
    </button>
    <dialog ref={dialog} className="chart-dialog" aria-label="拡大チャート">
      <form method="dialog"><button autoFocus>閉じる</button></form>
      <div className="chart-zoom"><img src={url} alt={asset?.alt} /></div>
      <p>横にスクロールして細部を確認できます。</p>
    </dialog>
  </>}</>;
}

export function ChartPractice() {
  const [charts, setCharts] = useState<ChartMaterial[]>([]);
  const [practices, setPractices] = useState<Practice[]>([]);
  const [practice, setPractice] = useState<Practice>();
  const [adding, setAdding] = useState(false);
  const [chartTab, setChartTab] = useState('chart');
  const [title, setTitle] = useState(''), [asOf, setAsOf] = useState(''), [source, setSource] = useState('');
  const [rule, setRule] = useState(''), [alt, setAlt] = useState(''), [file, setFile] = useState<File>();
  const [preview, setPreview] = useState(''), [confirmed, setConfirmed] = useState(false);
  const [draft, setDraft] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const fileGeneration = useRef(0);
  const tail = useRef<HTMLDivElement>(null);
  async function refresh() {
    const [materials, history] = await Promise.all([db.charts.orderBy('createdAt').reverse().toArray(), db.chartPractices.orderBy('updatedAt').reverse().toArray()]);
    setCharts(materials); setPractices(history);
  }
  useEffect(() => { void refresh().catch(e => setError(String(e))); }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => { if (practice?.answers.length) tail.current?.scrollIntoView({block: 'nearest'}); }, [practice?.answers.length]);
  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError('');
    try { await action(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  }
  function leave() {
    if (draft.trim() && !window.confirm('入力途中の未送信の回答は保存されません。一覧に戻りますか？')) return;
    setDraft(''); setPractice(undefined); void refresh().catch(e => setError(String(e)));
  }
  async function chooseFile(value: File | undefined) {
    const generation = ++fileGeneration.current;
    setFile(undefined); setPreview(''); setError('');
    if (!value) return;
    let url = '';
    try {
      await validateChartImage(value);
      url = URL.createObjectURL(value);
      const image = new Image(); image.src = url; await image.decode();
      if (!image.naturalWidth || image.naturalWidth * image.naturalHeight > 40_000_000) throw new Error('画像を読み込めないか、大きすぎます。4,000万画素以下の画像を選んでください。');
      if (generation !== fileGeneration.current) { URL.revokeObjectURL(url); return; }
      setFile(value); setPreview(url);
    } catch (e) { if (url) URL.revokeObjectURL(url); if (generation === fileGeneration.current) setError(String(e)); }
  }
  const active = practices.filter(p => p.status === 'active');
  function goToChartSection(section: string) {
    setChartTab(section);
    const target = document.getElementById(`practice-${section}`);
    if (section === 'rules' && target instanceof HTMLDetailsElement) target.open = true;
    target?.scrollIntoView({block:'start'});
  }
  return <>
    <div className="page-heading"><p className="eyebrow">CHART WORKSHOP</p><h1>チャートで対話練習</h1>
      <p>判断の理由を、自分の言葉に。画像を見ながら4つの質問に答えましょう。</p>
    </div>
    <p className="chart-note">用意した質問と確認ポイントで進む練習です。AIによる画像解析・文章採点は行いません。画像と回答はこの端末内に保存され、外部へ送信されません。</p>
    {error && <p className="error" role="alert">{error}</p>}
    {practice ? <>
      <div className="section-heading"><strong>{practice.status === 'completed' ? '振り返り記録' : `${practice.answers.length} / 4 回答済み`}</strong><button onClick={leave}>チャート一覧へ</button></div>
      <div className="chart-status"><span>判断基準日</span><strong>{practice.chart.asOf}</strong><span>過去画像 · 練習用</span></div>
      <div className="chart-tabs" aria-label="練習画面内の移動">{[['chart','チャート'],['conversation','対話練習'],['rules','ルール・出典']].map(([id,label])=><button key={id} className={chartTab===id?'active':''} onClick={()=>goToChartSection(id)}>{label}</button>)}</div>
      <div className="chart-workspace">
        <section className="card chart-reference" id="practice-chart"><h2>{practice.chart.title}</h2>
          <p>判断基準日：{practice.chart.asOf}</p><ChartImage assetId={practice.chart.assetId} />
          <details id="practice-rules"><summary>今回のルール・出典</summary><h3>照合するルール</h3><p className="preserve-lines">{practice.chart.rule}</p><h3>出典・記録名</h3><p className="preserve-lines">{practice.chart.source}</p></details>
        </section>
        <section className="card chart-conversation" id="practice-conversation" aria-label="練習の会話">
          <p className="muted">練習ガイド · 自動採点なし</p>
          {practice.answers.map((value, step) => <div key={step} className="chat-turn">
            <div className="chat-guide"><small>質問 {step + 1} · {chartSteps[step]}</small><p>{chartPrompt(step, practice.answers)}</p></div>
            <div className="chat-answer"><small>あなたの回答</small><p className="preserve-lines">{value}</p></div>
            <p className="chat-feedback">{chartFeedback(step, practice.answers)}</p>
          </div>)}
          {practice.status === 'active' ? <form onSubmit={e => {e.preventDefault(); void run(async () => {
            const saved = await submitChartAnswer(practice.id, practice.answers.length, draft);
            setPractice(saved); setDraft(''); await refresh();
          });}}>
            <div className="chat-guide"><small>質問 {practice.answers.length + 1} · {chartSteps[practice.answers.length]}</small><p id="chart-current-question">{chartPrompt(practice.answers.length, practice.answers)}</p></div>
            {practice.answers.length === 0 ? <fieldset className="chart-decision"><legend>この時点の判断</legend>{['買う', '見送る'].map(value => <label className={draft === value ? 'option selected' : 'option'} key={value}><input type="radio" name="chart-decision" value={value} checked={draft === value} onChange={() => setDraft(value)} disabled={busy}/>{value}</label>)}</fieldset>
              : <label>あなたの回答<textarea aria-describedby="chart-current-question" value={draft} maxLength={4000} rows={5} disabled={busy} onChange={e => setDraft(e.target.value)} placeholder="チャートで確認できたことを、自分の言葉で書いてください。" /></label>}
            <button className="primary full" disabled={busy || !draft.trim()}>{practice.answers.length === 3 ? '振り返りを保存する' : '回答を送る'}</button>
            <p className="muted">送信した回答は自動保存されます。未送信の入力は保存されません。</p>
          </form> : <div className="chart-finished" role="status"><h2>今回の練習を保存しました</h2><p>4択の正答率には加算しません。「練習の記録」からいつでも読み返せます。</p><button onClick={leave}>一覧で記録を見る</button></div>}
          <div ref={tail}/>
        </section>
      </div>
    </> : <>
      <div className="section-heading"><h2>登録したチャート · {charts.length}件</h2><button className="primary" onClick={() => setAdding(!adding)}>{adding ? '登録フォームを閉じる' : 'チャート画像を登録'}</button></div>
      {adding && <form className="card chart-form" onSubmit={e => { e.preventDefault(); if (!file || !confirmed) return; void run(async () => {
        await registerChart({title, asOf, source, rule}, file, alt); await refresh();
        setAdding(false); setFile(undefined); setPreview(''); setTitle(''); setAsOf(''); setSource(''); setRule(''); setAlt(''); setConfirmed(false);
      }); }}>
        <h2>過去チャートを登録する</h2>
        <p>判断したい日までのチャート画像を用意してください。未来の値動きや答えの書き込みは、事前に切り取ってください。この画面に自動で隠す機能はありません。</p>
        <label>チャート画像（PNG・JPEG・WebP、5MB以下）<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e => void chooseFile(e.target.files?.[0])}/></label>
        {preview && <img className="chart-preview" src={preview} alt="登録前のチャート画像プレビュー"/>}
        <label>タイトル<input required maxLength={4000} value={title} onChange={e => setTitle(e.target.value)} placeholder="例：○○社・日足・押し目の検討"/></label>
        <label>判断基準日<input type="date" required value={asOf} onChange={e => setAsOf(e.target.value)}/></label>
        <label>画像の説明<input required maxLength={4000} value={alt} onChange={e => setAlt(e.target.value)} placeholder="銘柄・期間・足の種類・表示した指標など"/></label>
        <label>出典・記録名<textarea required maxLength={4000} rows={2} value={source} onChange={e => setSource(e.target.value)} placeholder="画像を取得したサービス名・URL・取得日など"/></label>
        <label>照合する投資ルール<textarea required maxLength={4000} rows={3} value={rule} onChange={e => setRule(e.target.value)} placeholder="ルールの記録名・版と、購入条件や損切り条件。まだ未定なら『ルール未設定・観察練習』と明記してください。"/></label>
        <label className="checkbox"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)}/>利用できる画像であり、判断基準日より後の値動きや答えを含まないことを確認しました。</label>
        <button className="primary" disabled={busy || !file || !confirmed}>このチャートを保存</button>
      </form>}
      {!charts.length && !adding && <section className="card"><h2>まずはチャートを1枚用意しましょう</h2><p>普段使っているチャートの画像を保存し、「チャート画像を登録」から追加できます。実際の過去チャートは同梱していません。</p><p>学習したい時点より右側の値動きが見えない画像を使うと、その時点での判断を練習できます。</p></section>}
      {!!active.length && <section className="card"><h2>途中の練習</h2>{active.map(p => <div className="chart-library-row" key={p.id}><div><strong>{p.chart.title}</strong><p>{p.answers.length} / 4 回答済み</p></div><button disabled={busy} onClick={() => {setPractice(p); setDraft('');}}>この練習を再開</button></div>)}</section>}
      {charts.map(chart => <section className="card chart-library-row" key={chart.id}><div><h3>{chart.title}</h3><p>判断基準日：{chart.asOf}</p><p className="muted">{chart.source}</p></div><button className="primary" disabled={busy} onClick={() => void run(async () => {setPractice(await startChartPractice(chart.id)); setDraft(''); await refresh();})}>このチャートで練習</button></section>)}
      <section className="card"><h2>練習の記録</h2>{!practices.some(p => p.status === 'completed') && <p>最後の質問まで回答すると、ここに振り返りが残ります。</p>}{practices.filter(p => p.status === 'completed').map(p => <div className="chart-library-row" key={p.id}><div><strong>{p.chart.title}</strong><p>{new Date(p.updatedAt).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})} · {p.answers[0]}</p></div><button onClick={() => {setPractice(p); setDraft('');}}>記録を読む</button></div>)}</section>
    </>}
  </>;
}
