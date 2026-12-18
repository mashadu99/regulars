import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';

const baseUrl = process.env.DEMO_URL ?? 'http://127.0.0.1:3000';
const videoPath = path.resolve('public/regulars-demo.webm');
const mp4Path = path.resolve('public/regulars-demo.mp4');
const videoDirectory = await mkdtemp(path.join(os.tmpdir(), 'regulars-demo-'));
await mkdir(path.dirname(videoPath), { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
console.log('Edge launched');
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: videoDirectory, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();
page.setDefaultTimeout(7000);
const video = page.video();

async function caption(text, duration = 1500) {
  await page.evaluate((message) => {
    let element = document.getElementById('demo-caption');
    if (!element) {
      element = document.createElement('div');
      element.id = 'demo-caption';
      element.style.cssText = 'position:fixed;z-index:1000;left:24px;bottom:22px;max-width:420px;padding:12px 16px;background:#17211c;color:#fff;font:600 14px "DM Sans",sans-serif;border-left:4px solid #d8f353;box-shadow:0 8px 26px #17211c33;pointer-events:none;transition:opacity 180ms ease';
      document.body.append(element);
    }
    element.textContent = message;
  }, text);
  await page.waitForTimeout(duration);
}

try {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  console.log('Demo page loaded');
  await page.getByRole('heading', { name: 'Your places' }).waitFor();
  await page.waitForTimeout(900);
  await caption('REGULARS  /  A little more belonging, at your own pace.');

  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await page.waitForTimeout(650);
  await page.getByRole('button', { name: 'Discover', exact: true }).click();
  console.log('Discover view opened');
  await caption('Find a neighborhood cafe. No GPS, no tracking.');

  await page.getByLabel('Add a cafe of your own').fill('Morning Ritual');
  await page.getByRole('button', { name: 'Add cafe' }).click();
  await page.getByRole('heading', { name: 'Morning Ritual' }).waitFor();
  console.log('Custom cafe added');
  await caption('Add the places you already love.', 700);

  const visitButton = page.getByRole('button', { name: 'Log a visit to Morning Ritual' });
  await caption('Log a visit whenever you drop by.', 700);
  await visitButton.click();
  console.log('Visit 1 logged');
  await page.waitForTimeout(250);
  await visitButton.click();
  console.log('Visit 2 logged');
  await page.waitForTimeout(250);
  await visitButton.click();
  console.log('Visit 3 logged');
  const customCafeBadge = page.locator('.cafe-row').filter({ hasText: 'Morning Ritual' }).locator('.regular-badge');
  const badgeCount = await customCafeBadge.count();
  console.log(`Custom cafe regular badge count: ${badgeCount}`);
  if (badgeCount !== 1) throw new Error('The third visit did not unlock the custom cafe wall.');
  console.log('Three visits logged; wall unlocked');
  await caption('Three visits in a month. You are a regular.', 700);

  await page.getByRole('button', { name: 'The wall' }).click();
  await page.getByText('DEMO PROFILES', { exact: true }).waitFor();
  console.log('Regulars wall opened');
  await caption('The wall is open. Meet familiar faces, quietly.', 700);

  await page.getByRole('button', { name: 'Say hi' }).first().click();
  console.log('Chat opened');
  await page.getByLabel('New message').fill('Nice to see another regular here!');
  console.log('Chat message composed');
  await page.getByRole('button', { name: 'Send message' }).click();
  console.log('Chat message submitted');
  await page.getByText('Nice to see another regular here!').waitFor();
  console.log('Demo message sent');
  await caption('Say hi when it feels right. No pressure.', 700);

  console.log('Closing recording context');
  await context.close();
  console.log('Saving WebM file');
  await video.saveAs(videoPath);
  if (!ffmpegPath) throw new Error('The ffmpeg-static executable could not be found.');
  const conversion = spawnSync(ffmpegPath, [
    '-hide_banner', '-y', '-i', videoPath, '-an', '-c:v', 'libx264', '-preset',
    'fast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4Path,
  ], { stdio: 'inherit' });
  if (conversion.error) throw conversion.error;
  if (conversion.status !== 0) throw new Error('Could not convert the demo to MP4.');
  console.log(`Demo videos saved to ${videoPath} and ${mp4Path}`);
} finally {
  await browser.close();
}