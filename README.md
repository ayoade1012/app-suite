# APK Feature Suite

A set of **9 focused cross-platform apps** (plus a bonus) built from a catalog of 316 APKs found on a local machine. Each app covers one feature category.

## Apps (9 categories)

| Category | App | Features |
|---|---|---|
| Music/Audio Creation | SoundLab | Tone/frequency generator, metronome, 16-step drum sequencer, mic recorder, piano/notes |
| Creative/Photo/Video/Art | SketchStudio | Mandala/symmetry drawing, photo editor (filters/adjust/export) |
| Video/Streaming/Playback | PlayHub | Local video/audio player, playlist, speed/loop, A-B loop, PiP, snapshot, VTT subtitles, visualizer |
| Productivity/Docs/Reference | DocuHub | Markdown editor/preview, local library, reference notes, reader, export/print |
| Finance/Trading/Crypto | TradeKit | Position size, risk/reward, PnL, trade journal, watchlist |
| Sports/Football Games | SquadManager | Squad roster, formation builder, match tracker/stats |
| Communication/Social | ConnectHub | Contacts, message templates, share/mailto, meeting/link hub |
| Browsers/VPN/Network | NetKit | Bookmarks/start page, URL encode/decode/parse, fetch tester, network/device info |
| Utilities/File/Sharing | UtilityHub | File inspector, images-to-PDF/print, text transforms, base64/JSON/SHA-256, color/timestamp |

Bonus: **FocusKit** (notes, scan-to-PDF, converters, pomodoro).

## Cross-platform

- **Web/PWA (all platforms):** works on Linux, Windows, macOS, Android, iOS in any modern browser. Installable as a PWA.
- **Desktop (Linux/Windows/macOS):** Tauri v2 wrapper in `suite-desktop/` (same model as Poseidon Workbench).
- **Android/iOS:** PWAs work now; Tauri mobile scaffolding can be added with `npm run tauri android init` / `npm run tauri ios init` (requires Android SDK/NDK and Xcode).

## Run as web/PWA

```bash
cd apps
python3 -m http.server 8765
# open http://localhost:8765/
```

## Run desktop (Tauri)

```bash
cd suite-desktop
npm install
npm run tauri dev
```

Build: `npm run tauri build`

## Catalog

See `apk-feature-catalog.md` for the source feature inventory (316 APKs scanned, 285 unique app/version entries).

## Notes
- Clean reimplementations inspired by feature clusters from apps you own; no proprietary code/assets copied.
- Server-backed categories (messaging, VPN, live streaming/trading) are represented as local/offline-safe toolkits.
