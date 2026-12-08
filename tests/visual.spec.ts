import {test,expect} from '@playwright/test';
test('Capture desktop and mobile review screens',async({page})=>{
  await page.setViewportSize({width:1440,height:1100});await page.goto('/');
  await page.screenshot({path:'/tmp/screenwise-desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/screenwise-mobile.png',fullPage:true});
  await expect(page.locator('.screenshot')).toBeVisible();
});
