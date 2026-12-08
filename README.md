# App Suite

[![Open App Suite](https://img.shields.io/badge/Open-App%20Suite-2ea44f?style=for-the-badge)](https://ayoade1012.github.io/app-suite/)
[![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-blue?style=flat-square)](https://ayoade1012.github.io/app-suite/)

**Live PWA:** https://ayoade1012.github.io/app-suite/

A set of **9 focused cross-platform apps** (plus a bonus) built from a catalog of 316 APKs found on a local machine. Each app covers one feature category and includes the deepened, feasible features from that category.

## Apps (9 categories)

| Category | App | Deepened features |
|---|---|---|
| Music/Audio Creation | SoundLab | Tone/frequency generator + sweep + presets, metronome (BPM/beats/accent), 16-step drum sequencer, mic recorder/download, piano keyboard (wave/octave), noise generator (white/pink/brown), binaural beats, tap tempo, interval ear-training quiz |
| Creative/Photo/Video/Art | SketchStudio | Mandala/symmetry drawing (segments/mirror/undo/export), photo editor (brightness/contrast/saturate/grayscale/blur/hue/rotate-export), flipbook animation (frames, onion skin, FPS, play, duplicate/delete) |
| Video/Streaming/Playback | PlayHub | Local video/audio player, playlist, speed/loop, A-B loop, PiP, snapshot, VTT subtitles, audio visualizer |
| Productivity/Docs/Reference | DocuHub | Markdown editor/preview, local doc library, find/replace, checklist mode, word/char/line stats, export/print, text reader, local PDF viewer |
| Finance/Trading/Crypto | TradeKit | Position size, risk/reward, PnL/return, compound interest, margin/leverage, trade journal + CSV export, watchlist |
| Sports/Football Games | SquadManager | Squad roster + ratings, random starting XI, formation builder (presets), match tracker with W/D/L/points stats |
| Communication/Social | ConnectHub | Contacts, vCard export/import, message templates, quick share/mailto, WhatsApp/SMS/Telegram link generators, meeting/link hub |
| Browsers/VPN/Network | NetKit | Bookmarks/start page, URL encode/decode/parse, fetch tester, browser/network info, download time calculator, HTTP status reference |
| Utilities/File/Sharing | UtilityHub | File inspector, images-to-PDF/print, text transforms, base64/JSON/SHA-256/UUID, color tool, timestamp converter, password generator, regex tester |

Bonus: **FocusKit** (notes, scan-to-PDF, converters, pomodoro).

## Cross-platform

- **Web/PWA (all platforms):** Linux, Windows, macOS, Android, iOS in any modern browser. Installable as a PWA.
- **Desktop (Linux/Windows/macOS):** Tauri v2 wrapper in `suite-desktop/` (Poseidon-style) + GitHub Actions build workflow.
- **Android:** Tauri Android project is included (`suite-desktop/src-tauri/gen/android/`). Build locally with Android SDK/NDK set, or use the `Build Android` GitHub Actions workflow.
- **iOS:** PWA works now. On macOS + Xcode, run `npm run tauri ios init` in `suite-desktop/` then `npm run tauri ios dev/build`.

## Run

```bash
cd apps && python3 -m http.server 8765   # web/PWA
cd suite-desktop && npm install && npm run tauri dev   # desktop
```

### Mobile (Android)
```bash
cd suite-desktop
export ANDROID_HOME=/path/to/Android/Sdk
export NDK_HOME=$ANDROID_HOME/ndk/<version>
npm install
npm run tauri android init   # already generated in repo
npm run tauri android dev    # or: npm run tauri android build -- --apk true
```

### Mobile (iOS, on macOS)
```bash
cd suite-desktop
npm install
npm run tauri ios init
npm run tauri ios dev
```

## Catalog
See `apk-feature-catalog.md` (316 APKs scanned, 285 unique, 9 categories). Features are clean reimplementations inspired by owned-app clusters; server-backed/proprietary services are represented by local/offline-safe equivalents.
