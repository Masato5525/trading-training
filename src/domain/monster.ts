import type { Attempt } from './types';

export const EXP_PER_CORRECT = 10;
export const EXP_PER_LEVEL = 50;
export const evolutions = [
  { level: 1, name: 'まめカブドラ', description: '小さな一歩が、成長のはじまり。', color: '#5cdbd0' },
  { level: 3, name: 'わかばカブドラ', description: '学びを重ねて、ツノと翼が育った！', color: '#95dc74' },
  { level: 6, name: 'つばさカブドラ', description: '理由を理解して、大きく羽ばたこう。', color: '#8ea6ff' },
  { level: 10, name: 'ほしカブドラ', description: '積み重ねた学びが、星の輝きに。', color: '#f3cf69' },
] as const;

export function correctCount(attempts: Attempt[], excludedSessionId?: string) {
  const seen = new Set<string>();
  let count = 0;
  for (const attempt of attempts) {
    if (attempt.sessionId === excludedSessionId) continue;
    const key = JSON.stringify([attempt.sessionId, attempt.questionId]);
    if (seen.has(key)) continue;
    seen.add(key);
    if (attempt.correct) count++;
  }
  return count;
}

export function monsterGrowth(correct: number) {
  const count = Math.max(0, Math.floor(Number.isFinite(correct) ? correct : 0));
  const exp = count * EXP_PER_CORRECT;
  const level = Math.floor(exp / EXP_PER_LEVEL) + 1;
  const stage = evolutions.reduce((index, evolution, i) => level >= evolution.level ? i : index, 0);
  return { correct: count, exp, level, stage, evolution: evolutions[stage], nextEvolution: evolutions[stage + 1],
    inLevel: exp % EXP_PER_LEVEL, remaining: (EXP_PER_LEVEL - exp % EXP_PER_LEVEL) / EXP_PER_CORRECT };
}
