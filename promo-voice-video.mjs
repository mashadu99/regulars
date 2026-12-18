// Vertical (9:16) promo video with an English female voice-over and soft background music.
// Run the dev server first, then: DEMO_URL=http://localhost:3000 npm run promo:voice
// Voice: Kokoro (natural, local, voice "af_heart") when `kokoro-js` is installed;
// otherwise Windows' built-in "Microsoft Zira" (System.Speech, Windows only).
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import { generateMusicWav } from './promo-music.mjs';

const baseUrl = process.env.DEMO_URL ?? 'http://127.0.0.1:3000';
const outputPath = path.resolve('public/regulars-promo.mp4');
const workDirectory = await mkdtemp(path.join(os.tmpdir(), 'regulars-promo-'));
const voiceName = 'Microsoft Zira Desktop';

// Each line is spoken while the matching part of the app is on screen.
const narration = {
  intro: 'This is Regulars. Come for the coffee. Stay for the regulars.',
  places: 'Save the cafes you love. Every time you drop by, stamp a visit.',
  tiers: 'One or two visits, and you are trying it out. Three in a month, and you are a regular.',
  reviews: 'Rate the coffee, the food, and whether it is good for work, for studying, or just a quiet hour.',
  people: 'See who else comes to your cafe this month.',
  meet: 'Then, if you like, say yes to a coffee friend. Not a date. Just someone from your corner.',
  notes: 'When you both say yes, you can leave each other a note.',
  outro: 'Regulars. Your corner. Your people.',
};

// ---------- 1. Voice-over: one WAV per line ----------
function wavDurationMs(buffer) {
  const byteRate = buffer.readUInt32LE(28);
  let offset = 12;
  while (offset < buffer.length - 8) {
    const id = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (id === 'data') return Math.round((size / byteRate) * 1000);
    offset += 8 + size;
  }
  throw new Error('Could not read WAV duration');
}

async function voiceWithKokoro() {
  let KokoroTTS;
  try {
    ({ KokoroTTS } = await import('kokoro-js'));
  } catch {
    return false;
  }
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
  for (const [key, text] of Object.entries(narration)) {
    const audio = await tts.generate(text, { voice: 'af_heart', speed: 0.95 });
    audio.save(path.join(workDirectory, `${key}.wav`));
  }
  return true;
}

function voiceWithWindows() {
  const psLines = ['Add-Type -AssemblyName System.Speech', '$s = New-Object System.Speech.Synthesis.SpeechSynthesizer', `$s.SelectVoice('${voiceName}')`, '$s.Rate = -1'];
  for (const [key, text] of Object.entries(narration)) {
    const file = path.join(workDirectory, `${key}.wav`).replace(/'/g, "''");
    psLines.push(`$s.SetOutputToWaveFile('${file}')`, `$s.Speak('${text.replace(/'/g, "''")}')`);
  }
  psLines.push('$s.SetOutputToNull()', '$s.Dispose()');
  const psFile = path.join(workDirectory, 'voice.ps1');
  return writeFile(psFile, psLines.join('\n'), 'utf8').then(() => {
    const speech = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile], { encoding: 'utf8' });
    if (speech.status !== 0) throw new Error(`Voice generation failed: ${speech.stderr}`);
  });
}

if (await voiceWithKokoro()) {
  console.log('Voice: Kokoro af_heart');
} else {
  console.log('Voice: Windows Zira (install kokoro-js for a natural voice)');
  await voiceWithWindows();
}

const voice = {};
for (const key of Object.keys(narration)) {
  voice[key] = { file: path.join(workDirectory, `${key}.wav`), ms: wavDurationMs(await readFile(path.join(workDirectory, `${key}.wav`))) };
}
console.log('Voice-over ready');

// ---------- 2. Screen recording ----------
const size = { width: 540, height: 960 };
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: size, deviceScaleFactor: 2, recordVideo: { dir: workDirectory, size } });
await context.addInitScript(() => {
  // Hide the Next.js dev badge.
  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = 'nextjs-portal{display:none!important}';
    document.head.append(style);
  });
});
const page = await context.newPage();
const recordingStart = Date.now();
page.setDefaultTimeout(10000);
const cues = [];

async function setCaption(text) {
  await page.evaluate((message) => {
    let element = document.getElementById('promo-caption');
    if (!element) {
      element = document.createElement('div');
      element.id = 'promo-caption';
      element.style.cssText = 'position:fixed;z-index:1000;left:20px;right:20px;bottom:28px;padding:14px 18px;border-radius:18px;background:rgba(58,42,34,.92);color:#fffaf4;font:600 17px/1.4 "DM Sans",sans-serif;text-align:center;box-shadow:0 10px 30px rgba(58,42,34,.3);pointer-events:none';
      document.body.append(element);
    }
    element.textContent = message;
    element.hidden = !message;
  }, text);
}

/** Starts a narration line, runs the on-screen actions, then waits until the line has finished. */
async function scene(key, actions = async () => {}, tail = 500) {
  const start = Date.now();
  cues.push({ key, at: start - recordingStart });
  await setCaption(narration[key]);
  await actions();
  const left = voice[key].ms + tail - (Date.now() - start);
  if (left > 0) await page.waitForTimeout(left);
}

async function centerOn(locator) {
  await locator.evaluate((element) => element.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  await page.waitForTimeout(700);
}

async function scrollTop() {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await page.waitForTimeout(500);
}

try {
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.waitForURL('**/login');
  await page.getByText('Stay for the regulars.').waitFor();
  await page.waitForTimeout(600);

  await scene('intro', async () => {
    await page.waitForTimeout(2500);
    await page.getByRole('button', { name: 'Just looking? Try the demo' }).click();
    await page.getByRole('heading', { name: 'Your places' }).waitFor();
  });

  await scene('places', async () => {
    await page.waitForTimeout(1600);
    await page.getByRole('button', { name: 'Stamp a visit to Café Harabi' }).click();
  });

  await scene('tiers', async () => {
    await page.waitForTimeout(1200);
    await centerOn(page.locator('.cafe-row').nth(1));
  });

  await scene('reviews', async () => {
    await scrollTop();
    await page.getByRole('button', { name: 'Reviews and people' }).first().click();
    await page.getByRole('heading', { name: 'Reviews' }).waitFor();
    await centerOn(page.getByRole('group', { name: 'Coffee', exact: true }));
    for (const [legend, score] of [['Coffee', 5], ['Food', 4], ['Good for work', 5], ['Good for studying', 4]]) {
      await page.getByRole('group', { name: legend, exact: true }).locator('label').nth(score - 1).click();
      await page.waitForTimeout(350);
    }
    await page.getByRole('group', { name: 'How loud is it?' }).locator('label').nth(0).click();
    await page.getByLabel('Your take').pressSequentially('Quiet mornings, great window seat.', { delay: 35 });
    await page.getByRole('button', { name: 'Save review' }).click();
  });

  await scene('people', async () => {
    await centerOn(page.getByRole('heading', { name: 'People here this month' }));
    await page.waitForTimeout(900);
    await page.mouse.wheel(0, 320);
  });

  await scene('meet', async () => {
    await scrollTop();
    await page.getByRole('button', { name: /^Meet/ }).click();
    await centerOn(page.locator('.swipe-card'));
    await page.waitForTimeout(1500);
    const box = await page.locator('.swipe-card').boundingBox();
    const y = box.y + box.height * 0.35;
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 180, y, { steps: 18 });
    await page.mouse.up();
    await page.getByRole('dialog').waitFor();
  }, 300);

  await scene('notes', async () => {
    await page.waitForTimeout(900);
    await page.getByRole('dialog').getByRole('button', { name: 'Leave a note' }).click();
    await page.getByLabel('New note').pressSequentially('Hi! Window seat tomorrow?', { delay: 45 });
    await page.getByRole('button', { name: 'Send note' }).click();
  });

  await scene('outro', async () => {
    await page.evaluate(() => {
      const card = document.createElement('div');
      card.style.cssText = 'position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#f6efe6;animation:appear 500ms ease both';
      card.innerHTML = '<span style="width:96px;height:96px;display:grid;place-items:center;border-radius:50%;background:#a94f35;color:#fffaf4;box-shadow:0 0 0 12px #f3e2d7"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg></span>'
        + '<div style="font:500 54px Fraunces,Georgia,serif;color:#3a2a22">regulars</div>'
        + '<div style="font:italic 24px/1.4 Fraunces,Georgia,serif;color:#6f5d50;text-align:center">Your corner.<br>Your people.</div>';
      document.body.append(card);
    });
    await setCaption('');
  }, 1400);
} finally {
  await context.close();
  await browser.close();
}
const videoSeconds = (Date.now() - recordingStart) / 1000;

// ---------- 3. Background music ----------
const musicFile = path.join(workDirectory, 'music.wav');
await writeFile(musicFile, generateMusicWav(videoSeconds + 1));
console.log('Music ready');

// ---------- 4. Put picture, voice and music together ----------
const recorded = await page.video().path();
if (!ffmpegPath) throw new Error('The ffmpeg-static executable could not be found.');
const inputs = ['-y', '-i', recorded];
const filters = [];
cues.forEach((cue, index) => {
  inputs.push('-i', voice[cue.key].file);
  filters.push(`[${index + 1}:a]aresample=44100,adelay=${cue.at}|${cue.at}[a${index}]`);
});
const musicInput = cues.length + 1;
inputs.push('-i', musicFile);
filters.push(`${cues.map((_, index) => `[a${index}]`).join('')}amix=inputs=${cues.length}:normalize=0,pan=stereo|c0=c0|c1=c0,asplit=2[voice][key]`);
// Music sits low, with a little room reverb, and dips further whenever she speaks.
filters.push(`[${musicInput}:a]volume=0.45,lowpass=f=3200,aecho=0.8:0.6:70|130:0.22|0.12[music]`);
filters.push('[music][key]sidechaincompress=threshold=0.03:ratio=3:attack=60:release=500[ducked]');
filters.push('[voice][ducked]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.95[mix]');
filters.push('[0:v]scale=1080:1920:flags=lanczos,format=yuv420p[video]');
const result = spawnSync(ffmpegPath, [
  ...inputs,
  '-filter_complex', filters.join(';'),
  '-map', '[video]', '-map', '[mix]',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-r', '30',
  '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', videoSeconds.toFixed(2),
  outputPath,
], { encoding: 'utf8' });
if (result.status !== 0) throw new Error(`ffmpeg failed: ${result.stderr.slice(-1500)}`);
console.log(`Promo saved to ${outputPath}`);
