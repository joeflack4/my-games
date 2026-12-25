// A tiny 16-bit style sound chip: tunes are written as text, with chords, bass, arpeggio, drums and echo filled in.
export interface Song { bpm: number; chords: string; lead: string; bass?: string; arp?: number; drums?: string; voice?: 'pulse' | 'bell' | 'string'; loop?: boolean; vol?: number }
const N: Record<string, number> = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);
const note = (s: string) => { const m = /^([A-G][#b]?)(\d)$/.exec(s)!; return N[m[1]] + 12 * (+m[2] + 1); };
const chord = (s: string) => { const m = /^([A-G][#b]?)(m?)(7?)$/.exec(s)!, r = N[m[1]]; return [r, r + (m[2] ? 3 : 4), r + 7]; };

class Audio {
  ctx?: AudioContext; out!: GainNode; mus!: GainNode; fx!: GainNode; send!: GainNode; noise!: AudioBuffer; pulse!: PeriodicWave;
  muted = false; song?: Song; pos = 0; next = 0; timer = 0; lead: string[] = []; chords: number[][] = [];
  unlock() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext()); const comp = c.createDynamicsCompressor(); comp.connect(c.destination);
      this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : 0.8; this.out.connect(comp);
      this.mus = c.createGain(); this.mus.gain.value = 0.5; this.mus.connect(this.out); this.fx = c.createGain(); this.fx.gain.value = 0.7; this.fx.connect(this.out);
      const d = c.createDelay(1), fb = c.createGain(), lp = c.createBiquadFilter(); d.delayTime.value = 0.17; fb.gain.value = 0.34; lp.frequency.value = 2400; this.send = c.createGain(); this.send.gain.value = 0.3;
      this.send.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.out);
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const b = this.noise.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
      const re = new Float32Array(24), im = new Float32Array(24); for (let i = 1; i < 24; i++) im[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * 0.25); this.pulse = c.createPeriodicWave(re, im);
      this.next = c.currentTime + 0.05; this.timer = window.setInterval(() => this.sched(), 40);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) void this.ctx.resume();
  }
  mute(v: boolean) { this.muted = v; if (this.ctx) this.out.gain.value = v ? 0 : 0.8; }
  hidden(h: boolean) { if (this.ctx) void (h ? this.ctx.suspend() : this.ctx.resume()); }
  play(s?: Song) {
    if (s === this.song) return; this.song = s; this.pos = 0; if (!s) return;
    this.lead = s.lead.replace(/\|/g, ' ').trim().split(/\s+/); this.chords = s.chords.trim().split(/\s+/).map(chord); if (this.ctx) this.next = this.ctx.currentTime + 0.05;
  }
  private sched() {
    const c = this.ctx!, s = this.song; if (!s || c.state !== 'running') return; if (this.next < c.currentTime) this.next = c.currentTime + 0.02;
    const len = 30 / s.bpm, V = s.vol ?? 1;
    while (this.next < c.currentTime + 0.18) {
      const i = this.pos, t = this.next, total = this.lead.length; if (i >= total) { if (s.loop === false) { this.song = undefined; return; } this.pos = 0; continue; }
      const ch = this.chords[Math.floor(i / 8) % this.chords.length], tok = this.lead[i];
      if (tok !== '-' && tok !== '.') {
        let n = 1; while (this.lead[i + n] === '-') n++; const f = mtof(note(tok)), v = s.voice ?? 'pulse';
        if (v === 'string') { this.tone(f, t, n * len, 'sawtooth', 0.1 * V, { a: 0.04, lp: 2000, e: 1 }); this.tone(f * 1.005, t, n * len, 'sawtooth', 0.07 * V, { a: 0.04, lp: 1800 }); }
        else if (v === 'bell') { this.tone(f, t, n * len + 0.3, 'sine', 0.2 * V, { dec: 1, e: 1 }); this.tone(f * 3, t, 0.12, 'sine', 0.05 * V, { dec: 1 }); }
        else { this.tone(f, t, n * len * 0.92, 'pulse', 0.13 * V, { vib: n > 2, e: 1 }); this.tone(f / 2, t, n * len * 0.9, 'triangle', 0.08 * V); }
      }
      const b = (s.bass ?? 'r.r.5.r.')[i % 8]; if (b !== '.') this.tone(mtof(36 + ch[0] + (b === '5' ? 7 : b === 'o' ? 12 : 0)), t, len * 0.9, 'triangle', 0.3 * V, { lp: 900 });
      const a = s.arp ?? 1; if (a) for (let k = 0; k < 2; k++) if (a === 1 || k === 0) this.tone(mtof(60 + ch[(i * 2 + k) % 3] + ((i * 2 + k) % 6 > 2 ? 12 : 0)), t + (k * len) / 2, len * 0.4, 'square', 0.026 * V, { e: 1, dec: 1 });
      if (i % 8 === 0) for (const n of ch) this.tone(mtof(60 + n), t, len * 7.6, 'sawtooth', 0.02 * V, { a: 0.08, lp: 1100 });
      const d = (s.drums ?? 'k.h.s.h.')[i % (s.drums?.length ?? 8)]; if (d === 'k' || d === 'K') this.kick(t, V); if (d === 's') this.hiss(t, 0.13, 0.22 * V, 1400, this.mus); if (d === 'h' || d === 'K') this.hiss(t, 0.035, 0.08 * V, 7000, this.mus);
      this.pos++; this.next += len;
    }
  }
  private kick(t: number, V: number) { const o = this.ctx!.createOscillator(), g = this.ctx!.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.1); g.gain.setValueAtTime(0.5 * V, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g).connect(this.mus); o.start(t); o.stop(t + 0.18); }
  tone(f: number, t: number, d: number, w: OscillatorType | 'pulse', v: number, o: { a?: number; lp?: number; to?: number; vib?: boolean; dec?: number; e?: number; fx?: boolean } = {}) {
    const c = this.ctx!, os = c.createOscillator(), g = c.createGain(), bus = o.fx ? this.fx : this.mus, a = o.a ?? 0.005;
    if (w === 'pulse') os.setPeriodicWave(this.pulse); else os.type = w; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.008, t + 0.3); l.connect(lg).connect(os.frequency); l.start(t); l.stop(t + d + 0.05); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (o.dec) g.gain.exponentialRampToValueAtTime(0.0008, t + d); else { g.gain.setValueAtTime(v * 0.85, t + Math.max(a, d * 0.7)); g.gain.linearRampToValueAtTime(0.0001, t + d); }
    let n: AudioNode = os; if (o.lp) { const l = c.createBiquadFilter(); l.frequency.value = o.lp; os.connect(l); n = l; } n.connect(g); g.connect(bus); if (o.e) g.connect(this.send); os.start(t); os.stop(t + d + 0.03);
  }
  hiss(t: number, d: number, v: number, hp: number, bus: AudioNode = this.fx, lp = 0) {
    const c = this.ctx!, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.noise; s.loop = true; f.type = lp ? 'lowpass' : 'highpass'; f.frequency.value = lp || hp;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(f).connect(g).connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
  }
}
export const audio = new Audio();

type T = (f: number, at: number, d: number, w: OscillatorType | 'pulse', v: number, to?: number) => void;
const S: Record<string, (t: T, h: (at: number, d: number, v: number, hp: number, lp?: number) => void) => void> = {
  blip: (t) => t(620, 0, 0.03, 'square', 0.05), select: (t) => { t(660, 0, 0.08, 'pulse', 0.2); t(990, 0.08, 0.16, 'pulse', 0.2); },
  jump: (t) => t(260, 0, 0.16, 'pulse', 0.16, 620), throw: (t, h) => { t(1500, 0, 0.09, 'triangle', 0.18, 500); h(0, 0.07, 0.12, 5000); },
  hit: (t, h) => { t(300, 0, 0.09, 'square', 0.18, 110); h(0, 0.07, 0.25, 2000); }, pop: (t, h) => { t(420, 0, 0.18, 'pulse', 0.22, 80); h(0, 0.16, 0.25, 900); },
  hurt: (t) => { t(520, 0, 0.12, 'pulse', 0.24, 260); t(260, 0.1, 0.18, 'pulse', 0.24, 120); }, pick: (t) => { t(880, 0, 0.07, 'pulse', 0.18); t(1320, 0.07, 0.14, 'pulse', 0.18); },
  heal: (t) => [523, 659, 784, 1047].forEach((f, i) => t(f, i * 0.06, 0.14, 'pulse', 0.18)), power: (t) => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => t(f, i * 0.05, 0.16, 'pulse', 0.2)),
  bark: (t, h) => { t(480, 0, 0.07, 'sawtooth', 0.3, 760); t(700, 0.06, 0.1, 'sawtooth', 0.3, 260); h(0, 0.12, 0.12, 1500); }, pugbark: (t, h) => { t(260, 0, 0.09, 'sawtooth', 0.35, 420); t(400, 0.08, 0.12, 'sawtooth', 0.35, 150); h(0, 0.15, 0.15, 900); },
  boom: (t, h) => { t(140, 0, 0.5, 'triangle', 0.6, 30); h(0, 0.6, 0.6, 0, 900); }, rocket: (t, h) => { h(0, 1.1, 0.4, 0, 1800); t(1400, 0, 0.7, 'sawtooth', 0.1, 220); },
  phone: (t) => { for (let i = 0; i < 6; i++) t(i % 2 ? 1180 : 1480, i * 0.07, 0.06, 'square', 0.13); }, door: (t, h) => { h(0, 0.09, 0.5, 0, 500); t(95, 0, 0.16, 'square', 0.2, 50); },
  engine: (t, h) => { t(60, 0, 1.4, 'sawtooth', 0.3, 260); t(91, 0, 1.4, 'sawtooth', 0.2, 390); h(0, 0.5, 0.12, 0, 1600); }, screech: (t, h) => { t(1900, 0, 0.45, 'sawtooth', 0.06, 1300); h(0, 0.45, 0.14, 3500); },
  horn: (t) => { t(311, 0, 0.35, 'sawtooth', 0.16); t(392, 0, 0.35, 'sawtooth', 0.16); }, roar: (t, h) => { t(130, 0, 0.7, 'sawtooth', 0.35, 55); t(97, 0, 0.7, 'square', 0.2, 41); h(0, 0.6, 0.2, 0, 1200); },
  heart: (t) => { t(1047, 0, 0.12, 'sine', 0.18); t(1568, 0.09, 0.22, 'sine', 0.18); }, scratch: (_, h) => { for (let i = 0; i < 3; i++) h(i * 0.09, 0.06, 0.35, 2600); },
  clang: (t, h) => { t(820, 0, 0.25, 'square', 0.12, 780); t(1230, 0, 0.2, 'square', 0.09, 1190); h(0, 0.06, 0.25, 3000); }, beep: (t) => t(960, 0, 0.09, 'sine', 0.14), caw: (t) => { t(900, 0, 0.12, 'sawtooth', 0.14, 600); t(850, 0.16, 0.14, 'sawtooth', 0.14, 520); },
  untie: (t, h) => { h(0, 0.12, 0.2, 2500); t(500, 0, 0.14, 'pulse', 0.18, 1000); }, siren: (t) => { for (let i = 0; i < 4; i++) t(i % 2 ? 620 : 900, i * 0.3, 0.3, 'triangle', 0.16, i % 2 ? 900 : 620); },
  spit: (t) => t(200, 0, 0.16, 'pulse', 0.18, 500), honk: (t) => { t(330, 0, 0.1, 'sawtooth', 0.22, 290); t(300, 0.12, 0.16, 'sawtooth', 0.22, 250); },
};
export function sfx(n: keyof typeof S | string) {
  const c = audio.ctx; if (!c || c.state !== 'running' || !S[n]) return; const t0 = c.currentTime;
  S[n]((f, at, d, w, v, to) => audio.tone(f, t0 + at, d, w, v, { to, fx: true, dec: 1 }), (at, d, v, hp, lp) => audio.hiss(t0 + at, d, v, hp, audio.fx, lp ?? 0));
}
