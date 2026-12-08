export type Category = 'interface' | 'app' | 'detail';
export type Region = { id: string; key: string; zh: string; pinyin: string; en: string; box: number[]; note: string; action: boolean; category: Category; confidence: 'clear' | 'partial' | 'uncertain' };
export type Screen = { id: string; file: string; app: string; title: string; description: string; regions: Region[] };
export type RecordEntry = { seen: number; correct: number; misses: number; streak: number; last: number };
export type Progress = Record<string, RecordEntry>;
export type Item = { screen: Screen; region: Region };
export type Filter = 'all' | 'new' | 'mistakes';
export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export function eligible(items: Item[], progress: Progress, filter: Filter) {
  return items.filter(({region}) => filter === 'all' || (filter === 'new' ? !progress[region.key]?.seen : (progress[region.key]?.misses ?? 0) > 0 && (progress[region.key]?.streak ?? 0) < 2));
}
export function makeSession(items: Item[], progress: Progress, filter: Filter, count: number): Item[] {
  const unique = new Map<string, Item>();
  for (const item of shuffle(eligible(items, progress, filter))) unique.set(item.region.key, item);
  // A weighted random order: unresolved mistakes are more likely to appear early.
  return [...unique.values()].map(item => ({item, rank: -Math.log(Math.max(Math.random(), .000001)) / ((progress[item.region.key]?.misses && progress[item.region.key].streak < 2) ? 3 : 1)})).sort((a,b) => a.rank - b.rank).slice(0, count).map(x => x.item);
}
export function makeOrderedSession(screen: Screen, higherPriorityOnly = false): Item[] {
  const regions = screen.regions
    .filter(region => !higherPriorityOnly || region.category !== 'detail')
    .sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0]);
  // Small differences in font height or annotation position should not reverse
  // the left-to-right order of labels on the same line.
  const rows: Region[][] = [];
  for (const region of regions) {
    const row = rows.find(row => {
      const first = row[0];
      return Math.abs(region.box[1] + region.box[3] / 2 - first.box[1] - first.box[3] / 2)
        <= Math.min(region.box[3], first.box[3]) / 2;
    });
    if (row) row.push(region); else rows.push([region]);
  }
  const seen = new Set<string>();
  return rows.flatMap(row => row.sort((a, b) => a.box[0] - b.box[0]))
    .filter(region => {
      // Keep every occurrence in Explore, but quiz each vocabulary item once.
      if (seen.has(region.key)) return false;
      seen.add(region.key);
      return true;
    }).map(region => ({screen, region}));
}
export function recordAnswer(progress: Progress, key: string, correct: boolean): Progress {
  const old = progress[key] ?? {seen:0, correct:0, misses:0, streak:0, last:0};
  return {...progress, [key]: {seen: old.seen+1, correct: old.correct+Number(correct), misses: old.misses+Number(!correct), streak: correct ? old.streak+1 : 0, last:Date.now()}};
}
export function choicesFor(item: Item, all: Item[]): string[] {
  const local = shuffle(item.screen.regions.filter(r => r.en !== item.region.en).map(r => r.en));
  const others = shuffle(all.filter(i => i.region.en !== item.region.en).map(i => i.region.en));
  return shuffle([item.region.en, ...[...new Set([...local, ...others])].slice(0,3)]);
}
export function readProgress(raw: string | null): Progress {
  try { const value = JSON.parse(raw ?? '{}'); if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([,v]) => { const r=v as RecordEntry; return r && ['seen','correct','misses','streak','last'].every(k => typeof r[k as keyof RecordEntry] === 'number' && Number.isFinite(r[k as keyof RecordEntry]) && r[k as keyof RecordEntry] >= 0); })) as Progress;
  } catch { return {}; }
}
