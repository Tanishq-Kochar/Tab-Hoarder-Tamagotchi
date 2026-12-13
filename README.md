# Tab-Hoarder Tamagotchi

**A Chrome Manifest V3 extension that turns browser tab hygiene into a retro 8-bit virtual pet—complete with evolution stages, Cryo-Vault tab recovery, duplicate-tab zapping, and zero-asset Web Audio chiptune SFX.**

Built with **WXT**, **React 19**, **TypeScript**, and **Chrome Manifest V3**.

---

## Key Features

- **Ephemeral-Safe Pet Engine:** Tracks HP (`0–100`), XP, low-tab streaks (`<= 15` open tabs/day), 4 reactive moods (`happy`, `sweating`, `sick`, `critical`), and 3 evolution stages (`Pixel Egg` → `Sproutling` → `Tab Dragon`) via `chrome.alarms` every 15 minutes.
- **Animated Pixel-Art SVG Sprites:** Self-contained 22×22 `crispEdges` pixel-art sprites with CSS keyframe animations per mood and a dynamic retro speech bubble that calls out your oldest untouched tab.
- **Stale Tab Graveyard & Cryo-Vault Recovery:** Identifies tabs untouched for 48+ hours (excluding active, pinned, and audible tabs), archives them into a bounded **Cryo-Vault** before closing (`+5 HP`, `+15 XP` per tab), supports 1-click background **Revive**, and exports a Markdown checklist (`- [ ] [Title](url)`).
- **Duplicate-Tab Zapper:** Normalizes URLs (ignoring trailing slashes and `#` fragments), preserves the most recently active copy, and zaps duplicates for `+3 HP` and `+10 XP` each.
- **Zero-Asset 8-Bit Chiptune SFX:** Synthesizes retro coin chimes, evolution arpeggios, and laser zaps directly via the Web Audio API with zero `.mp3`/`.wav` assets and a persistent mute toggle.
- **Optional Low-HP Corner Overlay:** Injects a dismissible Shadow DOM warning badge into active web pages whenever `HP < 40` and the overlay toggle is enabled.

---

## Architecture

```mermaid
flowchart LR
  subgraph Chrome["Chrome Runtime & APIs"]
    Tabs["chrome.tabs<br/>(onCreated / onRemoved /<br/>onActivated / onUpdated)"]
    Alarms["chrome.alarms<br/>(pet-health-tick / 15m)"]
    Badge["chrome.action<br/>(Tab Count + Mood Color)"]
    Storage[("chrome.storage.local<br/>(PetState + Cryo-Vault)")]
  end

  subgraph SW["MV3 Background Service Worker"]
    BG["entrypoints/background.ts"]
    Engine["utils/petEngine.ts<br/>(Serialized State Engine)"]
  end

  subgraph UI["Extension UI Surfaces"]
    Popup["entrypoints/popup/App.tsx<br/>(320px Arcade HUD + Web Audio SFX)"]
    Content["entrypoints/content.tsx<br/>(Shadow DOM Low-HP Overlay)"]
  end

  Tabs --> BG
  Alarms --> BG
  BG --> Engine
  Engine <--> Storage
  Engine --> Badge

  Popup -- "chrome.runtime.sendMessage<br/>(ZAP_DUPLICATES / REVIVE_VAULT_TAB / CLEAR_VAULT)" --> BG
  Popup <--> Storage
  Storage -- "chrome.storage.onChanged" --> Popup
  Storage -- "chrome.storage.onChanged" --> Content
```

---

## Engineering Decisions

- **Ephemeral-Safe MV3 Persistence:** Chrome MV3 service workers terminate when idle. All listeners (`onInstalled`, `onStartup`, `alarms.onAlarm`, `tabs.*`, `runtime.onMessage`) are registered synchronously at startup, and every piece of state lives in `chrome.storage.local` with strict schema sanitization on read. A lightweight per-wake promise queue (`enqueueMutation`) serializes rapid burst events (e.g., closing 20 tabs at once) to prevent read-modify-write races without storing durable state in memory.
- **Shadow DOM Isolation:** The low-HP corner overlay mounts via WXT's `createShadowRootUi`, encapsulating styles so host page CSS cannot break the badge and extension styles cannot leak into host layouts. The script skips non-HTML documents (e.g., XML/SVG/PDF where `document.body` is null) and sets `pointer-events: none` on the host container so hidden overlays never intercept clicks.
- **Bounded Local Caching:** Before `purgeStaleTabs()` closes tabs, it persists archived metadata into `cryoVault` (capped at `100` entries, newest first) to keep `chrome.storage.local` usage predictable and fast while guaranteeing users never lose important links.
- **Zero-Asset CSP-Compliant Audio:** All sound effects in `utils/sfx.ts` are generated programmatically with `AudioContext` square/triangle oscillators and gain envelopes, with `onended` node disconnection—avoiding external media bundles and remaining 100% Manifest V3 CSP compliant.
- **Resilient Batch Tab Operations:** Tab removal (`removeTabsSafely`) attempts a single batch `chrome.tabs.remove(ids)` and gracefully falls back to per-tab `Promise.allSettled` removal if a tab was closed externally mid-flight, preventing partial failures from aborting purges or zaps.

---

## Local Development & Build

### Prerequisites
- Node.js 18+ and npm
- Google Chrome (or any Chromium-based browser)

### Install & Build

```bash
npm install
npm run compile   # Strict TypeScript check (tsc --noEmit)
npm run build     # Production MV3 bundle -> .output/chrome-mv3
```

### Load Unpacked in Chrome

1. Run `npm run build`.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `.output/chrome-mv3` directory.
5. Pin **Tab-Hoarder Tamagotchi** to your toolbar to see the live tab-count mood badge and open the Arcade HUD.

---

## Project Structure

```text
├── components/
│   └── PetSprite.tsx          # 22x22 animated pixel-art SVG sprites & speech bubble
├── entrypoints/
│   ├── background.ts          # MV3 service worker (alarms, tab listeners, runtime messages)
│   ├── content.tsx            # Shadow DOM low-HP corner warning overlay
│   └── popup/
│       ├── App.tsx            # 320px dark-mode Arcade HUD, Graveyard, Zapper & Cryo-Vault
│       ├── index.html
│       ├── main.tsx
│       └── style.css
├── utils/
│   ├── petEngine.ts           # Ephemeral-safe state engine, Cryo-Vault & duplicate detector
│   └── sfx.ts                 # Zero-asset Web Audio API 8-bit chiptune synthesizer
└── wxt.config.ts              # WXT + React + Manifest V3 permissions config
```
