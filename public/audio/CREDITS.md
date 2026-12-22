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

The ambient layers (breeze, birds, crickets, Model T chug, courthouse clock chime,
distant steam-train whistle, horse hooves, footsteps) are synthesized live with the
Web Audio API, so they need no audio files.
