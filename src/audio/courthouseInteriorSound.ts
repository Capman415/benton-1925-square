import type { TimeOfDay } from '../scene/atmosphere';

/**
 * Dedicated 1925 Franklin County Courthouse indoor soundscape (100% procedural Web Audio).
 *
 * Layers, all fed into one interior bus that crossfades in as the visitor steps inside
 * (while the outdoor street / bird / car / wind bus is low-passed and ducked to a hush):
 *   - warm indoor room tone + a faint muffled exterior hush (traffic/wind through thick brick)
 *   - steady pendulum wall-clock tick-tock (alternating "tick" and lower "tock")
 *   - occasional distant manual-typewriter bursts: crisp key clacks, then a carriage
 *     return slide and the margin bell
 *   - occasional soft paper / ledger page rustles and subtle wooden floorboard creaks
 *
 * The bus connects to the soundscape master, so the existing mute button, dialogue ducking
 * and context suspend all apply automatically. One-shots are only scheduled while the
 * visitor is inside and sound is on, and every one-shot node disconnects itself when done.
 */
export class CourthouseInteriorSound {
  private readonly ctx: AudioContext;
  private readonly bus: GainNode;
  private readonly pink: AudioBuffer;
  private readonly white: AudioBuffer;
  private roomTone: GainNode | null = null;
  private hush: GainNode | null = null;
  private loops: AudioBufferSourceNode[] = [];
  private timers = new Set<number>();
  private inside = false;
  private tod: TimeOfDay = 'day';
  private tickPhase = 0;
  private nextTickAt = 0;
  private running = false;

  constructor(ctx: AudioContext, destination: AudioNode, pink: AudioBuffer, white: AudioBuffer) {
    this.ctx = ctx;
    this.pink = pink;
    this.white = white;
    this.bus = ctx.createGain();
    this.bus.gain.value = 0;
    this.bus.connect(destination);
    this.buildBeds();
  }

  /** Current interior bus level (diagnostics). */
  get level(): number {
    return this.bus.gain.value;
  }

  private loopSource(buf: AudioBuffer): AudioBufferSourceNode {
    const s = this.ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.start(0, Math.random() * 2);
    this.loops.push(s);
    return s;
  }

  private buildBeds(): void {
    const ctx = this.ctx;
    // Warm room tone: pink noise rolled off above ~320 Hz, with a faint low body around 110 Hz.
    const room = this.loopSource(this.pink);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    lp.Q.value = 0.6;
    const body = ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 110;
    body.Q.value = 0.9;
    body.gain.value = 5;
    const rg = ctx.createGain();
    rg.gain.value = 0.075;
    room.connect(lp).connect(body).connect(rg).connect(this.bus);
    this.roomTone = rg;

    // Muffled exterior hush: very dull, slowly breathing low rumble of the street outside.
    const out = this.loopSource(this.pink);
    const olp = ctx.createBiquadFilter();
    olp.type = 'lowpass';
    olp.frequency.value = 150;
    const og = ctx.createGain();
    og.gain.value = 0.05;
    out.connect(olp).connect(og).connect(this.bus);
    this.hush = og;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 0.018;
    lfo.connect(lfoAmt).connect(og.gain);
    lfo.start();
  }

  /** Called every frame by the outdoor soundscape with the current interior state. */
  update(inside: boolean, tod: TimeOfDay, soundOn: boolean): void {
    const now = this.ctx.currentTime;
    if (inside !== this.inside || tod !== this.tod) {
      this.inside = inside;
      this.tod = tod;
      // Evening: offices are nearly empty, so the hall is more hushed.
      const todLevel = tod === 'evening' ? 0.7 : tod === 'golden' ? 0.88 : 1;
      this.bus.gain.setTargetAtTime(inside ? todLevel : 0, now, inside ? 0.55 : 0.4);
      if (this.roomTone) this.roomTone.gain.setTargetAtTime(tod === 'evening' ? 0.06 : 0.075, now, 0.8);
      if (this.hush) this.hush.gain.setTargetAtTime(tod === 'evening' ? 0.025 : 0.05, now, 0.8);
    }
    const wantRun = inside && soundOn && this.ctx.state === 'running';
    if (wantRun && !this.running) {
      this.running = true;
      this.nextTickAt = now + 0.25;
      this.schedule('typewriter', 4 + Math.random() * 5);
      this.schedule('paper', 3 + Math.random() * 4);
      this.schedule('creak', 6 + Math.random() * 6);
    } else if (!wantRun && this.running) {
      this.running = false;
      for (const id of this.timers) window.clearTimeout(id);
      this.timers.clear();
    }
    if (this.running) this.scheduleClock();
  }

  private schedule(kind: 'typewriter' | 'paper' | 'creak', seconds: number): void {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      if (!this.running) return;
      const evening = this.tod === 'evening';
      const t = this.ctx.currentTime + 0.05;
      if (kind === 'typewriter') {
        // Fewer typists late in the day.
        if (!(evening && Math.random() < 0.6)) this.typewriterBurst(t);
        this.schedule(kind, (evening ? 22 : 11) + Math.random() * (evening ? 20 : 12));
      } else if (kind === 'paper') {
        if (!(evening && Math.random() < 0.4)) this.paperRustle(t);
        this.schedule(kind, (evening ? 12 : 6) + Math.random() * 8);
      } else {
        this.floorCreak(t);
        this.schedule(kind, (evening ? 16 : 9) + Math.random() * 12);
      }
    }, seconds * 1000);
    this.timers.add(id);
  }

  /** Look-ahead scheduler keeps the pendulum perfectly steady regardless of frame rate. */
  private scheduleClock(): void {
    const now = this.ctx.currentTime;
    if (this.nextTickAt < now) this.nextTickAt = now + 0.05;
    while (this.nextTickAt < now + 0.3) {
      this.clockTick(this.nextTickAt, this.tickPhase % 2 === 1);
      this.tickPhase++;
      this.nextTickAt += 1.0;
    }
  }

  private env(dest: AudioNode, t: number, attack: number, dur: number, gain: number): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
    g.connect(dest);
    return g;
  }

  private burst(
    dest: AudioNode,
    t: number,
    o: { dur: number; freq: number; q?: number; gain: number; type?: BiquadFilterType; attack?: number; pink?: boolean; f1?: number },
  ): void {
    const ctx = this.ctx;
    const n = ctx.createBufferSource();
    n.buffer = o.pink ? this.pink : this.white;
    n.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.type ?? 'bandpass';
    f.frequency.setValueAtTime(o.freq, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    f.Q.value = o.q ?? 1.2;
    const a = o.attack ?? 0.002;
    const g = this.env(dest, t, a, o.dur, o.gain);
    n.connect(f).connect(g);
    n.start(t, Math.random() * 2);
    const end = t + a + o.dur + 0.05;
    n.stop(end);
    n.onended = () => {
      n.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  private ring(dest: AudioNode, t: number, f0: number, dur: number, gain: number, f1?: number, type: OscillatorType = 'sine'): void {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = this.env(dest, t, 0.002, dur, gain);
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  /** Pendulum escapement: sharp "tick" one way, slightly lower, softer "tock" the other. */
  private clockTick(t: number, tock: boolean): void {
    const dest = this.bus;
    if (tock) {
      this.burst(dest, t, { dur: 0.014, freq: 1900, q: 3.2, gain: 0.075 });
      this.ring(dest, t, 1250, 0.035, 0.03, 760);
      this.ring(dest, t, 310, 0.06, 0.028, 220, 'triangle');
    } else {
      this.burst(dest, t, { dur: 0.016, freq: 2700, q: 3.4, gain: 0.085 });
      this.ring(dest, t, 1650, 0.032, 0.032, 980);
      this.ring(dest, t, 380, 0.05, 0.022, 280, 'triangle');
    }
  }

  /** Distant manual typewriter: irregular key clacks, a pause, carriage return and margin bell. */
  private typewriterBurst(t0: number): void {
    const ctx = this.ctx;
    // Distance: dull the highs and add a touch of hall tail via a quiet filtered send.
    const dist = ctx.createGain();
    dist.gain.value = 0.55 + Math.random() * 0.25;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3800 + Math.random() * 1800;
    const pan = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.value = (Math.random() * 2 - 1) * 0.6;
      dist.connect(lp).connect(pan).connect(this.bus);
    } else {
      dist.connect(lp).connect(this.bus);
    }
    const tail = ctx.createDelay(0.5);
    tail.delayTime.value = 0.085;
    const tailG = ctx.createGain();
    tailG.gain.value = 0.22;
    lp.connect(tail).connect(tailG).connect(this.bus);

    let t = t0;
    const keys = 7 + Math.floor(Math.random() * 14);
    for (let i = 0; i < keys; i++) {
      // Occasional brief hesitation, like the typist reading the next line.
      if (Math.random() < 0.12) t += 0.25 + Math.random() * 0.3;
      this.keyClack(dist, t, Math.random() < 0.08);
      t += 0.085 + Math.random() * 0.09;
    }
    // Carriage return: lever clack, sliding ratchet whir, end thud, margin bell.
    t += 0.18;
    this.burst(dist, t, { dur: 0.02, freq: 1500, q: 2, gain: 0.09 });
    const slide = 0.32 + Math.random() * 0.12;
    this.burst(dist, t + 0.03, { dur: slide, freq: 2200, f1: 1400, q: 1.4, gain: 0.035, attack: 0.03 });
    for (let r = 0; r < 7; r++) {
      this.burst(dist, t + 0.04 + (r * slide) / 7, { dur: 0.008, freq: 3200, q: 4, gain: 0.025 });
    }
    const end = t + 0.05 + slide;
    this.burst(dist, end, { dur: 0.03, freq: 700, q: 1.5, gain: 0.08 });
    this.ring(dist, end + 0.01, 2637, 0.9, 0.05);
    this.ring(dist, end + 0.01, 2637 * 2.71, 0.45, 0.018);
    this.ring(dist, end + 0.01, 2637 * 5.18, 0.2, 0.006);

    const cleanupMs = (end + 1.4 - ctx.currentTime) * 1000;
    window.setTimeout(() => {
      dist.disconnect();
      lp.disconnect();
      pan?.disconnect();
      tail.disconnect();
      tailG.disconnect();
    }, Math.max(100, cleanupMs));
  }

  private keyClack(dest: AudioNode, t: number, space: boolean): void {
    if (space) {
      // Space bar: duller, woodier thock.
      this.burst(dest, t, { dur: 0.022, freq: 900, q: 1.4, gain: 0.07 });
      this.ring(dest, t, 420, 0.03, 0.025, 300, 'triangle');
      return;
    }
    const f = 2600 + Math.random() * 1800;
    this.burst(dest, t, { dur: 0.012 + Math.random() * 0.008, freq: f, q: 2.2, gain: 0.06 + Math.random() * 0.03 });
    this.ring(dest, t, 1800 + Math.random() * 900, 0.018, 0.018, 1100);
    // Type bar hitting the platen through paper: tiny low thud.
    this.ring(dest, t + 0.002, 520, 0.02, 0.012, 360, 'triangle');
  }

  /** Ledger page turn / paper shuffle: soft filtered noise swells with a few crinkles. */
  private paperRustle(t0: number): void {
    const dest = this.bus;
    const n = 1 + Math.floor(Math.random() * 2);
    let t = t0;
    for (let i = 0; i < n; i++) {
      const dur = 0.28 + Math.random() * 0.35;
      this.burst(dest, t, { dur, freq: 1800 + Math.random() * 1200, f1: 3200, q: 0.8, gain: 0.03, attack: dur * 0.35, type: 'bandpass' });
      const cr = 2 + Math.floor(Math.random() * 3);
      for (let c = 0; c < cr; c++) {
        this.burst(dest, t + Math.random() * dur, { dur: 0.02, freq: 4200 + Math.random() * 2000, q: 2, gain: 0.018 });
      }
      t += dur + 0.15 + Math.random() * 0.3;
    }
  }

  /** Old oak floorboard settling underfoot: slow low groan with a woody resonance. */
  private floorCreak(t: number): void {
    const dest = this.bus;
    const f = 150 + Math.random() * 90;
    const dur = 0.35 + Math.random() * 0.4;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * (1.12 + Math.random() * 0.15), t + dur * 0.6);
    o.frequency.linearRampToValueAtTime(f * 0.95, t + dur);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 620;
    bp.Q.value = 3.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.022, t + dur * 0.3);
    g.gain.linearRampToValueAtTime(0.012, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(bp).connect(g).connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
    o.onended = () => {
      o.disconnect();
      bp.disconnect();
      g.disconnect();
    };
    this.burst(dest, t + dur * 0.8, { dur: 0.05, freq: 240, q: 2, gain: 0.012, pink: true });
  }
}
