import { assetUrl } from '../assetUrl';

/**
 * Nine-character voiced dialogue. Clips are static MP3s named by dialogue node id:
 *   audio/voices/<npcId>/<nodeId>.mp3
 * Nothing here is fetched until a voiced dialogue line is actually shown or replayed.
 */
export const VOICED_DIALOGUE: Readonly<Record<string, readonly string[]>> = {
  sheriff: ['root', 'root_dusk', 'birger_dusk', 'background', 'background_dusk', 'prohibition', 'birger', 'traffic', 'jail'],
  campbell: ['root', 'homes', 'corner', 'capitol'],
  august_cavalli: ['root', 'supplies', 'benton', 'gossip'],
  netta_cavalli: ['root', 'supplies', 'together', 'gossip'],
  mayor: ['root', 'founders', 'tornado', 'growth', 'woolworth', 'rivalry', 'square_founding'],
  ward: ['root', 'bank', 'library', 'tenants', 'family'],
  circuit_clerk: ['root', 'story', 'docket', 'vaults', 'stairs'],
  court_judge: ['root', 'courtroom', 'wings', 'justice'],
  usher: ['root', 'films', 'music', 'rumors'],
};

export function hasVoiceClip(npcId: string, nodeId: string): boolean {
  return VOICED_DIALOGUE[npcId]?.includes(nodeId) ?? false;
}

export function voiceClipUrl(npcId: string, nodeId: string): string {
  return assetUrl(`audio/voices/${encodeURIComponent(npcId)}/${encodeURIComponent(nodeId)}.mp3`);
}

interface VoiceHooks {
  isMuted: () => boolean;
  setDuck: (ducked: boolean) => void;
}

/** One reusable HTMLAudioElement, loaded only on demand (iOS-safe, no startup preload). */
export class NpcVoicePlayer {
  private audio: HTMLAudioElement | null = null;
  private current: { npcId: string; nodeId: string } | null = null;
  private token = 0;
  private playing = false;
  private lastSrc: string | null = null;
  private playCount = 0;

  private readonly hooks: VoiceHooks;

  constructor(hooks: VoiceHooks) {
    this.hooks = hooks;
  }

  private element(): HTMLAudioElement {
    if (!this.audio) {
      const a = new Audio();
      a.preload = 'none';
      a.setAttribute('playsinline', '');
      a.addEventListener('ended', () => this.finish());
      a.addEventListener('error', () => {
        if (a.getAttribute('src')) this.finish();
      });
      this.audio = a;
    }
    return this.audio;
  }

  /** A dialogue line was shown (card opened or advanced). Stops any previous line, then speaks this one if voiced. */
  showLine(npcId: string, nodeId: string): void {
    this.halt();
    this.current = hasVoiceClip(npcId, nodeId) ? { npcId, nodeId } : null;
    if (this.current) this.start();
    this.paintButton();
  }

  /** Speaker/replay button: restart the current voiced line from the beginning. */
  replay(): void {
    if (!this.current) return;
    this.halt();
    this.start();
  }

  /** Dialogue closed, another card opened, etc. */
  stop(): void {
    this.halt();
    this.current = null;
    this.paintButton();
  }

  /** Global sound toggled. Muting stops speech immediately and lifts the duck. */
  onMuteChanged(muted: boolean): void {
    if (muted) this.halt();
    this.paintButton();
  }

  private start(): void {
    if (!this.current) return;
    if (this.hooks.isMuted()) {
      this.paintButton();
      return;
    }
    const a = this.element();
    const token = ++this.token;
    const src = voiceClipUrl(this.current.npcId, this.current.nodeId);
    this.lastSrc = src;
    a.src = src;
    this.playCount++;
    this.playing = true;
    this.hooks.setDuck(true);
    this.paintButton();
    let p: Promise<void> | undefined;
    try {
      p = a.play();
    } catch {
      this.finish();
      return;
    }
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // AbortError from a quick stop/advance, or autoplay rejection: stay silent, no console noise.
        if (token === this.token) this.finish();
      });
    }
  }

  private halt(): void {
    this.token++;
    const a = this.audio;
    if (a) {
      try {
        a.pause();
      } catch {
        /* ignore */
      }
      if (a.getAttribute('src')) {
        a.removeAttribute('src');
        try {
          a.load();
        } catch {
          /* ignore */
        }
      }
    }
    this.playing = false;
    this.hooks.setDuck(false);
  }

  private finish(): void {
    this.playing = false;
    this.hooks.setDuck(false);
    this.paintButton();
  }

  private paintButton(): void {
    const btn = document.querySelector<HTMLButtonElement>('#dialogue [data-voice-replay]');
    if (!btn) return;
    const muted = this.hooks.isMuted();
    btn.classList.toggle('is-speaking', this.playing);
    btn.classList.toggle('is-muted', muted);
    btn.setAttribute('aria-pressed', this.playing ? 'true' : 'false');
    const label = muted
      ? 'Sound is off. Turn sound on to hear this line'
      : this.playing
        ? 'Speaking. Click to replay this line'
        : 'Replay this spoken line';
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }

  status(): Record<string, unknown> {
    const a = this.audio;
    return {
      current: this.current,
      playing: this.playing,
      paused: a ? a.paused : true,
      src: a?.getAttribute('src') ?? null,
      lastSrc: this.lastSrc,
      currentTime: a?.currentTime ?? 0,
      duration: a && Number.isFinite(a.duration) ? a.duration : 0,
      playCount: this.playCount,
      elementCount: this.audio ? 1 : 0,
    };
  }
}
