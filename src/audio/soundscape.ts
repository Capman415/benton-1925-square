import { assetUrl } from '../assetUrl';
import type { TimeOfDay } from '../scene/atmosphere';
import { CourthouseInteriorSound } from './courthouseInteriorSound';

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
  /** Cruising Model T state (feet, ft/s). Velocity/speed drive Doppler and engine load. */
  cars: ReadonlyArray<{ x: number; z: number; vx?: number; vz?: number; speed?: number; cruise?: number }>;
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

interface CarVoice {
  e: Emitter;
  oscs: Array<{ o: OscillatorNode; base: number }>;
  fire: OscillatorNode;
  fireBase: number;
  tireG: GainNode;
  body: BiquadFilterNode;
  diag: { x: number; z: number; dist: number; gain: number; pan: number; pitch: number; speed: number; fireHz: number };
}

const CAR_VOICE_COUNT = 3;
const CAR_MAX_GAIN = 0.42;
const CAR_AUDIBLE_RANGE = 110; // feet
const SOUND_SPEED_FT = 1125;

const VICTROLA_POS = { x: 157.5, y: 6, z: 123.2 }; // Stegmeyer-Woolard Drug (Victrola Shop) doorway, East Side
const CAPITOL_POS = { x: 196, y: 8, z: 172 }; // Capitol Theatre entrance, north front of block 10
// 1922 First Baptist Church bell tower, west side of South Main (z 308..382), ~1 block south of the Square.
// (The 1874-75 Courthouse itself had no clock or bell tower.)
const CHURCH_BELLS_POS = { x: -70, y: 45, z: 345 };
const TRAIN_POS = { x: -900, y: 20, z: -700 }; // distant rail line NW of the Square
const HORSE_POS = { x: -74, y: 4, z: 153 }; // hitched horse, South Side cart by A. D. Jackson Saddlery


// ---------------------------------------------------------------- TR-95 zones

const WOOLWORTH_POS = { x: -156.5, y: 6, z: -88.6 }; // F. W. Woolworth Co., 504 West Side
const MOONLIGHT_POS = { x: 64, y: 6, z: -149.5 }; // Moonlight Cafe, east part of the Bank Building ground floor
const BANK_POS = { x: 37, y: 7, z: -149.5 }; // First National Bank, 204-205, by the paired columns
const SADDLERY_POS = { x: -85, y: 5, z: 163 }; // A. D. Jackson Saddlery Co., 802-806 South Side
const SADDLERY_HORSE_POS = { x: -74, y: 4, z: 155 }; // hitched horse at the South Side cart
const CAMPBELL_POS = { x: 150, y: 6, z: 141.5 }; // W. E. Campbell Hardware, 1101 (S. E. corner)
const MCFALL_POS = { x: 107.3, y: 6, z: -149.5 }; // McFall Hardware, 202 North Side
const LAWN_BIRDS_POS = { x: 34, y: 22, z: -24 }; // Courthouse lawn trees
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep01 = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Corner progress around the e1101 (W. E. Campbell / I.O.O.F.) brick corner.
 * 0 = East Square / the Square in direct line of sight of the Victrola doorway;
 * 1 = past the corner: south of e1101's south wall or east into the Capitol alley / Capitol Park.
 */
export function cornerProgress(x: number, z: number): number {
  return Math.max(smoothstep01(146, 160, z), smoothstep01(164, 180, x));
}

/** Victrola corner factor: 1 on East Square, smoothly 0 once p >= 0.46 (past the corner). */
export function victrolaCornerFactor(x: number, z: number): number {
  return 1 - smoothstep01(0.18, 0.46, cornerProgress(x, z));
}

/** Capitol corner factor: 1 around Capitol Park, smoothly 0 once p <= 0.56 (north onto East Square). */
export function capitolCornerFactor(x: number, z: number): number {
  return smoothstep01(0.56, 0.86, cornerProgress(x, z));
}

function emitterAtt(dist: number, refDist: number, rolloff: number): number {
  return refDist / (refDist + rolloff * Math.max(0, dist - refDist));
}

export interface ZoneGains {
  victrola: number;
  capitol: number;
  woolworthPiano: number;
  moonlightCafe: number;
  bank: number;
  saddlery: number;
  saddleryHorse: number;
  campbellHardware: number;
  mcfallHardware: number;
  lawnBirds: number;
  cornerProgress: number;
}

/** Steady-state emitter gains at a listener position (feet), matching update(). */
export function computeZoneGains(x: number, z: number, ly = 5.5): ZoneGains {
  const d = (p: { x: number; y: number; z: number }) => Math.hypot(p.x - x, p.z - z, p.y - ly);
  const g = (p: { x: number; y: number; z: number }, ref: number, roll: number, max: number) =>
    max * emitterAtt(d(p), ref, roll);
  const pocket = (p: { x: number; y: number; z: number }, ref: number, roll: number, max: number, full: number, zero: number) =>
    g(p, ref, roll, max) * (1 - smoothstep01(full, zero, Math.hypot(p.x - x, p.z - z)));
  // Moonlight Cafe vs. bank: split at the midpoint with a silent gap so they never muddy each other.
  const cafeShare = smoothstep01(2, 8, x - (MOONLIGHT_POS.x + BANK_POS.x) / 2);
  const bankShare = 1 - smoothstep01(-8, -2, x - (MOONLIGHT_POS.x + BANK_POS.x) / 2);
  return {
    victrola: g(VICTROLA_POS, 22, 0.85, 0.85) * (1 - smoothstep01(76, 90, Math.hypot(VICTROLA_POS.x - x, VICTROLA_POS.z - z))) * victrolaCornerFactor(x, z),
    capitol: g(CAPITOL_POS, 24, 0.8, 0.6) * (1 - smoothstep01(84, 100, Math.hypot(CAPITOL_POS.x - x, CAPITOL_POS.z - z))) * capitolCornerFactor(x, z),
    woolworthPiano: pocket(WOOLWORTH_POS, 18, 0.9, 0.42, 56, 74),
    moonlightCafe: pocket(MOONLIGHT_POS, 12, 1.1, 0.5, 20, 32) * cafeShare,
    bank: pocket(BANK_POS, 16, 0.95, 0.28, 24, 38) * bankShare,
    saddlery: pocket(SADDLERY_POS, 22, 0.85, 0.32, 42, 62),
    saddleryHorse: g(SADDLERY_HORSE_POS, 22, 0.75, 0.65) * (1 - smoothstep01(58, 82, Math.hypot(SADDLERY_HORSE_POS.x - x, SADDLERY_HORSE_POS.z - z))),
    campbellHardware: pocket(CAMPBELL_POS, 10, 1.2, 0.45, 18, 32),
    mcfallHardware: pocket(MCFALL_POS, 10, 1.2, 0.45, 18, 32),
    lawnBirds: g(LAWN_BIRDS_POS, 70, 0.7, 0.11),
    cornerProgress: cornerProgress(x, z),
  };
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

export class Soundscape {
  private ctx: AudioContext | null = null;
  private built = false;
  private courthouseIndoor: CourthouseInteriorSound | null = null;
  private master: GainNode | null = null;
  /** Dialogue duck stage after the master gain, so NPC speech never fights the mute/unmute ramps. */
  private duck: GainNode | null = null;
  private voiceDucked = false;
  private exterior: GainNode | null = null;
  private exteriorLP: BiquadFilterNode | null = null;
  private dayBed: GainNode | null = null;
  private eveningBed: GainNode | null = null;
  private emitters: Emitter[] = [];
  /** One spatial drive-by voice per cruising Model T (fixed pool, built once). */
  private carVoices: CarVoice[] = [];
  private lastListenerX = Number.NaN;
  private lastListenerZ = Number.NaN;
  private listenerVX = 0;
  private listenerVZ = 0;
  private horseEmitter: Emitter | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private noisePink: AudioBuffer | null = null;
  private noiseWhite: AudioBuffer | null = null;
  private on = false;
  private suspendTimer: number | null = null;
  private timers: number[] = [];
  private lastInside = false;
  private loadErrors: string[] = [];
  /** Recorded ambience inputs (created with the graph, fed once the MP3 decodes). */
  private birdsInput: GainNode | null = null;
  private cricketsInput: GainNode | null = null;
  private chatterInput: GainNode | null = null;
  private saddleryInput: GainNode | null = null;
  private bankInput: GainNode | null = null;
  private woolworthInput: GainNode | null = null;
  private woolworthLoaded = false;
  private horseSnortPlaying = false;

  get enabled(): boolean {
    return this.on;
  }

  get supported(): boolean {
    return getAudioContextCtor() !== null;
  }

  /**
   * Gently lower the whole ambient soundscape (beds, music zones, interior) while an NPC speaks,
   * then restore it. About 30% level while ducked.
   */
  setVoiceDuck(ducked: boolean): void {
    if (this.voiceDucked === ducked) return;
    this.voiceDucked = ducked;
    const ctx = this.ctx;
    if (!ctx || !this.duck) return;
    const now = ctx.currentTime;
    const g = this.duck.gain;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(ducked ? 0.3 : 1, now, ducked ? 0.07 : 0.12);
  }

  /** Diagnostics for automated checks. */
  status(): Record<string, unknown> {
    return {
      supported: this.supported,
      on: this.on,
      contextState: this.ctx?.state ?? 'none',
      loaded: [...this.buffers.keys()],
      loadErrors: this.loadErrors,
      radioLoaded: this.radioLoaded,
      radioFallbackActive: (this.radioFallback?.gain.value ?? 0) > 0.5,
      zones: this.lastZones,
      masterGain: this.master?.gain.value ?? 0,
      duckGain: this.duck?.gain.value ?? 1,
      voiceDucked: this.voiceDucked,
      inside: this.lastInside,
      courthouseIndoorLevel: this.courthouseIndoor?.level ?? 0,
      exteriorGain: this.exterior?.gain.value ?? 1,
      exteriorLPHz: this.exteriorLP?.frequency.value ?? 18000,
      cars: this.carVoices.map((c) => ({ ...c.diag })),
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
    const duck = ctx.createGain();
    duck.gain.value = this.voiceDucked ? 0.3 : 1;
    master.connect(duck).connect(limiter).connect(ctx.destination);
    this.master = master;
    this.duck = duck;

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

    this.scheduleChurchBells(13 + Math.random() * 4);
    this.scheduleTrain(22);
    this.scheduleHorse(5);
    this.buildPockets();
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

    // Real daytime songbirds (birds-1925.mp3) ride the daylight bed, so they
    // fade out in Evening mode together with the breeze.
    // (TR-95) Daytime songbirds are now a positional emitter over the Courthouse lawn trees,
    // built in buildPockets(), so they no longer dominate the commercial sidewalks.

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

    // Evening bed: real evening crickets + calm night air
    const eve = ctx.createGain();
    eve.gain.value = 0;
    eve.connect(this.exterior!);
    this.eveningBed = eve;

    // Real evening crickets (crickets-1925.mp3) ride the evening bed.
    const crickets = ctx.createGain();
    crickets.gain.value = 0.6;
    crickets.connect(eve);
    this.cricketsInput = crickets;

    const night = this.loopNoise(this.noisePink!);
    const nightLP = ctx.createBiquadFilter();
    nightLP.type = 'lowpass';
    nightLP.frequency.value = 300;
    const nightGain = ctx.createGain();
    nightGain.gain.value = 0.09;
    night.connect(nightLP).connect(nightGain).connect(eve);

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
    const e = this.makeEmitter(VICTROLA_POS, 22, 0.85, 0.85, { near: 9000, far: 1800 });
    this.victrolaEmitter = e;
    (e as Emitter & { input?: GainNode }).input = this.ctx!.createGain();
    const input = (e as Emitter & { input?: GainNode }).input!;
    this.hornFilter(input).connect(e.gain);
    this.victrolaInput = input;
  }

  private victrolaInput: GainNode | null = null;
  private capitolInput: GainNode | null = null;
  private capitolLevel: GainNode | null = null;

  private buildCapitol(): void {
    const e = this.makeEmitter(CAPITOL_POS, 24, 0.8, 0.6, { near: 6000, far: 1400 });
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
  private victrolaEmitter: Emitter | null = null;

  /**
   * Spatial drive-by voices for the cruising 1925 Model Ts. Each voice is a warm
   * 4-cylinder chug (low harmonics pulsed at the firing rate) plus a soft tire-on-brick
   * roll, routed through its own distance gain, stereo panner and distance low-pass into
   * the exterior bus, so courthouse muffling, dialogue ducking and mute all apply.
   */
  private buildCar(): void {
    const ctx = this.ctx!;
    this.carVoices = [];
    for (let i = 0; i < CAR_VOICE_COUNT; i++) {
      const e = this.makeEmitter({ x: 0, y: 2.5, z: 0 }, 16, 1.4, 0.32, { near: 3200, far: 650 });
      // Each car gets a slightly different idle character so the three never sound cloned.
      const detune = 1 + (i - 1) * 0.035;

      const chug = ctx.createGain();
      chug.gain.value = 0.5;
      const body = ctx.createBiquadFilter();
      body.type = 'lowpass';
      body.frequency.value = 300;
      body.Q.value = 0.8;

      const oscs: Array<{ o: OscillatorNode; base: number }> = [];
      const mix = ctx.createGain();
      mix.gain.value = 0.55;
      for (const [f, type, g] of [
        [40, 'sine', 0.95],
        [80, 'triangle', 0.34],
        [120, 'sine', 0.14],
        [160, 'triangle', 0.05],
      ] as Array<[number, OscillatorType, number]>) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = f * detune;
        const og = ctx.createGain();
        og.gain.value = g;
        o.connect(og).connect(mix);
        o.start();
        oscs.push({ o, base: f * detune });
      }

      // Soft exhaust puff, pulsed with the firing rate
      const puff = this.loopNoise(this.noisePink!);
      const puffLP = ctx.createBiquadFilter();
      puffLP.type = 'lowpass';
      puffLP.frequency.value = 220;
      const puffG = ctx.createGain();
      puffG.gain.value = 0.55;
      puff.connect(puffLP).connect(puffG).connect(mix);

      const fire = ctx.createOscillator();
      fire.type = 'sine';
      fire.frequency.value = 11.5 * detune;
      const fireDepth = ctx.createGain();
      fireDepth.gain.value = 0.34;
      fire.connect(fireDepth).connect(chug.gain);
      fire.start();
      mix.connect(body).connect(chug).connect(e.gain);

      // Tire roll on the brick street: band-limited noise that rises with road speed
      const tire = this.loopNoise(this.noiseWhite!);
      const tireBP = ctx.createBiquadFilter();
      tireBP.type = 'bandpass';
      tireBP.frequency.value = 900;
      tireBP.Q.value = 0.6;
      const tireG = ctx.createGain();
      tireG.gain.value = 0.0;
      tire.connect(tireBP).connect(tireG).connect(e.gain);

      this.carVoices.push({
        e,
        oscs,
        fire,
        fireBase: 11.5 * detune,
        tireG,
        body,
        diag: { x: 0, z: 0, dist: Infinity, gain: 0, pan: 0, pitch: 1, speed: 0, fireHz: 0 },
      });
    }
  }

  /** Update every cruising car's drive-by voice from its live position, velocity and speed. */
  private updateCarVoices(dt: number, f: SoundscapeFrame, rx: number, rz: number, ly: number): void {
    if (!this.carVoices.length || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const smooth = 0.08;

    // Listener velocity (for Doppler), ignoring teleports / jumps.
    if (Number.isFinite(this.lastListenerX) && dt > 1e-4) {
      const vx = (f.x - this.lastListenerX) / dt;
      const vz = (f.z - this.lastListenerZ) / dt;
      if (Math.hypot(vx, vz) < 40) {
        this.listenerVX += (vx - this.listenerVX) * Math.min(1, dt * 6);
        this.listenerVZ += (vz - this.listenerVZ) * Math.min(1, dt * 6);
      }
    }
    this.lastListenerX = f.x;
    this.lastListenerZ = f.z;
    const lvx = this.listenerVX;
    const lvz = this.listenerVZ;

    for (let i = 0; i < this.carVoices.length; i++) {
      const v = this.carVoices[i];
      const c = f.cars[i];
      const e = v.e;
      if (!c) {
        e.gain.gain.setTargetAtTime(0, now, 0.2);
        v.diag.gain = 0;
        continue;
      }
      e.x = c.x;
      e.z = c.z;
      const dx = c.x - f.x;
      const dz = c.z - f.z;
      const dy = e.y - ly;
      const horiz = Math.hypot(dx, dz);
      const dist = Math.hypot(horiz, dy);

      const speed = Math.max(0, c.speed ?? 12);
      const cruise = Math.max(1, c.cruise ?? 12.5);
      const load = clamp01(speed / cruise); // 0 = stopped/yielding, 1 = cruising

      // Distance: full within ~14 ft, strong at a 10-25 ft pass, fading to silence by ~110 ft.
      const near = 14 / (14 + 0.55 * Math.max(0, dist - 14));
      const fade = 1 - smoothstep01(70, CAR_AUDIBLE_RANGE, dist);
      let gain = CAR_MAX_GAIN * near * fade;
      // A car waiting for a pedestrian drops to a softer idle put-put.
      gain *= 0.55 + 0.45 * load;

      // Stereo pan from the listener's right vector; relax to center when the car is right on top.
      const side = horiz > 0.01 ? (dx * rx + dz * rz) / horiz : 0;
      const panAmt = Math.min(1, horiz / 5);
      const pan = Math.max(-1, Math.min(1, side * 0.95 * panAmt));

      // Doppler: radial velocity of the car relative to the listener (positive = receding).
      let doppler = 1;
      if (horiz > 0.5) {
        const cvx = c.vx ?? 0;
        const cvz = c.vz ?? 0;
        const radial = ((cvx - lvx) * dx + (cvz - lvz) * dz) / horiz;
        doppler = SOUND_SPEED_FT / (SOUND_SPEED_FT + radial);
        // Gentle exaggeration (about 2x) so the pass is noticeable without sounding cartoonish.
        doppler = 1 + (doppler - 1) * 2.0;
        doppler = Math.max(0.94, Math.min(1.06, doppler));
      }
      // Engine note also follows road speed: lower, slower put-put when yielding.
      const pitch = doppler * (0.86 + 0.14 * load);

      e.gain.gain.setTargetAtTime(gain, now, smooth);
      e.pan?.pan.setTargetAtTime(pan, now, smooth);
      if (e.air) {
        const k = Math.min(1, dist / 160);
        e.air.frequency.setTargetAtTime(e.airNear + (e.airFar - e.airNear) * k, now, 0.15);
      }
      for (const o of v.oscs) o.o.frequency.setTargetAtTime(o.base * pitch, now, 0.1);
      const fireHz = v.fireBase * (0.48 + 0.52 * load) * doppler;
      v.fire.frequency.setTargetAtTime(fireHz, now, 0.12);
      v.body.frequency.setTargetAtTime(220 + 160 * load, now, 0.2);
      v.tireG.gain.setTargetAtTime(0.16 * load * load, now, 0.15);

      v.diag = { x: c.x, z: c.z, dist, gain: e.gain.gain.value, pan: e.pan ? e.pan.pan.value : 0, pitch, speed, fireHz };
    }
  }

  private async loadTracks(): Promise<void> {
    const ctx = this.ctx!;
    const jobs: Array<[string, string, GainNode | null]> = [
      ['victrola', assetUrl('audio/victrola-1925.mp3'), this.victrolaInput],
      ['capitol', assetUrl('audio/capitol-piano-1925.mp3'), this.capitolInput],
      ['birds', assetUrl('audio/birds-1925.mp3'), this.birdsInput],
      ['crickets', assetUrl('audio/crickets-1925.mp3'), this.cricketsInput],
      ['train', assetUrl('audio/steam-train-1925.mp3'), null],
      ['bells', assetUrl('audio/church-bells-1925.mp3'), null],
      ['radio', assetUrl('audio/moonlight-radio-1925.mp3'), this.radioInput],
      ['chatter', assetUrl('audio/square-chatter-1925.mp3'), this.chatterInput],
      ['saddlery', assetUrl('audio/saddlery-workshop-1925.mp3'), this.saddleryInput],
      ['bank', assetUrl('audio/bank-office-1925.mp3'), this.bankInput],
      ['woolworth', assetUrl('audio/woolworth-piano-1925.mp3'), this.woolworthInput],
      ['wagon', assetUrl('audio/horse-wagon-1925.mp3'), null],
      ['horseSnort', assetUrl('audio/horse-snort-1925.mp3'), null],
    ];
    await Promise.all(
      jobs.map(async ([key, url, input]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const buf = await ctx.decodeAudioData(await res.arrayBuffer());
          this.buffers.set(key, buf);
          if (key === 'radio') this.radioLoaded = true;
          if (key === 'woolworth') this.woolworthLoaded = true;
          if (input) {
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.loop = true;
            src.connect(input);
            src.start();
          }
        } catch (err) {
          this.loadErrors.push(key + ': ' + String(err));
          // Offline / blocked / undecodable radio: fall back to procedural radio warmth, never throwing.
          if (key === 'radio' && this.radioFallback) {
            try {
              this.radioFallback.gain.setTargetAtTime(1, ctx.currentTime, 0.5);
            } catch {
              /* ignore */
            }
          }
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

  private scheduleChurchBells(first: number): void {
    const run = () =>
      this.later(
        () => this.playChurchBells(),
        first,
        () => this.scheduleChurchBells(75 + Math.random() * 35),
      );
    run();
  }

  /**
   * Soft, distant real church bells (church-bells-1925.mp3): a few slow bronze tolls
   * drifting up South Main Street from the First Baptist Church a block or so south of
   * the Square. Anchored at the church, so they grow subtly clearer when walking south
   * down South Main and are muffled while inside the Courthouse (exterior bus).
   */
  private playChurchBells(): void {
    const ctx = this.ctx!;
    const buf = this.buffers.get('bells');
    if (!buf) return;
    const e = this.makeEmitter(CHURCH_BELLS_POS, 240, 0.6, 0.34, { near: 3200, far: 1500 });
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(e.gain);
    src.start(ctx.currentTime + 0.05);
    src.onended = () => this.dropEmitter(e);
    window.setTimeout(() => this.dropEmitter(e), (buf.duration + 3) * 1000);
  }

  private scheduleTrain(first: number): void {
    const run = () =>
      this.later(
        () => this.playTrain(),
        first,
        () => this.scheduleTrain(60 + Math.random() * 14),
      );
    run();
  }

  /**
   * Distant real steam locomotive: whistle chord followed by the chugging pass-by
   * (steam-train-1925.mp3), heard from the rail line a few blocks NW of the Square,
   * as a 1925 Illinois Central / C&EI train passing Benton.
   */
  private playTrain(): void {
    const ctx = this.ctx!;
    const buf = this.buffers.get('train');
    if (!buf) return;
    const e = this.makeEmitter(TRAIN_POS, 700, 0.55, 0.6, { near: 1600, far: 1000 });
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(e.gain);
    src.start(ctx.currentTime + 0.05);
    src.onended = () => this.dropEmitter(e);
    window.setTimeout(() => this.dropEmitter(e), (buf.duration + 3) * 1000);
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


  // ------------------------------------------------------ TR-95 sound pockets

  private pockets: Record<string, Emitter> = {};
  private radioInput: GainNode | null = null;
  private radioFallback: GainNode | null = null;
  private radioLoaded = false;
  private humanBed: GainNode | null = null;
  private lastZones: ZoneGains | null = null;
  private pianoStep = 0;
  private pianoNext = 0;
  private wagonPath: { e: Emitter; t0: number; dur: number; along: boolean; dir: number; sx: number; sz: number } | null = null;

  private noiseBurst(
    dest: AudioNode,
    t: number,
    o: { dur: number; freq: number; q?: number; gain: number; type?: BiquadFilterType; attack?: number; pink?: boolean },
  ): void {
    const ctx = this.ctx!;
    const n = ctx.createBufferSource();
    n.buffer = o.pink ? this.noisePink : this.noiseWhite;
    n.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.type ?? 'bandpass';
    f.frequency.value = o.freq;
    f.Q.value = o.q ?? 1.2;
    const g = ctx.createGain();
    const a = o.attack ?? 0.003;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + o.dur);
    n.connect(f).connect(g).connect(dest);
    n.start(t, Math.random() * 2);
    n.stop(t + a + o.dur + 0.05);
  }

  private tone(
    dest: AudioNode,
    t: number,
    o: { f0: number; f1?: number; dur: number; gain: number; type?: OscillatorType; attack?: number },
  ): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(o.f0, t);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    const g = ctx.createGain();
    const a = o.attack ?? 0.004;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + o.dur);
    osc.connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + a + o.dur + 0.05);
  }

  /** Small feedback delay as a cheap room decay (no convolution buffers). */
  private roomDecay(input: AudioNode, seconds: number, feedback: number, wet: number): void {
    const ctx = this.ctx!;
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = seconds;
    const fb = ctx.createGain();
    fb.gain.value = feedback;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 2200;
    const w = ctx.createGain();
    w.gain.value = wet;
    input.connect(delay);
    delay.connect(damp).connect(fb).connect(delay);
    damp.connect(w).connect(input);
  }

  private buildPockets(): void {
    const ctx = this.ctx!;
    // West Side: Woolworth upright sheet-music demonstrator piano
    const piano = this.makeEmitter(WOOLWORTH_POS, 18, 0.9, 0.42, { near: 7000, far: 1600 });
    this.pockets.woolworthPiano = piano;
    const pianoIn = ctx.createGain();
    pianoIn.gain.value = 0.9;
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 3600;
    const body = ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 420;
    body.Q.value = 0.8;
    body.gain.value = 2.5;
    pianoIn.connect(body).connect(warm).connect(piano.gain);
    this.roomDecay(warm, 0.11, 0.32, 0.28);
    this.pianoBus = pianoIn;
    const woolworthIn = ctx.createGain();
    woolworthIn.gain.value = 0.85;
    woolworthIn.connect(pianoIn);
    this.woolworthInput = woolworthIn;

    // North Side: Moonlight Cafe (murmur, dish clatter, 1925 AM radio)
    const cafe = this.makeEmitter(MOONLIGHT_POS, 12, 1.1, 0.5, { near: 6500, far: 1800 });
    this.pockets.moonlightCafe = cafe;
    const murmur = this.loopNoise(this.noisePink!);
    const mbp = ctx.createBiquadFilter();
    mbp.type = 'bandpass';
    mbp.frequency.value = 520;
    mbp.Q.value = 0.8;
    const mg = ctx.createGain();
    mg.gain.value = 0.22;
    const mlfo = ctx.createOscillator();
    mlfo.frequency.value = 0.23;
    const mlfoD = ctx.createGain();
    mlfoD.gain.value = 0.08;
    mlfo.connect(mlfoD).connect(mg.gain);
    mlfo.start();
    const mlfo2 = ctx.createOscillator();
    mlfo2.frequency.value = 0.61;
    const mlfo2D = ctx.createGain();
    mlfo2D.gain.value = 90;
    mlfo2.connect(mlfo2D).connect(mbp.frequency);
    mlfo2.start();
    murmur.connect(mbp).connect(mg).connect(cafe.gain);
    this.cafeBus = cafe.gain;

    // 1925 AM tube-radio chain: warm bandpass ~350 Hz - 2.8 kHz, mid honk, subtle static
    const radioOut = ctx.createGain();
    radioOut.gain.value = 0.55;
    const rhp = ctx.createBiquadFilter();
    rhp.type = 'highpass';
    rhp.frequency.value = 350;
    rhp.Q.value = 0.9;
    const rlp = ctx.createBiquadFilter();
    rlp.type = 'lowpass';
    rlp.frequency.value = 2800;
    rlp.Q.value = 1.0;
    const rpk = ctx.createBiquadFilter();
    rpk.type = 'peaking';
    rpk.frequency.value = 1250;
    rpk.Q.value = 1.2;
    rpk.gain.value = 4;
    const tube = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const v = (i / 1023) * 2 - 1;
      curve[i] = Math.tanh(1.6 * v) / Math.tanh(1.6);
    }
    tube.curve = curve;
    rhp.connect(rpk).connect(tube).connect(rlp).connect(radioOut).connect(cafe.gain);
    const radioIn = ctx.createGain();
    radioIn.gain.value = 1;
    radioIn.connect(rhp);
    this.radioInput = radioIn;
    // subtle static / tube hiss
    const hiss = this.loopNoise(this.noiseWhite!);
    const hbp = ctx.createBiquadFilter();
    hbp.type = 'bandpass';
    hbp.frequency.value = 3200;
    hbp.Q.value = 0.6;
    const hg = ctx.createGain();
    hg.gain.value = 0.018;
    hiss.connect(hbp).connect(hg).connect(radioOut);
    // procedural fallback radio warmth (used only if the MP3 cannot load/decode)
    const fb = ctx.createGain();
    fb.gain.value = 0;
    fb.connect(rhp);
    this.radioFallback = fb;
    const fbTone = ctx.createGain();
    fbTone.gain.value = 0.05;
    for (const [fr, gv] of [[220, 0.5], [277.2, 0.35], [329.6, 0.35], [440, 0.2]] as const) {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = fr;
      const og = ctx.createGain();
      og.gain.value = gv;
      o.connect(og).connect(fbTone);
      o.start();
    }
    const trem = ctx.createOscillator();
    trem.frequency.value = 2.2;
    const tremD = ctx.createGain();
    tremD.gain.value = 0.025;
    trem.connect(tremD).connect(fbTone.gain);
    trem.start();
    fbTone.connect(fb);

    // North Side: First National Bank business life (real mechanical typewriter field recording)
    const bank = this.makeEmitter(BANK_POS, 16, 0.95, 0.28, { near: 6800, far: 2200 });
    this.pockets.bank = bank;
    const bankIn = ctx.createGain();
    bankIn.gain.value = 1;
    bankIn.connect(bank.gain);
    this.bankInput = bankIn;

    // South Side: A. D. Jackson saddlery workshop + hitched horse (real field recordings)
    const sad = this.makeEmitter(SADDLERY_POS, 22, 0.85, 0.32, { near: 7200, far: 2400 });
    this.pockets.saddlery = sad;
    const sadIn = ctx.createGain();
    sadIn.gain.value = 1;
    sadIn.connect(sad.gain);
    this.saddleryInput = sadIn;
    const horse = this.makeEmitter(SADDLERY_HORSE_POS, 22, 0.75, 0.48, { near: 6200, far: 2000 });
    this.pockets.saddleryHorse = horse;
    this.saddleryHorseBus = horse.gain;

    // Hardware stores
    const camp = this.makeEmitter(CAMPBELL_POS, 10, 1.2, 0.45, { near: 7000, far: 2000 });
    this.pockets.campbellHardware = camp;
    const mcf = this.makeEmitter(MCFALL_POS, 10, 1.2, 0.45, { near: 7000, far: 2000 });
    this.pockets.mcfallHardware = mcf;

    // Courthouse lawn birds (positional, replacing the non-positional bird bed)
    const birds = this.makeEmitter(LAWN_BIRDS_POS, 70, 0.7, 0.11, { near: 9000, far: 3500 });
    this.birdsInput = birds.gain;

    // Outdoor town-square human chatter & footsteps (real field recording: square-chatter-1925.mp3)
    const human = ctx.createGain();
    human.gain.value = 0.12;
    // Soft distant murmur: keep the bed under ~1.8 kHz even if a future clip is brighter.
    const chatterLP = ctx.createBiquadFilter();
    chatterLP.type = 'lowpass';
    chatterLP.frequency.value = 1800;
    chatterLP.Q.value = 0.7;
    human.connect(chatterLP).connect(this.exteriorLP!);
    this.humanBed = human;
    const chatterIn = ctx.createGain();
    chatterIn.gain.value = 1;
    chatterIn.connect(human);
    this.chatterInput = chatterIn;

    // Courthouse interior: dedicated indoor soundscape (room tone, muffled hush, pendulum
    // tick-tock, distant typewriters, paper rustles, floor creaks), crossfaded on entry/exit.
    this.courthouseIndoor = new CourthouseInteriorSound(ctx, this.master!, this.noisePink!, this.noiseWhite!);

    this.schedulePocketEvents();
    this.scheduleWagon(8 + Math.random() * 7);
    this.pianoNext = ctx.currentTime + 0.5;
    const pianoTimer = window.setInterval(() => this.pianoScheduler(), 180);
    this.timers.push(pianoTimer);
  }

  private pianoBus: GainNode | null = null;
  private cafeBus: GainNode | null = null;
  private saddleryHorseBus: GainNode | null = null;

  /** Upright piano note: hammer strike + slightly detuned string pair + warm partials. */
  private pianoNote(t: number, midi: number, dur: number, vel: number): void {
    const dest = this.pianoBus;
    if (!dest) return;
    const ctx = this.ctx!;
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const decay = Math.min(2.6, 0.7 + dur * 1.4) * (midi < 52 ? 1.3 : 1);
    for (const [mult, amp, det] of [[1, 1, -1.2], [1, 0.8, 1.4], [2, 0.38, 0], [3, 0.16, 0], [4, 0.07, 0]] as const) {
      const o = ctx.createOscillator();
      o.type = mult === 1 ? 'triangle' : 'sine';
      o.frequency.value = f * mult;
      o.detune.value = det;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.16 * vel * amp), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.006 + decay);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
    this.noiseBurst(dest, t, { dur: 0.025, freq: 1800, q: 0.8, gain: 0.05 * vel });
  }

  /** Period Tin Pan Alley / ragtime fox-trot phrases in F and B-flat, stride left hand. */
  private pianoScheduler(): void {
    const ctx = this.ctx;
    if (!ctx || !this.on || ctx.state !== 'running' || !this.pianoBus || this.woolworthLoaded) return;
    const e = this.pockets.woolworthPiano;
    if (e && e.gain.gain.value < 0.0005) {
      this.pianoNext = Math.max(this.pianoNext, ctx.currentTime + 0.1);
      return;
    }
    const beat = 0.27; // ~ fox-trot eighth note
    // [melody midi or 0, bass midi, chord midis]
    const F = 53, C = 48, Bb = 46, D7 = 50, G7 = 43;
    const phrases: Array<Array<[number, number, number[]]>> = [
      [
        [69, F, []], [72, 0, [57, 60, 65]], [74, C, []], [72, 0, [55, 60, 64]],
        [70, F, []], [69, 0, [57, 60, 65]], [67, C, []], [65, 0, [55, 60, 64]],
      ],
      [
        [65, Bb, []], [70, 0, [58, 62, 65]], [72, F, []], [74, 0, [57, 60, 65]],
        [72, C, []], [70, 0, [55, 58, 64]], [69, F, []], [0, 0, [57, 60, 65]],
      ],
      [
        [74, D7, []], [77, 0, [57, 60, 66]], [76, G7, []], [74, 0, [55, 59, 65]],
        [72, C, []], [70, 0, [55, 60, 64]], [69, F, []], [72, 0, [57, 60, 65]],
      ],
    ];
    while (this.pianoNext < ctx.currentTime + 0.4) {
      const phraseLen = 8;
      const pIdx = Math.floor(this.pianoStep / phraseLen) % (phrases.length + 1);
      const t = Math.max(this.pianoNext, ctx.currentTime + 0.02);
      if (pIdx === phrases.length) {
        // short breath between choruses
        if (this.pianoStep % phraseLen === 0) this.pianoNext += beat * 4;
        else this.pianoNext += beat;
        this.pianoStep++;
        continue;
      }
      const [mel, bass, chord] = phrases[pIdx][this.pianoStep % phraseLen];
      const swing = this.pianoStep % 2 === 1 ? beat * 0.12 : 0;
      if (mel) this.pianoNote(t + swing, mel, beat * 1.6, 0.9);
      if (bass) this.pianoNote(t, bass - 12, beat * 1.8, 0.75);
      for (const c of chord) this.pianoNote(t + swing, c, beat * 1.1, 0.5);
      this.pianoNext += beat;
      this.pianoStep++;
    }
  }

  private pocketAudible(key: string): boolean {
    const e = this.pockets[key];
    return Boolean(e && e.gain.gain.value > 0.0008 && !this.lastInside);
  }

  private schedulePocketEvents(): void {
    const loop = (fn: () => void, min: number, max: number, first: number) => {
      const run = () => this.later(() => fn(), first, () => loop(fn, min, max, min + Math.random() * (max - min)));
      run();
    };
    // Moonlight Cafe: gentle dish / cup clatter
    loop(() => {
      if (!this.pocketAudible('moonlightCafe') || !this.cafeBus) return;
      const t0 = this.ctx!.currentTime + 0.03;
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const t = t0 + i * (0.07 + Math.random() * 0.08);
        const f = 2400 + Math.random() * 2200;
        this.tone(this.cafeBus, t, { f0: f, dur: 0.16 + Math.random() * 0.12, gain: 0.05 });
        this.tone(this.cafeBus, t, { f0: f * 1.52, dur: 0.08, gain: 0.02 });
        this.noiseBurst(this.cafeBus, t, { dur: 0.03, freq: f, q: 3, gain: 0.05 });
      }
    }, 2.5, 6, 2);
    // Hitched horse at A. D. Jackson Saddlery: real horse snort/whinny field recording
    loop(() => {
      const e = this.pockets.saddleryHorse;
      if (!e || e.gain.gain.value < 0.002 || this.lastInside || !this.saddleryHorseBus || this.horseSnortPlaying) return;
      const buf = this.buffers.get('horseSnort');
      if (!buf || !this.ctx) return;
      this.horseSnortPlaying = true;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = 0.94 + Math.random() * 0.12;
      src.connect(this.saddleryHorseBus);
      src.start(this.ctx.currentTime + 0.03);
      src.onended = () => {
        this.horseSnortPlaying = false;
      };
      window.setTimeout(() => {
        this.horseSnortPlaying = false;
      }, (buf.duration + 1.5) * 1000);
    }, 7, 14, 2.5);
    // Hardware stores & open storefronts: brass shop-door bell or light hardware clink
    for (const key of ['campbellHardware', 'mcfallHardware']) {
      loop(() => {
        if (!this.pocketAudible(key)) return;
        const dest = this.pockets[key].gain;
        const t0 = this.ctx!.currentTime + 0.03;
        if (Math.random() < 0.55) {
          for (const [dt, amp] of [[0, 1], [0.16, 0.7], [0.3, 0.45]] as const) {
            const t = t0 + dt;
            this.tone(dest, t, { f0: 2350, dur: 0.9, gain: 0.05 * amp });
            this.tone(dest, t, { f0: 2350 * 2.76, dur: 0.45, gain: 0.018 * amp });
            this.tone(dest, t, { f0: 2350 * 5.4, dur: 0.2, gain: 0.008 * amp });
          }
        } else {
          for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) {
            const t = t0 + i * (0.08 + Math.random() * 0.1);
            const f = 2800 + Math.random() * 2000;
            this.tone(dest, t, { f0: f, dur: 0.12, gain: 0.04 });
            this.noiseBurst(dest, t, { dur: 0.02, freq: f, q: 3, gain: 0.05 });
          }
        }
      }, 9, 20, 5 + Math.random() * 6);
    }
    // Town-square chatter & footsteps are now supplied by real field recording (square-chatter-1925.mp3).
  }

  private scheduleWagon(first: number): void {
    const run = () =>
      this.later(
        () => this.playWagon(),
        first,
        () => this.scheduleWagon(20 + Math.random() * 15),
      );
    run();
  }

  /** Horse-and-wagon passing along a Square perimeter street: real hooves on brick, panned across. */
  private playWagon(): void {
    const ctx = this.ctx!;
    const buf = this.buffers.get('wagon');
    if (!buf) return;
    const streets = [
      { x: -125, z: 8 },
      { x: 125, z: 6 },
      { x: 0, z: -125 },
      { x: 0, z: 125 },
    ];
    const s = streets[Math.floor(Math.random() * streets.length)];
    const e = this.makeEmitter({ x: s.x, y: 3, z: s.z }, 165, 0.45, 0.55, { near: 5800, far: 2200 });
    const dur = buf.duration;
    const t0 = ctx.currentTime + 0.05;
    const along = Math.abs(s.x) > 1; // anchored east/west: street runs along z
    const dir = Math.random() < 0.5 ? 1 : -1;
    this.wagonPath = { e, t0, dur, along, dir, sx: s.x, sz: s.z };
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(e.gain);
    src.start(t0);
    src.onended = () => this.dropEmitter(e);
    window.setTimeout(() => this.dropEmitter(e), (dur + 2) * 1000);
  }

  /** Diagnostics: steady-state zone gains at an arbitrary listener position. */
  zoneGainsAt(x: number, z: number): ZoneGains {
    return computeZoneGains(x, z);
  }

  // -------------------------------------------------------------- update

  update(_dt: number, f: SoundscapeFrame): void {
    this.lastInside = f.inside;
    if (!this.built || !this.ctx || !this.on) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const smooth = 0.12;

    // Interior acoustics: outdoors drops to a muffled hush behind the brick walls while the
    // dedicated indoor courthouse soundscape crossfades in (and back out on exit).
    this.exteriorLP!.frequency.setTargetAtTime(f.inside ? 300 : 18000, now, 0.45);
    this.exterior!.gain.setTargetAtTime(f.inside ? 0.14 : 1, now, 0.45);
    this.courthouseIndoor?.update(f.inside, f.tod, this.on);

    // Day / evening beds (golden hour keeps the daytime bed, slightly calmer)
    const evening = f.tod === 'evening';
    this.dayBed!.gain.setTargetAtTime(evening ? 0 : f.tod === 'golden' ? 0.85 : 1, now, 0.8);
    this.eveningBed!.gain.setTargetAtTime(evening ? 1 : 0, now, 0.8);
    if (this.humanBed) {
      const chatterTarget = f.inside ? 0 : evening ? 0.03 : f.tod === 'golden' ? 0.08 : 0.12;
      this.humanBed.gain.setTargetAtTime(chatterTarget, now, 0.6);
    }
    if (this.capitolLevel && this.capitolEmitter) {
      this.capitolEmitter.maxGain = evening ? 0.8 : 0.58;
    }

    // Listener basis
    const fx = Math.sin(f.yaw);
    const fz = Math.cos(f.yaw);
    const rx = -fz; // right vector = forward × up
    const rz = fx;
    const ly = f.overview ? 0 : f.y;

    // Capitol Theatre vs. Victrola (TR-95): wider corner-aware zones.
    // Victrola reaches ~75-90 ft north along East Square and west toward the Square, and ducks
    // smoothly to 0 once the listener passes the e1101 brick corner toward Capitol Park.
    // Capitol reaches ~80-100 ft across Capitol Park, and ducks to 0 once the listener rounds
    // the corner north onto East Square. The corner factors are separated by a dead band in
    // corner progress (0.46 .. 0.56), so the two gains are never both > 0.
    const zones = computeZoneGains(f.x, f.z, ly);
    this.lastZones = zones;
    const victrolaNominal = Math.max(1e-6, 0.85 * emitterAtt(Math.hypot(VICTROLA_POS.x - f.x, VICTROLA_POS.z - f.z, VICTROLA_POS.y - ly), 22, 0.85));
    const capitolNominal = Math.max(1e-6, 0.6 * emitterAtt(Math.hypot(CAPITOL_POS.x - f.x, CAPITOL_POS.z - f.z, CAPITOL_POS.y - ly), 24, 0.8));
    const victrolaDuck = zones.victrola / victrolaNominal;
    const capitolDuck = zones.capitol / capitolNominal;
    const pocketDuck: Array<[Emitter | undefined, number, number]> = [
      [this.pockets.woolworthPiano, zones.woolworthPiano, 0.42],
      [this.pockets.moonlightCafe, zones.moonlightCafe, 0.5],
      [this.pockets.bank, zones.bank, 0.28],
      [this.pockets.saddlery, zones.saddlery, 0.32],
      [this.pockets.saddleryHorse, zones.saddleryHorse, 0.65],
      [this.pockets.campbellHardware, zones.campbellHardware, 0.45],
      [this.pockets.mcfallHardware, zones.mcfallHardware, 0.45],
    ];

    for (const e of this.emitters) {
      if (this.carVoices.some((cv) => cv.e === e)) continue; // driven by updateCarVoices
      const dx = e.x - f.x;
      const dy = e.y - ly;
      const dz = e.z - f.z;
      const horiz = Math.hypot(dx, dz);
      const dist = Math.hypot(horiz, dy);
      const att = e.refDist / (e.refDist + e.rolloff * Math.max(0, dist - e.refDist));
      let duck = 1;
      if (e === this.victrolaEmitter) duck = victrolaDuck;
      else if (e === this.capitolEmitter) duck = capitolDuck;
      else if (e === this.horseEmitter) duck = 0; // replaced by the richer saddlery hitched-horse pocket
      else {
        for (const [pe, zg, mx] of pocketDuck) {
          if (pe && e === pe) {
            const nominal = Math.max(1e-6, mx * emitterAtt(dist, e.refDist, e.rolloff));
            duck = zg / nominal;
          }
        }
      }
      e.gain.gain.setTargetAtTime((e.maxGain * att * att * 0.5 + e.maxGain * att * 0.5) * duck, now, smooth);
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

    // Wagon pass-by motion (positional / stereo-panned)
    if (this.wagonPath) {
      const w = this.wagonPath;
      const k = (now - w.t0) / w.dur;
      if (k > 1.2) this.wagonPath = null;
      else {
        const off = (Math.max(0, Math.min(1, k)) - 0.5) * 260 * w.dir;
        if (w.along) w.e.z = w.sz + off;
        else w.e.x = w.sx + off;
      }
    }

    // Spatial drive-by voices, one per cruising Model T
    this.updateCarVoices(_dt, f, rx, rz, ly);

  }
}
