import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Screen } from '../src/learning';
const data:Screen[]=JSON.parse(readFileSync(new URL('../src/data.json',import.meta.url),'utf8'));
test('Explore all screens, search phrases, select highlights, and zoom', async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  for(const s of data){
    await page.locator(`[data-screen-id="${s.id}"]`).click();
    await expect(page.locator('.screenshot img')).toHaveJSProperty('complete',true);
    await expect(page.locator('.screenshot img')).not.toHaveJSProperty('naturalWidth',0);
    await expect(page.locator('.hotspot')).toHaveCount(s.regions.filter(r=>r.category==='interface').length);
  }
  await page.getByRole('button',{name:/Sort the results .*phrases/}).click();
  await page.getByRole('textbox',{name:'Search phrases'}).fill('Nearest');
  await expect(page.locator('.phrase-row')).toHaveCount(1);
  await page.locator('.phrase-row').click();
  await expect(page.locator('.phrase-detail')).toContainText('距离优先');
  await page.getByRole('button',{name:'Zoom in'}).click();
  await expect(page.locator('.image-viewport')).toHaveClass(/zoomed/);
  expect(errors).toEqual([]);
});
test('Meaning quiz records a mistake, supports retry, and persists progress',async({page})=>{
  await page.goto('./');await page.getByRole('button',{name:'Practice',exact:true}).click();
  await page.getByLabel('Practice from').selectOption('sort');await page.getByLabel('Session length').selectOption('5');
  await page.getByRole('button',{name:'Start practice'}).click();
  for(let i=0;i<5;i++){
    const zh=await page.locator('.question-phrase h2').innerText();
    const correct=data.find(s=>s.id==='sort')!.regions.find(r=>r.zh===zh)!.en;
    if(i===0)await page.getByRole('button',{name:'I don’t know yet'}).click();
    else await page.locator('.answer').filter({hasText:correct}).click();
    await page.getByRole('button',{name:i===4?'See results':'Next question'}).click();
  }
  await expect(page.locator('.score')).toContainText('4 / 5');
  await page.getByRole('button',{name:'Retry 1 missed'}).click();
  await expect(page.locator('.session-bar')).toContainText('1 / 1');
  const zh=await page.locator('.question-phrase h2').innerText();
  const correct=data.find(s=>s.id==='sort')!.regions.find(r=>r.zh===zh)!.en;
  await page.locator('.answer').filter({hasText:correct}).click();
  await page.getByRole('button',{name:'See results'}).click();
  await page.reload();await page.getByRole('button',{name:'My progress'}).click();
  await expect(page.locator('.stat').first()).toContainText('5');
  await expect(page.locator('.collection-item')).toHaveCount(5);
});
test('Find game grades tapped regions and prevents duplicate answers',async({page})=>{
  await page.goto('./');await page.getByRole('button',{name:'Practice',exact:true}).click();
  await page.getByRole('button',{name:/Find the button Read/}).click();
  await page.getByLabel('Practice from').selectOption('sort');await page.getByRole('button',{name:'Start practice'}).click();
  const en=await page.locator('.question-phrase h2').innerText();
  const r=data.find(s=>s.id==='sort')!.regions.find(r=>r.en===en)!;
  await page.locator(`[data-region="${r.id}"]`).click();
  await expect(page.getByRole('status')).toContainText('That’s right');
  await expect(page.locator('.hotspot').first()).toBeDisabled();
  const p=await page.evaluate(()=>JSON.parse(localStorage.getItem('screenwise-progress-v1')!));
  expect(p[r.key].seen).toBe(1);
});
test('Mobile layout fits the viewport and review and practice remain usable',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('./');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator('.phrase-row').filter({hasText:'距离优先'}).click();await expect(page.locator('.phrase-detail')).toContainText('Nearest first');
  await page.getByRole('button',{name:'Practice this screen'}).click();await page.getByRole('button',{name:'Start practice'}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole('button',{name:'I don’t know yet'}).click();await expect(page.getByRole('status')).toBeVisible();
});
test('Empty mistake pool and corrupt storage recover gracefully',async({page})=>{
  await page.goto('./');await page.evaluate(()=>localStorage.setItem('screenwise-progress-v1','broken'));await page.reload();
  await page.getByRole('button',{name:'Practice',exact:true}).click();await page.getByLabel('Focus').selectOption('mistakes');
  await expect(page.getByRole('button',{name:'Start practice'})).toBeDisabled();
  await expect(page.locator('.start-row')).toContainText('No mistakes');
});
test('Ordered screenshot review displays the unique count and never repeats a phrase',async({page})=>{
  const screen=data.find(s=>s.id==='facilities')!;
  const count=new Set(screen.regions.map(r=>r.key)).size;
  await page.goto('./');
  await page.getByRole('button',{name:'Practice',exact:true}).click();
  await page.getByRole('button',{name:/Study one screen in order/}).click();
  await page.getByLabel('Choose screenshot').selectOption(screen.id);
  await expect(page.locator('.start-row')).toContainText(`${count} questions`);
  await page.getByRole('button',{name:'Start practice'}).click();
  const seen=new Set<string>();
  for(let i=0;i<count;i++){
    await expect(page.locator('.session-bar')).toContainText(`${i+1} / ${count}`);
    const id=await page.locator('.hotspot.active').getAttribute('data-region');
    const region=screen.regions.find(r=>r.id===id)!;
    expect(seen.has(region.key)).toBe(false);seen.add(region.key);
    await page.getByRole('button',{name:'I don’t know yet'}).click();
    await page.getByRole('button',{name:i===count-1?'See results':'Next question'}).click();
  }
  await expect(page.locator('.score')).toContainText(`0 / ${count}`);
  await page.getByRole('button',{name:'New session',exact:true}).click();
  await page.getByLabel('Higher priority phrases only').check();
  const priorityCount=new Set(screen.regions.filter(r=>r.category!=='detail').map(r=>r.key)).size;
  await expect(page.locator('.start-row')).toContainText(`${priorityCount} questions`);
});

for (const mode of ['meaning', 'find', 'ordered']) {
  test(`Chinese pronunciation follows answers in ${mode} practice`, async ({page}) => {
    await page.addInitScript(() => {
      const calls: {text: string; lang: string; voice: string}[] = [];
      Object.assign(window, {spokenPhrases: calls, speechCancels: 0});
      Object.defineProperty(window, 'speechSynthesis', {value: {
        getVoices: () => [{name: 'English', lang: 'en-US'}, {name: 'Mandarin', lang: 'zh-CN'}],
        cancel: () => { (window as any).speechCancels++; },
        speak: (utterance: SpeechSynthesisUtterance) => calls.push({text: utterance.text, lang: utterance.lang, voice: utterance.voice!.name}),
      }});
      Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: class {
        text: string;
        constructor(text: string) { this.text = text; }
      }});
    });
    await page.goto('./');
    await page.getByRole('button', {name: 'Practice', exact: true}).click();
    if (mode === 'find') await page.getByRole('button', {name: /Find the button Read/}).click();
    if (mode === 'ordered') await page.getByRole('button', {name: /Study one screen in order/}).click();
    await page.getByLabel(mode === 'ordered' ? 'Choose screenshot' : 'Practice from').selectOption('sort');
    await page.getByRole('button', {name: 'Start practice'}).click();
    expect(await page.evaluate(() => (window as any).spokenPhrases)).toEqual([]);
    for (const response of ['correct', 'wrong', 'skip']) {
      const prompt = await page.locator('.question-phrase h2').innerText();
      const target = data.find(s => s.id === 'sort')!.regions.find(r => mode === 'find' ? r.en === prompt : r.zh === prompt)!;
      if (response === 'skip') await page.getByRole('button', {name: 'I don’t know yet'}).click();
      else if (mode === 'find') {
        await (response === 'correct' ? page.locator(`[data-region="${target.id}"]`) : page.locator(`.hotspot:not([data-region="${target.id}"])`).first()).click();
      } else {
        const correct = page.locator('.answer').filter({hasText: target.en});
        await (response === 'correct' ? correct : page.locator('.answer').filter({hasNotText: target.en}).first()).click();
      }
      await expect(page.locator('.feedback')).toBeVisible();
      const before = await page.evaluate(() => (window as any).spokenPhrases);
      expect(before.at(-1)).toEqual({text: target.zh, lang: 'zh-CN', voice: 'Mandarin'});
      await page.getByRole('button', {name: 'Listen again'}).click();
      const after = await page.evaluate(() => (window as any).spokenPhrases);
      expect(after.length).toBe(before.length + 1);
      expect(after.at(-1)).toEqual(before.at(-1));
      const cancels = await page.evaluate(() => (window as any).speechCancels);
      await page.getByRole('button', {name: 'Next question'}).click();
      expect(await page.evaluate(() => (window as any).speechCancels)).toBeGreaterThan(cancels);
    }
    await page.getByRole('button', {name: 'End session'}).click();
    await page.getByLabel('Read Chinese aloud after answering').uncheck();
    await page.reload();
    await page.getByRole('button', {name: 'Practice', exact: true}).click();
    await expect(page.getByLabel('Read Chinese aloud after answering')).not.toBeChecked();
    await page.getByRole('button', {name: 'Start practice'}).click();
    await page.getByRole('button', {name: 'I don’t know yet'}).click();
    expect(await page.evaluate(() => (window as any).spokenPhrases)).toEqual([]);
    await page.getByRole('button', {name: 'Listen again'}).click();
    expect(await page.evaluate(() => (window as any).spokenPhrases.length)).toBe(1);
  });
}

test('Practice works when speech is unsupported', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', {value: undefined}));
  await page.goto('./');
  await page.getByRole('button', {name: 'Practice', exact: true}).click();
  await expect(page.getByLabel('Read Chinese aloud after answering')).toBeDisabled();
  await page.getByRole('button', {name: 'Start practice'}).click();
  await page.getByRole('button', {name: 'I don’t know yet'}).click();
  await expect(page.locator('.feedback')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Listen again'})).toHaveCount(0);
});
