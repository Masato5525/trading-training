export interface ChartMaterial {
  id: string;
  title: string;
  asOf: string;
  source: string;
  rule: string;
  assetId: string;
  createdAt: string;
}
export interface ChartPractice {
  id: string;
  chart: ChartMaterial;
  flowVersion: 1;
  answers: string[];
  status: 'active' | 'completed';
  startedAt: string;
  updatedAt: string;
}
export const chartSteps = ['判断', '根拠', '損切り・再検討', '振り返り'];
export function chartPrompt(step: number, answers: string[]) {
  const waiting = answers[0] === '見送る';
  return [
    'この時点で、あなたのルールなら「買う」「見送る」のどちらを選びますか？',
    'そう判断した根拠を教えてください。チャートで見えた事実と、登録したルールの条件を分けて書いてみましょう。',
    waiting
      ? '見送る判断ですね。どんな価格や形、条件になったら、もう一度購入を検討しますか？'
      : 'どこで判断が間違っていたと認めますか？ 想定する買値・損切り価格と、その位置を選んだ根拠を書いてください。決められなければ、その理由でも構いません。',
    '登録したルールと回答を照らしてみましょう。今回気づいたこと、足りなかった情報、次回に生かしたいことを一つ書いてください。',
  ][step] ?? '';
}
export function chartFeedback(step: number, answers: string[]) {
  return [
    answers[0] === '見送る'
      ? '見送る判断を記録しました。何が不足しているのか、次に言葉にしてみましょう。'
      : '買う判断を記録しました。値上がりの予想だけでなく、ルールを満たした根拠を確認しましょう。',
    '根拠を記録しました。「価格が線より上にある」などの観察と、「上がりそう」などの予想が混ざっていないか、自分の文章を見直してみましょう。',
    answers[0] === '見送る'
      ? '再検討する条件を記録しました。その条件が成立するまでは、判断を変えないかも考えてみましょう。'
      : '損切りの考え方を記録しました。想定買値と損切り価格の差×株数が、自分の許容損失内かも確認しましょう。ここでは価格や計算の正しさを自動判定していません。',
    '練習を記録しました。後の値動きではなく、この時点の情報でルールに沿って判断できたかを振り返りましょう。',
  ][step] ?? '';
}
