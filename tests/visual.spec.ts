import {test,expect} from '@playwright/test';
test('Capture desktop review screen',async({page})=>{
  await page.setViewportSize({width:1440,height:1100});await page.goto('./');
  await expect(page.locator('.screenshot img')).toHaveJSProperty('complete',true,{timeout:20000});
  await page.screenshot({path:'/tmp/screenwise-desktop.png',fullPage:true});
});
test('Capture mobile review screen',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('./');
  await expect(page.locator('.screenshot img')).toHaveJSProperty('complete',true,{timeout:20000});
  await page.locator('.viewer').scrollIntoViewIfNeeded();
  await page.screenshot({path:'/tmp/screenwise-mobile.png'});
  await page.locator('.phrase-detail').scrollIntoViewIfNeeded();
  await page.screenshot({path:'/tmp/screenwise-mobile-phrases.png'});
});
