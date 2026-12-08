import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { choicesFor, eligible, makeOrderedSession, makeSession, readProgress, recordAnswer } from './learning.ts';
import type { Screen } from './learning.ts';
const screens:Screen[]=JSON.parse(readFileSync(new URL('./data.json',import.meta.url),'utf8'));
const all=screens.flatMap(screen=>screen.regions.map(region=>({screen,region})));
test('Every screenshot asset exists and annotations fit inside the image',()=>{
  const assets=readdirSync(new URL('../public/screenshots/',import.meta.url)).filter(file=>/\.(jpg|png|webp)$/i.test(file));
  assert.deepEqual(screens.map(s=>s.file).sort(),assets.sort());
  assert.equal(new Set(screens.map(s=>s.id)).size,screens.length);
  const ids=new Set();
  for(const s of screens){assert.ok(existsSync(new URL('../public/screenshots/'+s.file,import.meta.url)));assert.ok(s.regions.length>=5);
    for(const r of s.regions){assert.ok(!ids.has(r.id));ids.add(r.id);assert.ok(r.zh&&r.en&&r.pinyin);assert.equal(r.box.length,4);const [x,y,w,h]=r.box;assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100,r.id);}
  }
});
test('A physical text occurrence is catalogued only once, even with different translations',()=>{
  const normalize=(s:string)=>s.normalize('NFKC').replace(/[\s\p{P}]/gu,'').toLowerCase();
  for(const screen of screens)for(let i=0;i<screen.regions.length;i++){
    const a=screen.regions[i];
    for(const b of screen.regions.slice(i+1)){
      if(normalize(a.zh)!==normalize(b.zh))continue;
      const [ax,ay,aw,ah]=a.box,[bx,by,bw,bh]=b.box;
      const overlap=Math.max(0,Math.min(ax+aw,bx+bw)-Math.max(ax,bx))*Math.max(0,Math.min(ay+ah,by+bh)-Math.max(ay,by));
      assert.ok(overlap/Math.min(aw*ah,bw*bh)<0.7,`${screen.id}: duplicate ${a.zh}`);
    }
  }
});
test('Ordered review follows visual rows, asks repeated vocabulary once, and preserves source data',()=>{
  const base=screens[0].regions[0];
  const region=(id:string,key:string,box:number[],category:'interface'|'detail'='interface')=>({...base,id,key,zh:key,box,category});
  const screen:Screen={...screens[0],regions:[
    region('right','right',[60,10,15,2]),
    region('left','left',[5,10.2,15,2]),
    region('repeat','left',[5,30,15,2]),
    region('duplicate','left',[5,10.2,15,2]),
    region('name','name',[5,20,15,2],'detail'),
  ]};
  const before=JSON.stringify(screen);
  assert.deepEqual(makeOrderedSession(screen).map(i=>i.region.id),['left','right','name']);
  assert.deepEqual(makeOrderedSession(screen,true).map(i=>i.region.id),['left','right']);
  assert.equal(JSON.stringify(screen),before);
  for(const s of screens){
    const session=makeOrderedSession(s);
    assert.equal(session.length,new Set(s.regions.map(r=>r.key)).size);
    assert.equal(new Set(session.map(i=>i.region.key)).size,session.length);
    assert.ok(makeOrderedSession(s,true).every(i=>i.region.category!=='detail'));
  }
});
test('Audited screens retain their actual app, controls, and text positions',()=>{
  const profile=screens.find(s=>s.id==='screen-17-46-25')!;
  assert.equal(profile.app,'Xiaohongshu');
  const notifications=screens.find(s=>s.id==='screen-16-43-43')!;
  assert.ok(notifications.regions.some(r=>r.zh==='手机系统通知'));
  assert.ok(!notifications.regions.some(r=>r.zh==='加入购物车'));
  const caption=screens.find(s=>s.id==='screen-18-01-22')!.regions.find(r=>r.zh==='实时字幕')!;
  assert.ok(caption.box[0]>35 && caption.box[0]<45 && caption.box[1]>65 && caption.box[1]<70);
  const facilities=screens.find(s=>s.id==='facilities')!;
  assert.equal(facilities.regions.filter(r=>r.zh==='确定').length,1);
  assert.equal(facilities.regions.filter(r=>r.zh==='重置').length,1);
  assert.ok(facilities.regions.some(r=>r.zh==='20人以上包厢'));
  assert.ok(screens.find(s=>s.id==='screen-17-55-06')!.regions.some(r=>r.zh==='豆包'));
  assert.ok(screens.find(s=>s.id==='screen-18-04-31')!.regions.some(r=>r.zh==='购物车'));
  const ticket=screens.find(s=>s.id==='screen-17-59-22')!.regions.find(r=>r.zh==='1日票')!;
  assert.ok(ticket.box[3]<3,'Ticket label must not include the back arrow above it');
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
