import { db, type TrainingDB } from './db';
import type { ChartMaterial, ChartPractice } from '../domain/chartPractice';
import type { Asset } from '../domain/types';

export async function validateChartImage(file: Blob) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error('PNG・JPEG・WebP画像を選んでください。');
  if (!file.size || file.size > 5 * 1024 * 1024) throw new Error('画像は5MB以下にしてください。');
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => bytes[i] === n);
  const jpg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const webp = String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  if (!(file.type === 'image/png' && png || file.type === 'image/jpeg' && jpg || file.type === 'image/webp' && webp)) throw new Error('画像の内容とファイル形式が一致しません。');
}
export async function registerChart(input: Omit<ChartMaterial, 'id' | 'assetId' | 'createdAt'>, file: Blob, alt: string, database: TrainingDB = db) {
  await validateChartImage(file);
  if (![input.title, input.source, input.rule, alt].every(v => v.trim() && v.length <= 4000)) throw new Error('タイトル・出典・ルール・画像の説明を入力してください（各4,000文字以内）。');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.asOf) || !Number.isFinite(Date.parse(input.asOf)) || new Date(input.asOf).toISOString().slice(0,10)!==input.asOf) throw new Error('チャートの判断基準日を正しく指定してください。');
  const asset: Asset = { id: crypto.randomUUID(), mimeType: file.type, blob: file, alt: alt.trim() };
  const chart: ChartMaterial = { ...input, title: input.title.trim(), source: input.source.trim(), rule: input.rule.trim(), id: crypto.randomUUID(), assetId: asset.id, createdAt: new Date().toISOString() };
  await database.transaction('rw', [database.charts, database.assets], async () => {
    await database.assets.add(asset); await database.charts.add(chart);
  });
  return chart;
}
export async function startChartPractice(chartId: string, database: TrainingDB = db) {
  return database.transaction('rw', [database.charts, database.chartPractices], async () => {
    const chart = await database.charts.get(chartId);
    if (!chart) throw new Error('チャートが見つかりません。');
    const now = new Date().toISOString();
    const practice: ChartPractice = {id: crypto.randomUUID(), chart, flowVersion: 1, answers: [], status: 'active', startedAt: now, updatedAt: now};
    await database.chartPractices.add(practice); return practice;
  });
}
export async function submitChartAnswer(id: string, step: number, value: string, database: TrainingDB = db) {
  const text = value.trim();
  if (!text || text.length > 4000) throw new Error('回答は1〜4,000文字で入力してください。');
  if (step === 0 && !['買う', '見送る'].includes(text)) throw new Error('買う・見送るから選んでください。');
  return database.transaction('rw', database.chartPractices, async () => {
    const practice = await database.chartPractices.get(id);
    if (!practice || practice.status !== 'active' || practice.answers.length !== step) throw new Error('回答がすでに保存されているか、別の画面で進みました。一覧から開き直してください。');
    practice.answers.push(text); practice.updatedAt = new Date().toISOString();
    if (practice.answers.length === 4) practice.status = 'completed';
    await database.chartPractices.put(practice); return practice;
  });
}
