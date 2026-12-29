# 1925 Benton Public Square — Soundscape Audio Credits

## Public-domain status

Under the U.S. Music Modernization Act (CLASSICS Act), every sound recording first
published in the United States in **1925 or earlier entered the public domain on
January 1, 2026**. Both recordings below are U.S. releases from 1921–1922, so they
are in the public domain in the United States and free to use here.

Both transfers come from the **Internet Archive Great 78 Project**
(digitized by George Blood, L.P.): <https://archive.org/details/georgeblood>

---

## \`victrola-1925.mp3\` — Victrola Shop storefront (Stegmeyer-Woolard Drug, East Side)

| Field | Detail |
| --- | --- |
| Title | **Stumbling** (Fox Trot) |
| Artist | **Vincent Lopez and His Hotel Pennsylvania Orchestra** |
| Composer | Zez Confrey |
| Label | Okeh 4612-B (matrix 70639 a), USA |
| Year | **1922** (Internet Archive metadata \`date: 1922\`) |
| Source | <https://archive.org/details/78_stumbling_vincent-lopez-and-his-hotel-pennsylvania-orchestra-zez-confrey_gbia0077434b> |

## \`capitol-piano-1925.mp3\` — Capitol Theatre lobby

| Field | Detail |
| --- | --- |
| Title | **Kitten on the Keys** (Piano Solo) |
| Artist | **Zez Confrey** |
| Composer | Zez Confrey |
| Label | Edison 50898-L (matrix 8226), USA |
| Year | **1921** (Internet Archive metadata \`date: 1921\`) |
| Source | <https://archive.org/details/78_kitten-on-the-keys_zez-confrey-zez-confrey_gbia0566187a> |

## How the loops were made

- A ~52.5 s excerpt was taken from each transfer, and its last 2.5 s were
  equal-power crossfaded into its first 2.5 s, giving a **50 s seamless loop**
  whose boundary is continuous (no click or volume dip at the loop point).
- Gentle high-pass at 90 Hz (removes rumble), loudness normalized to about −18 LUFS.
- Exported as **mono MP3, ~64 kbps, ~400 KB each** so GitHub Pages loads them quickly.
- In the app, the Victrola Shop emitter runs the music through a vintage horn
  band (~300 Hz – 3.4 kHz), and the Capitol emitter is additionally muffled as if
  heard through the lobby doors.

## Swapping in your own tracks (e.g. Studio One exports)

1. In Studio One, export your mix as **MP3** (mono is fine; 64–128 kbps keeps it small).
2. Name the files exactly **\`victrola-1925.mp3\`** (music-store storefront) and
   **\`capitol-piano-1925.mp3\`** (Capitol Theatre) and put them in this folder,
   \`public/audio/\`, replacing the existing files.
3. Rebuild/redeploy (\`npm run build\`, then commit and push to \`main\`; GitHub Pages
   redeploys automatically). For a quick local check use \`npm run dev\`.
4. Tip: trim to roughly 45–60 s and make the end crossfade into the beginning so
   the loop is seamless. Any length works, though, because the app loops whatever
   file is there.

The remaining ambient layers (breeze, square murmur, Model T chug, horse hooves) are
synthesized live with the Web Audio API. The earlier synthesized courthouse clock chime
was removed (the 1874-75 Courthouse had no clock or bell tower) and replaced by the
recorded distant church bells described below. The synthesized
footstep sound has been removed entirely.

---

## Recorded nature & steam-train ambience (added December 2026)

These three tracks replace the earlier synthesized birdsong, synthesized evening
crickets and synthesized train whistle. All source recordings are public domain,
Public Domain Mark or CC0.

### \`birds-1925.mp3\` — daytime songbirds (32 s seamless loop, mono 80 kbps)

A mix of real field recordings of songbirds common in Southern Illinois:

| Species | Source | Recordist | License |
| --- | --- | --- | --- |
| American Robin | [Yellowstone sound library – American Robin – 001](https://commons.wikimedia.org/wiki/File:Yellowstone_sound_library_-_American_Robin_-_001.mp3) | NPS & MSU Acoustic Atlas / Jennifer Jerrett | Public domain (U.S. NPS) |
| Tufted Titmouse | [Tufted_Titmouse.ogg](https://commons.wikimedia.org/wiki/File:Tufted_Titmouse.ogg) | G. McGrane | Public domain |
| Carolina Wren | [Carolina_Wren.ogg](https://commons.wikimedia.org/wiki/File:Carolina_Wren.ogg) | G. McGrane | Public domain |
| Northern Cardinal | [Northern_Cardinal.ogg](https://commons.wikimedia.org/wiki/File:Northern_Cardinal.ogg) | G. McGrane | Public domain |
| Dove cooing | [Dove_cooing.ogg](https://commons.wikimedia.org/wiki/File:Dove_cooing.ogg) | mary905 | Public domain |

Band-passed, lightly denoised and declicked, layered, and loop-crossfaded (2.5 s).

### \`crickets-1925.mp3\` — evening crickets (26 s seamless loop, mono 80 kbps)

| Field | Detail |
| --- | --- |
| Title | "5, Freedom, MD, USA – The Sunken Hum Broadcast 150 – Watching Lightning Bugs and Listening to Crickets – 30 May 2013" |
| Recordist | Natalia Beylis (aporee ::: maps) |
| License | Public Domain Mark 1.0 |
| Source | <https://archive.org/details/aporee_18262_21215> |

High-passed at 1.5 kHz to remove rumble, 26 s excerpt with a 2 s loop crossfade.

### \`steam-train-1925.mp3\` — distant steam locomotive whistle + chugging pass-by (15 s, mono 80 kbps)

| Part | Source | License |
| --- | --- | --- |
| Multi-chime steam whistle | G48-06 – Steam Train Whistles | CC0 1.0 |
| Steam locomotive passing / chugging | G47-06 – Steam Train Passes By | CC0 1.0 |

Both from Internet Archive "GOLD TAPE: 47 48 49 Trains" (USC Cinema / Sunset Editorial
sound effects collection): <https://archive.org/details/GOLD_TAPE_47_48_49_Trains>.
Low-passed for distance; the whistle opens the clip and the chugging pass-by swells in
under it and fades away. Played every ~60–75 s from the rail line NW of the Square.

### `church-bells-1925.mp3` — soft, distant church bells from South Main (25.7 s, mono 80 kbps)

Replaces the earlier synthesized courthouse clock chime. A few slow, warm bronze bell
tolls, heard as if drifting across the Square from the churches a block or two down
South Main Street (e.g. the 1922 First Baptist Church at S. Main & W. Church).

| Field | Detail |
| --- | --- |
| Title | "Chrurchbells" [sic] — Shove Chapel Church Bells (Colorado College, Colorado Springs, CO) |
| Recordist | s_kellogg (aporee ::: maps) |
| License | Public Domain Mark 1.0 |
| Source | <https://archive.org/details/aporee_65527_75685> |

Processing: a ~24.5 s excerpt of the slow tolling section (seven strikes about 3 s apart,
plus the final decay), mixed to mono, high-passed at 150 Hz, low-passed twice at 2.4 kHz
for distance, blended with a subtle open-air distance reverb (short reflections off nearby
brick fronts plus a soft decaying tail), loudness normalized to about -20 LUFS, and faded
out gently at the end. Played once about 13-17 s after sound is turned on, then every
~75-110 s, positioned at the First Baptist Church on South Main.

## Field recordings & 1922 piano upgrade (added December 2026)

All six clips below are mono 44.1 kHz, 56 kbps MP3s encoded with `ffmpeg` (high-pass
filtered, loudness-normalized, with smooth fade-in/fade-out edges for click-free playback).

### `horse-wagon-1925.mp3` — passing horse-and-wagon hooves, voice-free (18.2 s, mono 56 kbps)

Replaces the earlier Sevilla Cathedral "Hooves & Voices" clip, which contained Spanish voices.

| Field | Detail |
| --- | --- |
| Title | "Silver Tip Ranch's Horse-Drawn Wagon" — Yellowstone National Park Sound Library (`01-Silver-Tip-Ranchs-Horse-Drawn-Wagon.mp3`) |
| Recordist | NPS & MSU Acoustic Atlas / Jennifer Jerrett |
| License | Public domain (U.S. National Park Service) |
| Source | <https://www.nps.gov/yell/learn/photosmultimedia/sounds-horsebackriders.htm> |

Processing: excerpt from 1.2 s for 18.2 s, mixed to mono, high-passed at 70 Hz, 0.5 s fade-in and 1.8 s fade-out, loudness normalized to about −20 LUFS, encoded mono 44.1 kHz 56 kbps. Speech check found no spoken words.

### `horse-snort-1925.mp3` — hitched horse whinny & snort at A. D. Jackson Saddlery (7.5 s, mono 56 kbps)

| Field | Detail |
| --- | --- |
| Title | "Horse Sound Effects" (`053889_horse_neighingwav-40655.mp3`) |
| Creator | cl0udn0te (Internet Archive) |
| License | CC0 1.0 Universal (<https://creativecommons.org/publicdomain/zero/1.0/>) |
| Source | <https://archive.org/details/horse-sound-effects> |

### `square-chatter-1925.mp3` — soft distant town-square crowd murmur (24.5 s seamless loop, mono 56 kbps)

Replaces the earlier San Michele Church, Pavia clip, which had a loud foreground speaker.

| Field | Detail |
| --- | --- |
| Title | "Abcoude, Utrecht, Nederland - Medium Crowd in front of the local Church" (`AbcoudeKerkpleinMediumCrowdWallahBinauralDPA4060.mp3`, crowd walla) |
| Recordist | Jillis Molenaar (aporee ::: maps) |
| License | Public Domain Mark 1.0 (<https://creativecommons.org/publicdomain/mark/1.0/>) |
| Source | <https://archive.org/details/aporee_70033_81571> |

Processing: 26 s excerpt starting at 200 s, mixed to mono, 1.5 s equal-power loop crossfade (24.5 s seamless loop), high-passed at 120 Hz, low-passed twice at 1.8 kHz, loudness normalized to about −20 LUFS, encoded mono 44.1 kHz 56 kbps. The app also low-passes this bed at 1.8 kHz and mixes it at 0.12 (Daylight), 0.08 (Golden Hour), 0.03 (Evening), and 0 inside the Courthouse.

### `saddlery-workshop-1925.mp3` — hammering & hand-sawing workshop at A. D. Jackson Saddlery (22.0 s loop, mono 56 kbps)

| Field | Detail |
| --- | --- |
| Title | "riverside promenade, Srem, Poland - garden works" |
| Recordist | maciej janasik (aporee ::: maps) |
| License | Public Domain Mark 1.0 (<https://creativecommons.org/publicdomain/mark/1.0/>) |
| Source | <https://archive.org/details/aporee_66863_77342> |

### `bank-office-1925.mp3` — vintage mechanical typewriter at First National Bank (20.0 s loop, mono 56 kbps)

| Field | Detail |
| --- | --- |
| Title | "103 N Fahm St, Savannah, GA 31401, USA - The Baxly pool lounge Typewriter" |
| Recordist | jpilar20 (aporee ::: maps) |
| License | Public Domain Mark 1.0 (<https://creativecommons.org/publicdomain/mark/1.0/>) |
| Source | <https://archive.org/details/aporee_65525_75683> |

### `woolworth-piano-1925.mp3` — 1922 upright ragtime piano at F. W. Woolworth Co. (25.1 s loop, mono 56 kbps)

| Field | Detail |
| --- | --- |
| Title | **Coaxing the Piano** (recorded December 7, 1922) |
| Performer / Composer | Frank Westphal (piano), composed by Zez Confrey |
| License | Public Domain Mark 1.0 (<https://creativecommons.org/publicdomain/mark/1.0/>) |
| Source | <https://archive.org/details/loc-jukebox-669590-coaxing-the-piano> |
