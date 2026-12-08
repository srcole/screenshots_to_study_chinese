import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { choicesFor, eligible, makeSession, readProgress, recordAnswer } from './learning.ts';
import type { Screen } from './learning.ts';
const screens:Screen[]=JSON.parse(readFileSync(new URL('./data.json',import.meta.url),'utf8'));
const all=screens.flatMap(screen=>screen.regions.map(region=>({screen,region})));
test('Every screenshot asset exists and annotations fit inside the image',()=>{
  assert.equal(screens.length,146);
  const ids=new Set();
  for(const s of screens){assert.ok(existsSync(new URL('../public/screenshots/'+s.file,import.meta.url)));assert.ok(s.regions.length>=5);
    for(const r of s.regions){assert.ok(!ids.has(r.id));ids.add(r.id);assert.ok(r.zh&&r.en&&r.pinyin);assert.equal(r.box.length,4);const [x,y,w,h]=r.box;assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100,r.id);}
  }
});
test('A session has unique phrases, respects length, and does not mutate the dataset',()=>{
  const original=all.map(i=>i.region.id);const session=makeSession(all,{},'all',20);
  assert.equal(session.length,20);assert.equal(new Set(session.map(i=>i.region.key)).size,20);assert.deepEqual(all.map(i=>i.region.id),original);
});
test('Mistakes stay eligible until two consecutive correct answers, across screens',()=>{
  const key=all.find(i=>i.region.zh==='打车')!.region.key;
  let p=recordAnswer({},key,false);assert.ok(eligible(all,p,'mistakes').length>1);
  assert.ok(!eligible(all,p,'new').some(i=>i.region.key===key));
  p=recordAnswer(p,key,true);assert.ok(eligible(all,p,'mistakes').length>0);
  p=recordAnswer(p,key,true);assert.equal(eligible(all,p,'mistakes').length,0);
  p=recordAnswer(p,key,false);assert.equal(p[key].streak,0);assert.equal(p[key].seen,4);assert.equal(p[key].correct,2);
});
test('Empty filters and small pools produce safe bounded sessions',()=>{
  assert.deepEqual(makeSession(all,{},'mistakes',10),[]);
  assert.equal(makeSession(all.slice(0,2),{},'all',10).length,2);
});
test('All multiple choice questions have four distinct answers including the correct one',()=>{
  for(const item of all){const choices=choicesFor(item,all);assert.equal(choices.length,4);assert.equal(new Set(choices).size,4);assert.ok(choices.includes(item.region.en));}
});
test('Corrupt or invalid saved progress is safely ignored',()=>{
  for(const s of ['invalid','null','[]','{"bad":{"seen":"x"}}'])assert.deepEqual(readProgress(s),{});
  const p=recordAnswer({},'word',true);assert.deepEqual(readProgress(JSON.stringify(p)),p);
});
