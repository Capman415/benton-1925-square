import { assetUrl } from '../assetUrl';
import type { TimeOfDay } from '../scene/atmosphere';

/**
 * 1925 Benton Public Square spatial soundscape.
 *
 * Everything exterior runs through one "exterior" bus that is low-passed and
 * attenuated when the visitor steps inside the Courthouse, giving a hushed,
 * historic-hall feel. Positional emitters use distance attenuation plus a
 * stereo pan computed from the listener's forward vector (works in every
 * browser that supports Web Audio, including Safari's older prefixed API).
 */

export interface SoundscapeFrame {
  /** Listener position in feet (camera). */
  x: number;
  y: number;
  z: number;
  /** Listener yaw in radians; forward = (sin yaw, 0, cos yaw). */
  yaw: number;
  inside: boolean;
  tod: TimeOfDay;
  /** True while the player is actually walking (WASD / touch). */
  moving: boolean;
  /** Cruising Model T positions (feet). */
  cars: ReadonlyArray<{ x: number; z: number }>;
  /** Orbit/overview mode: listener is high above the square. */
  overview: boolean;
}

interface Emitter {
  gain: GainNode;
  pan: StereoPannerNode | null;
  x: number;
  y: number;
  z: number;
  refDist: number;
  rolloff: number;
  maxGain: number;
  /** Extra low-pass that closes with distance (air absorption). */
  air?: BiquadFilterNode;
  airNear: number;
  airFar: number;
}

const VICTROLA_POS = { x: 157.5, y: 6, z: 123.2 }; // Stegmeyer-Woolard Drug (Victrola Shop) doorway, East Side
const CAPITOL_POS = { x: 196, y: 8, z: 172 }; // Capitol Theatre entrance, north front of block 10
const CLOCK_POS = { x: 0, y: 110, z: 0 }; // Courthouse clock tower
const TRAIN_POS = { x: -900, y: 20, z: -700 }; // distant rail line NW of the Square
const HORSE_POS = { x: -74, y: 4, z: 153 }; // hitched horse, South Side cart by A. D. Jackson Saddlery

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

export class Soundscape {
  private ctx: AudioContext | null = null;
  private built = false;
  private master: GainNode | null = null;
  private exterior: GainNode | null = null;
  private exteriorLP: BiquadFilterNode | null = null;
  private dayBed: GainNode | null = null;
  private eveningBed: GainNode | null = null;
  private emitters: Emitter[] = [];
  private carEmitter: Emitter | null = null;
  private horseEmitter: Emitter | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private noisePink: AudioBuffer | null = null;
  private noiseWhite: AudioBuffer | null = null;
  private on = false;
  private suspendTimer: number | null = null;
  private timers: number[] = [];
  private stepDistance = 0;
  private lastX = Number.NaN;
  private lastZ = Number.NaN;
  private stepToggle = false;
  private lastInside = false;
  private loadErrors: string[] = [];

  get enabled(): boolean {
    return this.on;
  }

  get supported(): boolean {
    return getAudioContextCtor() !== null;
  }

  /** Diagnostics for automated checks. */
  status(): Record<string, unknown> {
    return {
      supported: this.supported,
      on: this.on,
      contextState: this.ctx?.state ?? 'none',
      loaded: [...this.buffers.keys()],
      loadErrors: this.loadErrors,
      masterGain: this.master?.gain.value ?? 0,
      inside: this.lastInside,
    };
  }

  async setEnabled(on: boolean): Promise<void> {
    if (on) await this.turnOn();
    else this.turnOff();
  }

  async toggle(): Promise<boolean> {
    await this.setEnabled(!this.on);
    return this.on;
  }

  private async turnOn(): Promise<void> {
    const Ctor = getAudioContextCtor();
    if (!Ctor) return;
    if (!this.ctx) this.ctx = new Ctor();
    const ctx = this.ctx;
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        /* ignore */
      }
    }
    if (!this.built) {
      this.build();
      void this.loadTracks();
    }
    this.on = true;
    const now = ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setTargetAtTime(0.9, now, 0.6);
  }

  private turnOff(): void {
    this.on = false;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0, now, 0.35);
    this.suspendTimer = window.setTimeout(() => {
      this.suspendTimer = null;
      if (!this.on && ctx.state === 'running') void ctx.suspend().catch(() => undefined);
    }, 1800);
  }

  // ---------------------------------------------------------------- graph

  private build(): void {
    const ctx = this.ctx!;
    this.built = true;
    this.noisePink = this.makeNoise(true);
    this.noiseWhite = this.makeNoise(false);

    const master = ctx.createGain();
    master.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 12;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.01;
    limiter.release.value = 0.25;
    master.connect(limiter).connect(ctx.destination);
    this.master = master;

    // Exterior bus (muffled when inside the Courthouse)
    const extLP = ctx.createBiquadFilter();
    extLP.type = 'lowpass';
    extLP.frequency.value = 18000;
    extLP.Q.value = 0.5;
    const ext = ctx.createGain();
    ext.gain.value = 1;
    extLP.connect(ext).connect(master);
    this.exteriorLP = extLP;
    this.exterior = ext;

    this.buildAmbience();
    this.buildVictrola();
    this.buildCapitol();
    this.buildCar();
    this.horseEmitter = this.makeEmitter(HORSE_POS, 10, 1.3, 0.5);

    this.scheduleClock(9);
    this.scheduleTrain(22);
    this.scheduleBirds(3);
    this.scheduleHorse(5);
  }

  private makeNoise(pink: boolean): AudioBuffer {
    const ctx = this.ctx!;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    if (!pink) {
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } else {
      // Paul Kellet pink noise approximation
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
    }
    return buf;
  }

  private loopNoise(buf: AudioBuffer): AudioBufferSourceNode {
    const src = this.ctx!.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.start(0, Math.random() * 2);
    return src;
  }

  private makeEmitter(
    pos: { x: number; y: number; z: number },
    refDist: number,
    rolloff: number,
    maxGain: number,
    air?: { near: number; far: number },
    dest?: AudioNode,
  ): Emitter {
    const ctx = this.ctx!;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    let pan: StereoPannerNode | null = null;
    let tail: AudioNode = gain;
    if (typeof ctx.createStereoPanner === 'function') {
      pan = ctx.createStereoPanner();
      gain.connect(pan);
      tail = pan;
    }
    let airFilter: BiquadFilterNode | undefined;
    if (air) {
      airFilter = ctx.createBiquadFilter();
      airFilter.type = 'lowpass';
      airFilter.frequency.value = air.near;
      tail.connect(airFilter);
      tail = airFilter;
    }
    tail.connect(dest ?? this.exterior!);
    const e: Emitter = {
      gain,
      pan,
      x: pos.x,
      y: pos.y,
      z: pos.z,
      refDist,
      rolloff,
      maxGain,
      air: airFilter,
      airNear: air?.near ?? 20000,
      airFar: air?.far ?? 20000,
    };
    this.emitters.push(e);
    return e;
  }

  private buildAmbience(): void {
    const ctx = this.ctx!;
    // Daylight bed: warm summer breeze + faint square murmur
    const day = ctx.createGain();
    day.gain.value = 1;
    day.connect(this.exterior!);
    this.dayBed = day;

    const breeze = this.loopNoise(this.noisePink!);
    const breezeLP = ctx.createBiquadFilter();
    breezeLP.type = 'lowpass';
    breezeLP.frequency.value = 520;
    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.16;
    breeze.connect(breezeLP).connect(breezeGain).connect(day);
    // Slow gusts
    const gust = ctx.createOscillator();
    gust.frequency.value = 0.07;
    const gustDepth = ctx.createGain();
    gustDepth.gain.value = 0.06;
    gust.connect(gustDepth).connect(breezeGain.gain);
    gust.start();
    const gust2 = ctx.createOscillator();
    gust2.frequency.value = 0.023;
    const gust2Depth = ctx.createGain();
    gust2Depth.gain.value = 180;
    gust2.connect(gust2Depth).connect(breezeLP.frequency);
    gust2.start();

    const murmur = this.loopNoise(this.noisePink!);
    const mBP = ctx.createBiquadFilter();
    mBP.type = 'bandpass';
    mBP.frequency.value = 480;
    mBP.Q.value = 0.9;
    const mGain = ctx.createGain();
    mGain.gain.value = 0.035;
    const mLFO = ctx.createOscillator();
    mLFO.frequency.value = 0.31;
    const mDepth = ctx.createGain();
    mDepth.gain.value = 0.015;
    mLFO.connect(mDepth).connect(mGain.gain);
    mLFO.start();
    murmur.connect(mBP).connect(mGain).connect(day);

    // Evening bed: crickets / cicadas + calm night air
    const eve = ctx.createGain();
    eve.gain.value = 0;
    eve.connect(this.exterior!);
    this.eveningBed = eve;

    const night = this.loopNoise(this.noisePink!);
    const nightLP = ctx.createBiquadFilter();
    nightLP.type = 'lowpass';
    nightLP.frequency.value = 300;
    const nightGain = ctx.createGain();
    nightGain.gain.value = 0.09;
    night.connect(nightLP).connect(nightGain).connect(eve);

    // Crickets: high narrow band, chirped by a ~7 Hz pulse train shaped by a slower ~0.6 Hz phrase
    const crick = this.loopNoise(this.noiseWhite!);
    const cBP = ctx.createBiquadFilter();
    cBP.type = 'bandpass';
    cBP.frequency.value = 4700;
    cBP.Q.value = 14;
    const cGain = ctx.createGain();
    cGain.gain.value = 0;
    crick.connect(cBP).connect(cGain).connect(eve);
    const pulse = ctx.createOscillator();
    pulse.type = 'square';
    pulse.frequency.value = 7.5;
    const pulseDepth = ctx.createGain();
    pulseDepth.gain.value = 0.018;
    pulse.connect(pulseDepth).connect(cGain.gain);
    pulse.start();
    const phrase = ctx.createOscillator();
    phrase.frequency.value = 0.55;
    const phraseDepth = ctx.createGain();
    phraseDepth.gain.value = 0.012;
    phrase.connect(phraseDepth).connect(cGain.gain);
    phrase.start();
    cGain.gain.value = 0.03;

    // Second cricket species, slightly lower and offset
    const crick2 = this.loopNoise(this.noiseWhite!);
    const c2BP = ctx.createBiquadFilter();
    c2BP.type = 'bandpass';
    c2BP.frequency.value = 3900;
    c2BP.Q.value = 18;
    const c2Gain = ctx.createGain();
    c2Gain.gain.value = 0.012;
    crick2.connect(c2BP).connect(c2Gain).connect(eve);
    const pulse2 = ctx.createOscillator();
    pulse2.type = 'square';
    pulse2.frequency.value = 4.2;
    const pulse2Depth = ctx.createGain();
    pulse2Depth.gain.value = 0.01;
    pulse2.connect(pulse2Depth).connect(c2Gain.gain);
    pulse2.start();
  }

  private hornFilter(input: AudioNode): AudioNode {
    // Vintage acoustic-horn Victrola bandwidth ~300 Hz – 3400 Hz
    const ctx = this.ctx!;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 300;
    hp.Q.value = 0.8;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3400;
    lp.Q.value = 0.9;
    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 1600;
    presence.Q.value = 1.1;
    presence.gain.value = 3;
    input.connect(hp).connect(presence).connect(lp);
    return lp;
  }

  private buildVictrola(): void {
    const e = this.makeEmitter(VICTROLA_POS, 14, 1.25, 0.85, { near: 9000, far: 1800 });
    (e as Emitter & { input?: GainNode }).input = this.ctx!.createGain();
    const input = (e as Emitter & { input?: GainNode }).input!;
    this.hornFilter(input).connect(e.gain);
    this.victrolaInput = input;
  }

  private victrolaInput: GainNode | null = null;
  private capitolInput: GainNode | null = null;
  private capitolLevel: GainNode | null = null;

  private buildCapitol(): void {
    const e = this.makeEmitter(CAPITOL_POS, 16, 1.2, 0.6, { near: 6000, far: 1400 });
    const ctx = this.ctx!;
    const input = ctx.createGain();
    // Softly muffled through the lobby doors
    const door = ctx.createBiquadFilter();
    door.type = 'lowpass';
    door.frequency.value = 1500;
    const lvl = ctx.createGain();
    lvl.gain.value = 1;
    this.hornFilter(input).connect(door).connect(lvl).connect(e.gain);
    this.capitolInput = input;
    this.capitolLevel = lvl;
    this.capitolEmitter = e;
  }

  private capitolEmitter: Emitter | null = null;

  private buildCar(): void {
    const ctx = this.ctx!;
    const e = this.makeEmitter({ x: 0, y: 3, z: 0 }, 16, 1.4, 0.32, { near: 2500, far: 700 });
    this.carEmitter = e;
    // Gentle 1920s 4-cylinder chug: low harmonics pulsed at the firing rate
    const mix = ctx.createGain();
    mix.gain.value = 0.5;
    const body = ctx.createBiquadFilter();
    body.type = 'lowpass';
    body.frequency.value = 260;
    const chug = ctx.createGain();
    chug.gain.value = 0.45;
    for (const [f, type, g] of [
      [42, 'sine', 0.9],
      [84, 'triangle', 0.35],
      [126, 'sine', 0.12],
    ] as Array<[number, OscillatorType, number]>) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = g;
      o.connect(og).connect(mix);
      o.start();
    }
    // Soft mechanical puff
    const puff = this.loopNoise(this.noisePink!);
    const puffLP = ctx.createBiquadFilter();
    puffLP.type = 'lowpass';
    puffLP.frequency.value = 180;
    const puffG = ctx.createGain();
    puffG.gain.value = 0.5;
    puff.connect(puffLP).connect(puffG).connect(mix);

    const fire = ctx.createOscillator();
    fire.type = 'sine';
    fire.frequency.value = 11.5;
    const fireDepth = ctx.createGain();
    fireDepth.gain.value = 0.35;
    fire.connect(fireDepth).connect(chug.gain);
    fire.start();

    mix.connect(body).connect(chug).connect(e.gain);
  }

  private async loadTracks(): Promise<void> {
    const ctx = this.ctx!;
    const jobs: Array<[string, string, GainNode | null]> = [
      ['victrola', assetUrl('audio/victrola-1925.mp3'), this.victrolaInput],
      ['capitol', assetUrl('audio/capitol-piano-1925.mp3'), this.capitolInput],
    ];
    await Promise.all(
      jobs.map(async ([key, url, input]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const buf = await ctx.decodeAudioData(await res.arrayBuffer());
          this.buffers.set(key, buf);
          if (input) {
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.loop = true;
            src.connect(input);
            src.start();
          }
        } catch (err) {
          this.loadErrors.push(key + ': ' + String(err));
        }
      }),
    );
  }

  // ---------------------------------------------------------- one-shots

  private later(fn: () => void, seconds: number, reschedule: () => void): void {
    const id = window.setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      if (this.on && this.ctx?.state === 'running') fn();
      reschedule();
    }, seconds * 1000);
    this.timers.push(id);
  }

  private scheduleClock(first: number): void {
    const run = () =>
      this.later(
        () => this.clockChime(),
        first,
        () => this.scheduleClock(52 + Math.random() * 8),
      );
    run();
  }

  private clockChime(): void {
    const ctx = this.ctx!;
    const e = this.makeEmitter(CLOCK_POS, 90, 0.8, 0.5, { near: 7000, far: 3500 });
    const t0 = ctx.currentTime + 0.05;
    const strikes = 3;
    for (let s = 0; s < strikes; s++) {
      const ts = t0 + s * 2.1;
      // Bronze bell partials (hum, prime, tierce, quint, nominal)
      const partials: Array<[number, number, number]> = [
        [0.5, 0.35, 7.5],
        [1, 0.6, 6.5],
        [1.2, 0.3, 4.5],
        [1.5, 0.18, 3.5],
        [2, 0.22, 3.0],
        [2.67, 0.08, 1.8],
        [3.01, 0.05, 1.2],
      ];
      const f0 = 392; // warm G4 tower bell
      for (const [ratio, amp, decay] of partials) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f0 * ratio * (1 + (Math.random() - 0.5) * 0.002);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, ts);
        g.gain.exponentialRampToValueAtTime(amp, ts + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, ts + decay);
        o.connect(g).connect(e.gain);
        o.start(ts);
        o.stop(ts + decay + 0.1);
      }
    }
    const end = t0 + strikes * 2.1 + 8;
    window.setTimeout(() => this.dropEmitter(e), (end - ctx.currentTime) * 1000 + 500);
  }

  private scheduleTrain(first: number): void {
    const run = () =>
      this.later(
        () => this.trainWhistle(),
        first,
        () => this.scheduleTrain(60 + Math.random() * 14),
      );
    run();
  }

  private trainWhistle(): void {
    const ctx = this.ctx!;
    const e = this.makeEmitter(TRAIN_POS, 700, 0.55, 0.42, { near: 1400, far: 900 });
    const t0 = ctx.currentTime + 0.05;
    // Classic steam "long–long–short–long" crossing whistle, multi-chime chord
    const chord = [311, 370, 415, 466]; // minor-ish steam chime
    const blasts: Array<[number, number]> = [
      [0, 1.1],
      [1.5, 1.1],
      [3.0, 0.45],
      [3.75, 1.9],
    ];
    const out = ctx.createGain();
    out.gain.value = 1;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 1800;
    out.connect(tone).connect(e.gain);
    for (const [start, dur] of blasts) {
      const ts = t0 + start;
      for (const f of chord) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f * 0.985, ts);
        o.frequency.linearRampToValueAtTime(f, ts + 0.18);
        o.frequency.linearRampToValueAtTime(f * 0.975, ts + dur);
        const vib = ctx.createOscillator();
        vib.frequency.value = 5.2;
        const vibDepth = ctx.createGain();
        vibDepth.gain.value = f * 0.006;
        vib.connect(vibDepth).connect(o.frequency);
        vib.start(ts);
        vib.stop(ts + dur + 0.3);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, ts);
        g.gain.exponentialRampToValueAtTime(0.12, ts + 0.12);
        g.gain.setValueAtTime(0.12, ts + dur - 0.1);
        g.gain.exponentialRampToValueAtTime(0.0001, ts + dur + 0.25);
        o.connect(g).connect(out);
        o.start(ts);
        o.stop(ts + dur + 0.35);
      }
      // Breath of steam
      const n = ctx.createBufferSource();
      n.buffer = this.noiseWhite;
      const nBP = ctx.createBiquadFilter();
      nBP.type = 'bandpass';
      nBP.frequency.value = 2200;
      nBP.Q.value = 0.7;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, ts);
      ng.gain.exponentialRampToValueAtTime(0.03, ts + 0.08);
      ng.gain.exponentialRampToValueAtTime(0.0001, ts + dur + 0.2);
      n.connect(nBP).connect(ng).connect(out);
      n.start(ts);
      n.stop(ts + dur + 0.3);
    }
    window.setTimeout(() => this.dropEmitter(e), 8000);
  }

  private scheduleBirds(first: number): void {
    const run = () =>
      this.later(
        () => {
          if (this.todNow !== 'evening' && !this.lastInside) this.birdChirp();
        },
        first,
        () => this.scheduleBirds(2.5 + Math.random() * 6),
      );
    run();
  }

  private todNow: TimeOfDay = 'day';

  private birdChirp(): void {
    const ctx = this.ctx!;
    const pan = ctx.createStereoPanner?.();
    const g = ctx.createGain();
    g.gain.value = 0.05 + Math.random() * 0.03;
    if (pan) {
      pan.pan.value = Math.random() * 1.6 - 0.8;
      g.connect(pan).connect(this.dayBed!);
    } else {
      g.connect(this.dayBed!);
    }
    const base = 2600 + Math.random() * 1800;
    const notes = 2 + Math.floor(Math.random() * 3);
    let t = ctx.currentTime + 0.02;
    for (let i = 0; i < notes; i++) {
      const dur = 0.07 + Math.random() * 0.08;
      const o = ctx.createOscillator();
      o.type = 'sine';
      const up = Math.random() > 0.4;
      o.frequency.setValueAtTime(up ? base : base * 1.35, t);
      o.frequency.exponentialRampToValueAtTime(up ? base * 1.35 : base * 0.9, t + dur);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.exponentialRampToValueAtTime(1, t + 0.015);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(ng).connect(g);
      o.start(t);
      o.stop(t + dur + 0.02);
      t += dur + 0.05 + Math.random() * 0.08;
    }
  }

  private scheduleHorse(first: number): void {
    const run = () =>
      this.later(
        () => {
          if (this.horseNear && !this.lastInside) this.hoofShift();
        },
        first,
        () => this.scheduleHorse(4 + Math.random() * 7),
      );
    run();
  }

  private horseNear = false;

  private hoofShift(): void {
    const e = this.horseEmitter;
    if (!e) return;
    const ctx = this.ctx!;
    const taps = Math.random() > 0.5 ? 2 : 1;
    for (let i = 0; i < taps; i++) {
      const t = ctx.currentTime + 0.02 + i * (0.18 + Math.random() * 0.12);
      const n = ctx.createBufferSource();
      n.buffer = this.noiseWhite;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 900 + Math.random() * 500;
      bp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      n.connect(bp).connect(g).connect(e.gain);
      n.start(t);
      n.stop(t + 0.12);
      const thud = ctx.createOscillator();
      thud.frequency.setValueAtTime(160, t);
      thud.frequency.exponentialRampToValueAtTime(80, t + 0.07);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, t);
      tg.gain.exponentialRampToValueAtTime(0.35, t + 0.005);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      thud.connect(tg).connect(e.gain);
      thud.start(t);
      thud.stop(t + 0.1);
    }
  }

  private footstep(inside: boolean): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + 0.005;
    this.stepToggle = !this.stepToggle;
    const vary = this.stepToggle ? 1 : 0.92;
    const out = ctx.createGain();
    out.gain.value = inside ? 0.11 : 0.085;
    // Footsteps are heard at the listener, but still sit behind the master fader
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = inside ? 6000 : 12000;
    out.connect(lp).connect(this.master!);

    const n = ctx.createBufferSource();
    n.buffer = this.noiseWhite;
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    if (inside) {
      // Warm wooden floor / stair thud
      f.type = 'lowpass';
      f.frequency.value = 520 * vary;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.9, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      const wood = ctx.createOscillator();
      wood.frequency.setValueAtTime(115 * vary, t);
      wood.frequency.exponentialRampToValueAtTime(62, t + 0.12);
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.0001, t);
      wg.gain.exponentialRampToValueAtTime(0.7, t + 0.008);
      wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      wood.connect(wg).connect(out);
      wood.start(t);
      wood.stop(t + 0.18);
    } else {
      // Crisp brick / concrete tap
      f.type = 'bandpass';
      f.frequency.value = 2100 * vary;
      f.Q.value = 0.9;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.8, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      const heel = ctx.createOscillator();
      heel.frequency.setValueAtTime(240 * vary, t);
      heel.frequency.exponentialRampToValueAtTime(120, t + 0.05);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.0001, t);
      hg.gain.exponentialRampToValueAtTime(0.35, t + 0.004);
      hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      heel.connect(hg).connect(out);
      heel.start(t);
      heel.stop(t + 0.08);
    }
    n.connect(f).connect(g).connect(out);
    n.start(t);
    n.stop(t + 0.2);
  }

  private dropEmitter(e: Emitter): void {
    try {
      e.gain.disconnect();
      e.pan?.disconnect();
      e.air?.disconnect();
    } catch {
      /* ignore */
    }
    this.emitters = this.emitters.filter((x) => x !== e);
  }

  // -------------------------------------------------------------- update

  update(_dt: number, f: SoundscapeFrame): void {
    const moved = Number.isNaN(this.lastX) ? 0 : Math.hypot(f.x - this.lastX, f.z - this.lastZ);
    this.lastX = f.x;
    this.lastZ = f.z;
    this.lastInside = f.inside;
    this.todNow = f.tod;
    if (!this.built || !this.ctx || !this.on) {
      this.stepDistance = 0;
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const smooth = 0.12;

    // Interior acoustics
    this.exteriorLP!.frequency.setTargetAtTime(f.inside ? 420 : 18000, now, 0.35);
    this.exterior!.gain.setTargetAtTime(f.inside ? 0.32 : 1, now, 0.35);

    // Day / evening beds (golden hour keeps the daytime bed, slightly calmer)
    const evening = f.tod === 'evening';
    this.dayBed!.gain.setTargetAtTime(evening ? 0 : f.tod === 'golden' ? 0.85 : 1, now, 0.8);
    this.eveningBed!.gain.setTargetAtTime(evening ? 1 : 0, now, 0.8);
    if (this.capitolLevel && this.capitolEmitter) {
      this.capitolEmitter.maxGain = evening ? 0.8 : 0.58;
    }

    // Listener basis
    const fx = Math.sin(f.yaw);
    const fz = Math.cos(f.yaw);
    const rx = -fz; // right vector = forward × up
    const rz = fx;
    const ly = f.overview ? 0 : f.y;

    for (const e of this.emitters) {
      const dx = e.x - f.x;
      const dy = e.y - ly;
      const dz = e.z - f.z;
      const horiz = Math.hypot(dx, dz);
      const dist = Math.hypot(horiz, dy);
      const att = e.refDist / (e.refDist + e.rolloff * Math.max(0, dist - e.refDist));
      e.gain.gain.setTargetAtTime(e.maxGain * att * att * 0.5 + e.maxGain * att * 0.5, now, smooth);
      if (e.pan) {
        const side = horiz > 0.01 ? (dx * rx + dz * rz) / horiz : 0;
        const ahead = horiz > 0.01 ? Math.min(1, horiz / 6) : 0;
        e.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, side * 0.85 * ahead)), now, smooth);
      }
      if (e.air) {
        const k = Math.min(1, dist / 220);
        e.air.frequency.setTargetAtTime(e.airNear + (e.airFar - e.airNear) * k, now, smooth);
      }
    }

    // Nearest cruising Model T
    if (this.carEmitter) {
      let best = Infinity;
      let bx = 0;
      let bz = 0;
      for (const c of f.cars) {
        const d = Math.hypot(c.x - f.x, c.z - f.z);
        if (d < best) {
          best = d;
          bx = c.x;
          bz = c.z;
        }
      }
      if (best < Infinity) {
        this.carEmitter.x = bx;
        this.carEmitter.z = bz;
      }
    }

    this.horseNear = Math.hypot(HORSE_POS.x - f.x, HORSE_POS.z - f.z) < 45;

    // Footsteps: ignore teleports / landmark jumps
    if (f.moving && moved < 4) {
      this.stepDistance += moved;
      const stride = f.inside ? 2.3 : 2.6;
      if (this.stepDistance >= stride) {
        this.stepDistance = 0;
        this.footstep(f.inside);
      }
    } else if (!f.moving) {
      this.stepDistance = Math.min(this.stepDistance, 1.2);
    } else {
      this.stepDistance = 0;
    }
  }
}
