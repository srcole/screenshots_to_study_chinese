import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import data from './data.json';
import { choicesFor, eligible, makeOrderedSession, makeSession, readProgress, recordAnswer } from './learning';
import type { Category, Filter, Item, Progress, Region, Screen } from './learning';
import './style.css';
import { usePronunciation } from './pronunciation';

const screens = data as Screen[];
const screenIds = new Set(screens.map(s => s.id));
const apps = [...new Set(screens.map(s => s.app))];
const appNames: Record<string, string> = { Amap: '高德地图', Dianping: '大众点评', '12306': '铁路 12306', ColorOS: '手机设置', Phone: '联系人', Photos: '相册', Camera: '相机', Taobao: '淘宝', Meituan: '美团', Xiaohongshu: '小红书', 'China Mobile': '中国移动', Ctrip: '携程', Didi: '滴滴出行', Doubao: '豆包', Xiaoyuzhou: '小宇宙', Dingdong: '叮咚买菜' };
const all = screens.flatMap(screen => screen.regions.map(region => ({ screen, region })));
const uniqueCount = new Set(all.map(i => i.region.key)).size;
const imageUrl = (s: Screen) => `${import.meta.env.BASE_URL}screenshots/${s.file}`;
const STORAGE = 'screenwise-progress-v1';
const SCREEN_REVIEW_STORAGE = 'screenwise-screen-review-v1';
function load() { try { return readProgress(localStorage.getItem(STORAGE)); } catch { return {}; } }
function loadScreenReviews(): Record<string,string[]> {
  try {
    const raw = JSON.parse(localStorage.getItem(SCREEN_REVIEW_STORAGE) ?? '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter((entry): entry is [string,string[]] => screenIds.has(entry[0]) && Array.isArray(entry[1]) && entry[1].every(key => typeof key === 'string')));
  } catch { return {}; }
}
function App() {
  const pronunciation = usePronunciation();
  const [page, setPage] = useState<'explore'|'practice'|'progress'>('explore');
  const [screenId, setScreenId] = useState('sort');
  const screen = screens.find(s => s.id === screenId)!;
  const [selected, setSelected] = useState<Region>(screen.regions.find(r=>r.category==='interface') ?? screen.regions[0]);
  const [search,setSearch] = useState('');
  const [reviewCategory,setReviewCategory] = useState<Category|'all'>('interface');
  const [practiceCategory,setPracticeCategory] = useState<Category|'everyday'|'all'>('everyday');
  const [translations,setTranslations] = useState(true);
  const [zoom,setZoom] = useState(false);
  const [progress,setProgress] = useState<Progress>(load);
  const [screenReviews,setScreenReviews] = useState<Record<string,string[]>>(loadScreenReviews);
  const [storageError,setStorageError] = useState(false);
  const [mode,setMode] = useState<'meaning'|'find'|'ordered'>('meaning');
  const [scope,setScope] = useState('all');
  const [filter,setFilter] = useState<Filter>('all');
  const [length,setLength] = useState(10);
  const [hints,setHints] = useState(false);
  const [orderedHighPriority,setOrderedHighPriority] = useState(false);
  const [session,setSession] = useState<Item[]>([]);
  const [index,setIndex] = useState(0);
  const [answers,setAnswers] = useState<boolean[]>([]);
  const [answered,setAnswered] = useState(false);
  const [picked,setPicked] = useState<string|null>(null);
  const [choices,setChoices] = useState<string[]>([]);
  const [finished,setFinished] = useState(false);
  const [confirmReset,setConfirmReset] = useState(false);
  const answerLock = useRef(false);
  const imageContainer = useRef<HTMLDivElement>(null);
  const current = session[index];
  const studied = Object.values(progress).filter(p => p.seen>0).length;
  const mastered = Object.values(progress).filter(p => p.streak>=2).length;
  const mistakes = Object.values(progress).filter(p => p.misses>0 && p.streak<2).length;
  const attempts = Object.values(progress).reduce((n,p)=>n+p.seen,0);
  const correct = Object.values(progress).reduce((n,p)=>n+p.correct,0);
  const pool = all.filter(i => scope === 'all' || i.screen.app === scope || i.screen.id === scope);
  const orderedScreen = screens.find(s => s.id === scope) ?? screens[0];
  const practicePool = pool.filter(i => practiceCategory === 'all' || (practiceCategory === 'everyday' ? i.region.category !== 'detail' : i.region.category === practiceCategory));
  const available = mode === 'ordered' ? makeOrderedSession(orderedScreen, orderedHighPriority).length : new Set(eligible(practicePool,progress,filter).map(i => i.region.key)).size;
  const reviewRegions = screen.regions.filter(r => reviewCategory === 'all' || r.category === reviewCategory);
  const searchedReviewRegions = reviewRegions.filter(r => `${r.zh} ${r.pinyin} ${r.en}`.toLowerCase().includes(search.toLowerCase()));
  useEffect(() => { try { localStorage.setItem(STORAGE,JSON.stringify(progress)); setStorageError(false); } catch { setStorageError(true); } },[progress]);
  useEffect(() => { try { localStorage.setItem(SCREEN_REVIEW_STORAGE,JSON.stringify(screenReviews)); } catch { setStorageError(true); } },[screenReviews]);
  function revealTarget(selector:string) {
    const viewport=imageContainer.current;
    const target=viewport?.querySelector(selector);
    if(viewport && target) {
      const v=viewport.getBoundingClientRect(), t=target.getBoundingClientRect();
      viewport.scrollTo({top:viewport.scrollTop+t.top-v.top-viewport.clientHeight/2+t.height/2, left:Math.max(0,viewport.scrollLeft+t.left-v.left-viewport.clientWidth/2+t.width/2),behavior:'smooth'});
    }
  }
  useEffect(() => {
    if (page==='practice' && current && mode!=='find' && !finished) {
      requestAnimationFrame(() => revealTarget('.hotspot.active'));
    }
  },[page,current,mode,finished]);
  function chooseScreen(id:string) { const next=screens.find(s=>s.id===id)!; setScreenId(id); setSelected(next.regions.find(r=>reviewCategory==='all'||r.category===reviewCategory) ?? next.regions[0]); setSearch(''); setZoom(false); }
  function selectRegion(r:Region, fromList=false) {
    setSelected(r);
    if (fromList) requestAnimationFrame(()=>revealTarget(`[data-region="${r.id}"]`));
  }
  function start(items?:Item[]) {
    const next=items ?? (mode==='ordered' ? makeOrderedSession(orderedScreen,orderedHighPriority) : makeSession(practicePool,progress,filter,length));
    if (!next.length) return;
    pronunciation.stop();
    setSession(next); setIndex(0); setAnswers([]); setAnswered(false); setPicked(null); setFinished(false); answerLock.current=false;
    setChoices(choicesFor(next[0],all)); setZoom(false);
  }
  function answer(ok:boolean,value:string) {
    if(answerLock.current || !current || finished) return;
    answerLock.current=true; setPicked(value); setAnswered(true); setAnswers(a=>[...a,ok]);
    if (pronunciation.enabled) pronunciation.speak(current.region.zh);
    setProgress(p=>recordAnswer(p,current.region.key,ok));
    if (ok) setScreenReviews(previous => ({...previous, [current.screen.id]: [...new Set([...(previous[current.screen.id] ?? []), current.region.key])]}));
  }
  function next() {
    pronunciation.stop();
    if(index+1>=session.length) {setFinished(true);return;}
    const n=index+1; setIndex(n); setAnswered(false);setPicked(null);answerLock.current=false;setChoices(choicesFor(session[n],all));
    if(imageContainer.current) imageContainer.current.scrollTop=0;
  }
  function navigate(nextPage: typeof page) { pronunciation.stop(); setPage(nextPage); setSession([]); setFinished(false);setZoom(false); }
  function renderImage(s:Screen, game=false, gameRegions?:Region[]) {
    const regions = game ? (gameRegions ?? s.regions) : s.regions.filter(r => reviewCategory === 'all' || r.category === reviewCategory);
    return <div className={`image-viewport ${zoom?'zoomed':''}`} ref={imageContainer}>
      <div className="screenshot" style={{width:zoom?'620px':undefined}}>
        <img src={imageUrl(s)} alt={`${s.app}: ${s.title} interface screenshot`} draggable={false}/>
        {regions.map(r=> {
          const active=game ? r.id===current?.region.id : r.id===selected.id;
          const show= !game || mode==='find' || active;
          if(!show) return null;
          return <button key={r.id} data-region={r.id} className={`hotspot ${(!game || mode!=='find' || answered) && active?'active':''} ${game&&mode==='find'&&!answered?'unrevealed':''} ${game&&answered&&r.id===picked&&!active?'wrong':''}`}
            style={{left:`${r.box[0]}%`,top:`${r.box[1]}%`,width:`${r.box[2]}%`,height:`${r.box[3]}%`}}
            aria-label={game && !answered ? (mode==='find' ? `Select ${r.zh}` : 'Highlighted phrase') : `${r.zh}: ${r.en}`}
            aria-pressed={!game ? active : undefined} disabled={game&&(mode!=='find'||answered)}
            onClick={()=>game ? answer(r.key===current.region.key,r.id) : selectRegion(r)}/>
        })}
      </div>
    </div>;
  }
  return <>
    <header className="header"><a className="brand" href="#" onClick={e=>{e.preventDefault();navigate('explore');}}><span className="brand-mark">字</span><span>screenwise<span className="brand-sub">CHINESE IN CONTEXT</span></span></a>
      <nav aria-label="Main navigation">{(['explore','practice','progress'] as const).map(p=><button key={p} className={page===p?'nav-active':''} onClick={()=>navigate(p)}>{p==='explore'?'Explore':p==='practice'?'Practice':'My progress'}</button>)}</nav><span className="local-badge">Saved on this device</span></header>
    <main>
    {storageError&&<div role="alert" className="notice">Your browser could not save progress. You can keep practicing, but this session may not be remembered.</div>}
    {page==='explore'&&<>
      <div className="page-heading"><div><p className="eyebrow">YOUR EVERYDAY CHINESE, DECODED</p><h1>A little more familiar.<span>One screen at a time.</span></h1><p>Learn the words that help you find your way.</p></div><button className="primary" onClick={()=>{setScope(screen.id);navigate('practice');}}>Practice this screen</button></div>
      <div className="workspace">
        <aside className="library panel"><div className="panel-heading"><h2>Your screens</h2><span className="count">{screens.length}</span></div>
          {apps.map(app=><section key={app}><h3 className="group-label">{appNames[app] ?? app} <span>{app}</span></h3>{screens.filter(s=>s.app===app).map(s=><button key={s.id} data-screen-id={s.id} className={`screen-item ${s.id===screenId?'selected':''}`} onClick={()=>chooseScreen(s.id)}><img src={imageUrl(s)} alt=""/><span><strong>{s.title}</strong><small>{s.regions.length} phrases</small></span>{s.id===screenId&&<span className="selected-mark">●</span>}</button>)}</section>)}
          <p className="library-note">Real screens.<br/>Real-life confidence.</p>
        </aside>
        <section className="viewer panel"><div className="viewer-heading"><div><span className="app-pill">{screen.app}</span><h2>{screen.title}</h2></div><button className="quiet" onClick={()=>setZoom(!zoom)} aria-pressed={zoom}>{zoom?'Fit screen':'Zoom in'}</button></div>
          <div className="review-filter"><label>Show <select aria-label="Phrase category" value={reviewCategory} onChange={e=>{const value=e.target.value as Category|'all';setReviewCategory(value);const next=screen.regions.find(r=>value==='all'||r.category===value);if(next)setSelected(next);}}><option value="interface">Everyday interface phrases</option><option value="app">App-specific phrases</option><option value="detail">Names, numbers & details</option><option value="all">All catalogued text</option></select></label><span>{reviewRegions.length} of {screen.regions.length} items</span></div>{renderImage(screen)}<div className="viewer-footer"><span className="legend-square"/> Tap an outlined phrase to explore it</div>
        </section>
        <section className="phrases panel"><div className="panel-heading"><h2>In this screen</h2><span className="count">{reviewRegions.length}/{screen.regions.length}</span></div>
          <div className="phrase-detail" aria-live="polite"><span className="eyebrow">SELECTED PHRASE</span><h2 lang="zh-Hans">{selected.zh}</h2><p className="pinyin">{selected.pinyin}</p><p className="meaning">{selected.en}</p><p className="phrase-note">{selected.note || screen.description}</p></div>
          <label className="search"><span className="sr-only">Search phrases</span><input placeholder="Find a phrase…" value={search} onChange={e=>setSearch(e.target.value)}/><span aria-hidden="true">⌕</span></label>
          <label className="toggle"><input type="checkbox" checked={translations} onChange={e=>setTranslations(e.target.checked)}/> Show pinyin & meanings</label>
          <div className="phrase-list">{searchedReviewRegions.map((r,i)=><button key={r.id} className={`phrase-row ${selected.id===r.id?'selected':''}`} onClick={()=>selectRegion(r,true)}><span className="row-number">{String(i+1).padStart(2,'0')}</span><span><strong lang="zh-Hans">{r.zh}</strong>{translations&&<><small className="pinyin">{r.pinyin}</small><small>{r.en}</small></>}<small className={`category-label category-${r.category}`}>{r.category==='interface'?'Everyday interface':r.category==='app'?'App phrase':'Specific detail'}{r.confidence==='partial'?' · cropped':r.confidence==='uncertain'?' · uncertain':''}</small></span>{progress[r.key]?.streak>=2&&<span className="learned" aria-label="Familiar">✓</span>}</button>)}{searchedReviewRegions.length===0&&<p className="empty">No matching phrases. Try another word.</p>}</div>
        </section>
      </div>
    </>}
    {page==='practice'&&!session.length&&<>
      <div className="page-heading"><div><p className="eyebrow">A SMALL PRACTICE, A USEFUL SKILL</p><h1>Make yourself at home.</h1><p>Build confidence with the interfaces you actually use.</p></div></div>
      <div className="setup-layout"><section className="panel setup"><h2>How would you like to practice?</h2><div className="mode-options">
        <button className={`mode-card ${mode==='meaning'?'selected':''}`} onClick={()=>setMode('meaning')} aria-pressed={mode==='meaning'}><span className="mode-icon">译</span><strong>Guess the meaning</strong><p>A highlighted phrase. Four possible meanings. Find the right one.</p><span className="mode-tag">RECOGNIZE & REMEMBER</span></button>
        <button className={`mode-card ${mode==='ordered'?'selected':''}`} onClick={()=>{setMode('ordered');if(!screens.some(s=>s.id===scope))setScope(screens.find(s=>s.app===scope)?.id??screens[0].id);}} aria-pressed={mode==='ordered'}><span className="mode-icon">↘</span><strong>Study one screen in order</strong><p>Review each distinct phrase once, from top to bottom and left to right.</p><span className="mode-tag">ONE SCREEN · EVERY PHRASE</span></button>
        <button className={`mode-card ${mode==='find'?'selected':''}`} onClick={()=>setMode('find')} aria-pressed={mode==='find'}><span className="mode-icon">◎</span><strong>Find the button</strong><p>Read an English prompt, then tap the matching Chinese on the screen.</p><span className="mode-tag">PUT IT INTO PRACTICE</span></button></div>
        <div className="settings-grid"><label>{mode==='ordered'?'Choose screenshot':'Practice from'}<select value={scope} onChange={e=>setScope(e.target.value)}>{mode!=='ordered'&&<><option value="all">All screenshots</option><optgroup label="Apps">{apps.map(app=><option key={app} value={app}>{appNames[app] ?? app} ({app})</option>)}</optgroup></>}<optgroup label="Screenshots">{screens.map(s=>{const vocabularyCount=new Set(s.regions.map(r=>r.key)).size;const correctlyGuessed=new Set(s.regions.filter(r=>screenReviews[s.id]?.includes(r.key)).map(r=>r.key)).size;return <option key={s.id} value={s.id}>{s.app} · {s.title}{mode==='ordered'?` — ${correctlyGuessed}/${vocabularyCount} guessed correctly`:''}</option>;})}</optgroup></select></label>
        {mode==='ordered'&&<label className="toggle settings-toggle"><input type="checkbox" checked={orderedHighPriority} onChange={e=>setOrderedHighPriority(e.target.checked)}/> Higher priority phrases only</label>}
        {mode!=='ordered'&&<><label>Phrase category<select value={practiceCategory} onChange={e=>setPracticeCategory(e.target.value as Category|'all'|'everyday')}><option value="everyday">Everyday & app phrases</option><option value="interface">Everyday interface phrases</option><option value="app">App-specific phrases</option><option value="detail">Names, numbers & details</option><option value="all">All catalogued text</option></select></label>
        <label>Focus<select value={filter} onChange={e=>setFilter(e.target.value as Filter)}><option value="all">All phrases</option><option value="new">Unseen phrases</option><option value="mistakes">Previous mistakes</option></select></label>
        <label>Session length<select value={length} onChange={e=>setLength(Number(e.target.value))}>{[5,10,20].map(n=><option key={n} value={n}>{n} questions</option>)}</select></label></>}
        <label className="toggle settings-toggle"><input type="checkbox" checked={hints} onChange={e=>setHints(e.target.checked)}/> Pinyin hints</label><label className="toggle settings-toggle"><input type="checkbox" checked={pronunciation.enabled} disabled={!pronunciation.supported} onChange={e=>pronunciation.toggle(e.target.checked)}/> Read Chinese aloud after answering</label>{!pronunciation.supported&&<p className="phrase-note">Pronunciation is unavailable in this browser.</p>}</div>
        <div className="start-row"><p>{mode==='ordered'?`${available} questions · One screenshot · In reading order${orderedHighPriority?' · Higher priority':''}`:available ? `${Math.min(length,available)} questions · Untimed · No pressure` : filter==='mistakes'?'No mistakes to revisit in this selection. Try all phrases.':'No unseen phrases in this selection. Try all phrases or another screen.'}</p><button className="primary" disabled={!available} onClick={()=>start()}>Start practice</button></div></section>
        <aside className="practice-aside"><span className="big-hanzi">学以致用</span><p className="pinyin">xué yǐ zhì yòng</p><h2>Put what you learn<br/>into practice.</h2><p>A few phrases can make a whole app feel less unfamiliar.</p><div className="mini-stats"><strong>{uniqueCount}</strong><span>useful phrases</span><strong>{screens.length}</strong><span>real screenshots</span></div></aside></div>
    </>}
    {page==='practice'&&session.length>0&&!finished&&current&&<>
      <div className="session-bar"><button className="quiet" onClick={()=>{pronunciation.stop();setSession([]);setZoom(false);}}>End session</button><span>{mode==='ordered'?'One screenshot · In order':mode==='meaning'?'Guess the meaning':'Find the button'}</span><strong>{index+1} / {session.length}</strong></div><progress value={index} max={session.length} aria-label="Session progress"/>
      <div className="game-layout"><section className="viewer panel"><div className="viewer-heading"><div><span className="app-pill">{current.screen.app}</span><h2>{current.screen.title}</h2></div><button className="quiet" onClick={()=>setZoom(!zoom)}>{zoom?'Fit screen':'Zoom in'}</button></div>{renderImage(current.screen,true,mode==='find'?session.filter(i=>i.screen.id===current.screen.id).map(i=>i.region):[current.region])}<div className="viewer-footer">{mode==='find'?'Tap the Chinese phrase that matches the prompt.':'Look for the green highlight.'}</div></section>
      <section className="question-panel"><p className="eyebrow">QUESTION {index+1}</p><h1>{mode==='find'?'Find this on the screen.':'What does this mean?'}</h1><div className="question-phrase"><h2 lang={mode==='find'?'en':'zh-Hans'}>{mode==='find'?current.region.en:current.region.zh}</h2>{hints&&<p className="pinyin">{current.region.pinyin}</p>}</div>
        {mode!=='find'?<div className="answers">{choices.map((choice,i)=><button key={choice} disabled={answered} className={`answer ${answered&&choice===current.region.en?'correct':''} ${answered&&picked===choice&&choice!==current.region.en?'incorrect':''}`} onClick={()=>answer(choice===current.region.en,choice)}><span>{String.fromCharCode(65+i)}</span>{choice}{answered&&choice===current.region.en&&<b>✓</b>}</button>)}</div>:<p className="find-help">The outlined areas are tappable. Scroll or zoom to see the whole screenshot.</p>}
        {!answered&&<button className="quiet skip" onClick={()=>answer(false,'skip')}>I don’t know yet</button>}
        {answered&&<div className={`feedback ${answers[answers.length-1]?'success':''}`} role="status"><strong>{answers[answers.length-1]?'That’s right. Nicely done.':'A useful one to remember.'}</strong><h3 lang="zh-Hans">{current.region.zh}</h3><p className="pinyin">{current.region.pinyin}</p><p>{current.region.en}</p>{current.region.note&&<p className="phrase-note">{current.region.note}</p>}{pronunciation.supported&&<button className="quiet" onClick={()=>pronunciation.speak(current.region.zh)}>Listen again</button>}{pronunciation.error&&<p className="phrase-note">{pronunciation.error}</p>}<button autoFocus className="primary" onClick={next}>{index+1===session.length?'See results':'Next question'}</button></div>}
      </section></div>
    </>}
    {page==='practice'&&finished&&<section className="results panel"><span className="result-symbol">✓</span><p className="eyebrow">SESSION COMPLETE</p><h1>A little more familiar.</h1><p>You practiced {session.length} useful phrases in context.</p><div className="score">{answers.filter(Boolean).length}<span> / {session.length}</span></div><p>correct on the first try</p><div className="result-actions">{answers.some(a=>!a)&&<button className="primary" onClick={()=>start(session.filter((_,i)=>!answers[i]))}>Retry {answers.filter(a=>!a).length} missed</button>}<button className="secondary" onClick={()=>{setSession([]);setFinished(false);}}>New session</button></div>
      <div className="result-list">{session.map((item,i)=><div key={item.region.id}><span className={answers[i]?'status-ok':'status-missed'}>{answers[i]?'✓':'↻'}</span><span><strong lang="zh-Hans">{item.region.zh}</strong><small className="pinyin">{item.region.pinyin}</small><small>{item.region.en}</small></span><button className="quiet" onClick={()=>{chooseScreen(item.screen.id);setSelected(item.region);navigate('explore');}}>Review</button></div>)}</div></section>}
    {page==='progress'&&<>
      <div className="page-heading"><div><p className="eyebrow">SMALL STEPS ADD UP</p><h1>Your growing vocabulary.</h1><p>Progress follows each phrase across all your screenshots.</p></div><button className="primary" onClick={()=>{setFilter(mistakes?'mistakes':'all');setScope('all');navigate('practice');}}>{mistakes?'Practice mistakes':'Start practicing'}</button></div>
      <div className="stats-grid">{[[studied,'Phrases practiced'],[mastered,'Familiar phrases'],[mistakes,'To revisit'],[attempts?`${Math.round(correct/attempts*100)}%`:'—','Answer accuracy']].map(([value,label])=><div className="panel stat" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
      <section className="panel progress-panel"><div className="panel-heading"><h2>Your phrase collection</h2><span>{studied} / {uniqueCount}</span></div><p className="phrase-note">Two correct answers in a row mark a phrase as familiar. Missed phrases return more often during practice.</p>{!studied?<div className="empty-state"><span>知</span><h2>Your first phrase is waiting.</h2><p>Finish a practice question to start your collection.</p></div>:<div className="collection">{[...new Map(all.map(i=>[i.region.key,i])).values()].filter(i=>progress[i.region.key]?.seen).sort((a,b)=>(progress[a.region.key].streak>=2?1:0)-(progress[b.region.key].streak>=2?1:0)).map(({region:r,screen:s})=><button className="collection-item" key={r.key} onClick={()=>{chooseScreen(s.id);setSelected(r);navigate('explore');}}><span><strong lang="zh-Hans">{r.zh}</strong><small className="pinyin">{r.pinyin}</small><small>{r.en}</small></span><span className={`status-pill ${progress[r.key].streak>=2?'familiar':''}`}>{progress[r.key].streak>=2?'Familiar':progress[r.key].misses?'Revisit':'Learning'}</span></button>)}</div>}</section>
      <div className="reset-area"><p>Progress is stored in this browser. Clearing browser data removes it.</p>{!confirmReset?<button className="quiet" onClick={()=>setConfirmReset(true)}>Reset progress</button>:<div><span>Erase all saved practice history? </span><button className="danger" onClick={()=>{setProgress({});setScreenReviews({});setConfirmReset(false);}}>Erase progress</button><button className="quiet" onClick={()=>setConfirmReset(false)}>Cancel</button></div>}</div>
    </>}
    </main><footer className="footer"><span>screenwise <span className="footer-dot">·</span> Learn it where you use it.</span><span>{screens.length} screens · {apps.length} apps · Your own pace</span></footer>
  </>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
