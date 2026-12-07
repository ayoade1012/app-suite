# Cross-Platform App Suite (9 category apps + bonus)

Built from the APK feature catalog (`../apk-feature-catalog.md`) — one focused PWA per catalog category. All are local-first, installable PWAs (desktop + mobile browser).

## The 9 category apps

| Category (from catalog) | App | Key features (cloned/inspired) |
|---|---|---|
| Music/Audio Creation (28) | **SoundLab** (`soundlab/`) | Tone/frequency generator, metronome, 16-step drum sequencer, mic recorder |
| Creative/Photo/Video/Art (5) | **SketchStudio** (`sketchstudio/`) | Mandala/symmetry drawing, photo filters/adjust/export |
| Video/Streaming/Playback (14) | **PlayHub** (`playhub/`) | Local video/audio player, playlist, speed/loop, PiP, snapshot, subtitles (VTT) |
| Productivity/Docs/Reference (21) | **DocuHub** (`docuhub/`) | Markdown editor/preview, local doc library, reference notes, text reader, export/print |
| Finance/Trading/Crypto (26) | **TradeKit** (`tradekit/`) | Position size, risk/reward, PnL, trade journal, watchlist (planning only) |
| Sports/Football Games (13) | **SquadManager** (`squadmanager/`) | Squad roster, formation builder, match tracker/stats |
| Communication/Social (34) | **ConnectHub** (`connecthub/`) | Contacts, message templates, quick share/mailto, meeting/link hub |
| Browsers/VPN/Network (33) | **NetKit** (`netkit/`) | Bookmarks/start page, URL encode/decode/parse, fetch tester, network/device info |
| Utilities/File/Sharing (111) | **UtilityHub** (`utilityhub/`) | File inspector, images-to-PDF/print, text transforms, base64/JSON/hash, color/timestamp tools |

**Bonus:** **FocusKit** (`focuskit/`) — notes, scan-to-PDF, converters, pomodoro.

## Run locally

```bash
cd "/home/linux/Documents/Default Project/apps"
python3 -m http.server 8765
```

Open `http://localhost:8765/` (app index) or any app directly (e.g. `http://localhost:8765/soundlab/`).

## Notes
- Cross-platform by design (PWA). For native packaging, wrap with Tauri or Capacitor.
- Features are clean reimplementations inspired by the APK feature clusters you own; no proprietary code/assets were copied.
- Some categories (social messaging, VPN, live trading/streaming) are represented by local/offline-safe toolkits rather than server-backed clones.
