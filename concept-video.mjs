import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';

const baseUrl = process.env.DEMO_URL ?? 'http://127.0.0.1:3000';
const webmPath = path.resolve('public/regulars-concept.webm');
const mp4Path = path.resolve('public/regulars-concept.mp4');
const tempDirectory = await mkdtemp(path.join(os.tmpdir(), 'regulars-concept-'));
await mkdir(path.dirname(webmPath), { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  recordVideo: { dir: tempDirectory, size: { width: 1920, height: 1080 } },
});
const page = await context.newPage();
page.setDefaultTimeout(15000);
const video = page.video();

try {
  await page.goto(`${baseUrl}/regulars-promo.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0), null, { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForTimeout(900);

  await page.waitForTimeout(3200);
  await page.evaluate(() => window.showScene(1));
  await page.waitForTimeout(900);
  const visitButton = page.getByRole('button', { name: 'Log a visit' });
  await visitButton.click();
  await page.waitForTimeout(650);
  await visitButton.click();
  await page.waitForTimeout(650);
  await visitButton.click();
  await page.getByText("YOU'RE A REGULAR").waitFor();
  await page.waitForTimeout(2200);

  await page.evaluate(() => window.showScene(2));
  await page.waitForTimeout(3900);
  await page.evaluate(() => window.showScene(3));
  await page.waitForTimeout(900);
  await page.getByLabel('Write a demo message').fill('That window seat is the best one.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.showScene(4));
  await page.waitForTimeout(4200);

  await context.close();
  await video.saveAs(webmPath);
  if (!ffmpegPath) throw new Error('The ffmpeg-static executable could not be found.');
  const conversion = spawnSync(ffmpegPath, [
    '-hide_banner', '-nostdin', '-y', '-i', webmPath, '-an', '-c:v', 'libx264', '-preset',
    'fast', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4Path,
  ], { stdio: ['ignore', 'inherit', 'inherit'] });
  if (conversion.error) throw conversion.error;
  if (conversion.status !== 0) throw new Error('Could not convert the concept film to MP4.');
  console.log(`Concept film saved to ${mp4Path}`);
} finally {
  await browser.close();
}