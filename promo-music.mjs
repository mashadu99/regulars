// A short, calm, original background track for the promo, generated in code (no samples, no licensing).
// Warm major-seventh chords as a soft pad, plus a gentle plucked arpeggio. 16-bit stereo WAV.

const sampleRate = 44100;
const bpm = 76;
const beat = 60 / bpm;

// Fmaj7 – Em7 – Dm7 – Cmaj7, two bars each (MIDI note numbers).
const progression = [
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60],
  [48, 52, 55, 59],
];

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function generateMusicWav(seconds) {
  const length = Math.ceil(seconds * sampleRate);
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  const barLength = beat * 4;
  const chordLength = barLength * 2;

  // Pad: each chord fades in and out, slightly detuned left/right for width.
  for (let start = 0, index = 0; start < seconds; start += chordLength, index += 1) {
    const chord = progression[index % progression.length];
    const from = Math.floor(start * sampleRate);
    const to = Math.min(length, Math.floor((start + chordLength + 1.2) * sampleRate));
    for (let i = from; i < to; i += 1) {
      const t = (i - from) / sampleRate;
      const envelope = Math.min(1, t / 1.2) * Math.min(1, Math.max(0, (chordLength + 1.2 - t) / 1.4));
      let l = 0;
      let r = 0;
      for (const note of chord) {
        const f = freq(note);
        l += Math.sin(2 * Math.PI * f * 0.998 * t) + 0.25 * Math.sin(2 * Math.PI * f * 2 * t);
        r += Math.sin(2 * Math.PI * f * 1.002 * t) + 0.25 * Math.sin(2 * Math.PI * f * 2 * t);
      }
      left[i] += 0.045 * envelope * l;
      right[i] += 0.045 * envelope * r;
    }
  }

  // Arpeggio: eighth notes walking up the chord an octave higher, soft pluck with fast decay.
  const step = beat / 2;
  for (let n = 0; n * step < seconds; n += 1) {
    const time = n * step;
    const chord = progression[Math.floor(time / chordLength) % progression.length];
    const pattern = [0, 1, 2, 3, 2, 1, 2, 3];
    if (n % 16 === 15) continue; // a little breathing room
    const note = chord[pattern[n % pattern.length]] + 12;
    const f = freq(note);
    const from = Math.floor(time * sampleRate);
    const to = Math.min(length, from + Math.floor(1.6 * sampleRate));
    const pan = 0.5 + 0.25 * Math.sin(n * 0.7);
    for (let i = from; i < to; i += 1) {
      const t = (i - from) / sampleRate;
      const envelope = Math.min(1, t / 0.006) * Math.exp(-t * 3.2);
      const tone = Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2 * t) + 0.08 * Math.sin(2 * Math.PI * f * 3 * t);
      const value = 0.11 * envelope * tone;
      left[i] += value * (1 - pan);
      right[i] += value * pan;
    }
  }

  // Soft bass on each bar's root.
  for (let start = 0; start < seconds; start += barLength) {
    const chord = progression[Math.floor(start / chordLength) % progression.length];
    const f = freq(chord[0] - 12);
    const from = Math.floor(start * sampleRate);
    const to = Math.min(length, from + Math.floor(barLength * sampleRate));
    for (let i = from; i < to; i += 1) {
      const t = (i - from) / sampleRate;
      const value = 0.09 * Math.min(1, t / 0.03) * Math.exp(-t * 0.9) * Math.sin(2 * Math.PI * f * t);
      left[i] += value;
      right[i] += value;
    }
  }

  // Fade in/out and write 16-bit PCM.
  const fadeIn = 2 * sampleRate;
  const fadeOut = 3 * sampleRate;
  const data = Buffer.alloc(length * 4);
  for (let i = 0; i < length; i += 1) {
    const fade = Math.min(1, i / fadeIn, (length - i) / fadeOut);
    const l = Math.max(-1, Math.min(1, Math.tanh(left[i] * fade)));
    const r = Math.max(-1, Math.min(1, Math.tanh(right[i] * fade)));
    data.writeInt16LE(Math.round(l * 32767), i * 4);
    data.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}
