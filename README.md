# 🐣 Tab-Hoarder Tamagotchi

> **A production-grade Chrome Manifest V3 extension that turns browser tab hygiene into an interactive retro Tamagotchi RPG — complete with a draggable PiP floating companion, Pomodoro Focus Sprints, Boss Battles, Tab Workspaces, a 12×12 Pixel Art Pet Designer, and zero-asset Web Audio chiptune SFX.**

![Chrome Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)
![WXT](https://img.shields.io/badge/WXT-0.21-10b981)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Zero External Assets](https://img.shields.io/badge/Assets-100%25%20Procedural%20SVG%20%26%20Web%20Audio-a855f7)

---

## Executive Summary

**Tab-Hoarder Tamagotchi** solves real browser tab clutter by combining practical tab-management tooling (duplicate zapping, domain grouping, session snapshotting, and stale-tab archiving) with an engaging, privacy-first virtual pet that lives both in the Chrome toolbar and as an interactive **Picture-in-Picture (PiP) floating widget** on any webpage.

- **100% Local & Privacy-First:** Zero backend servers, zero telemetry, zero external network calls. All tab metadata and pet state stay strictly inside `chrome.storage.local`.
- **Zero External Media Assets:** Every pixel-art pet, boss sprite, accessory, particle aura, and 8-bit sound effect is generated programmatically via crisp inline SVG (`shapeRendering="crispEdges"`) and the Web Audio API.
- **Ephemeral-Safe MV3 Architecture:** Built from the ground up for Chrome Manifest V3 service worker lifecycles with serialized state mutations, strict schema sanitization, and write-before-close durability.

---

## Feature Highlights

### 1. Core Tab Hygiene & Productivity
- **Stale Tab Graveyard & Cryo-Vault Recovery:** Flags tabs untouched for 48h+ (protecting active, pinned, and audible tabs), persists them to a bounded **Cryo-Vault** (`100` entries) *before* closing (`+5 HP`, `+15 XP`, `+10 🪙`), supports 1-click background **Revive**, and exports Markdown checklists (`- [ ] [Title](url)`).
- **Tab Workspaces ("Freeze Session"):** Snapshots all unpinned `http`/`https` tabs in the current window into a named workspace (up to 20 saved), closes them for HP/XP/Coins, and restores the entire session in 1 click.
- **Duplicate-Tab Zapper & Domain Tidier:** Normalizes URLs (ignoring trailing slashes and `#` hashes) to close duplicates while preserving the highest-priority copy, and groups 2+ unpinned tabs per root domain into color-coded Chrome Tab Groups.
- **Opt-In Automation Rules:** Toggle **⚡ Auto-Zap Duplicates** (auto-closes duplicate web tabs on page load, skipping `chrome://` pages) and **💤 Auto-Snooze 72h+** (auto-freezes 72h+ idle tabs into Cryo-Vault).
- **Custom Healthy Tab Goal (`5–25` tabs):** Personalize your healthy tab threshold via slider; auto-heal/drain ticks, mood states, daily streak limits, and toolbar badge colors scale automatically.
- **Tab Hygiene Analytics & RAM Saved (`📊`):** Tracks lifetime tabs purged, duplicates zapped, groups tidied, sessions frozen, best streak, peak open tabs, Focus Sprints, bosses slain, and **Estimated RAM Saved** (`~65 MB/tab`).

### 2. Floating PiP Companion & Pet Personality
- **Draggable, Resizable PiP Corner Pet:** Always-on Shadow DOM floating widget that can be dragged anywhere on the viewport, resized (`270×220` up to `720×820`), scaled (`64px–124px`), expanded to **Full Arcade Mode (`⤢`)**, or tucked into a draggable **minimized pill (`—`)** with automatic edge-aware flipping.
- **🍅 Pomodoro Focus Sprints:** Ephemeral-safe `5m / 15m / 25m / 45m` focus timers backed by `chrome.alarms`, live countdown chips on the floating bubble, pixel study glasses, distraction nudges, and a **+25% Clean Focus Bonus** for opening ≤2 new tabs.
- **👾 Boss Battles (`Tabzilla`, `RAM Monster`, `Hoard Hydra`):** Spawns once daily, at 30+ open tabs, or on demand. Closing tabs (`-10`), Zapping Dupes (`-20`), Purging 48h+ (`-25`), and Tidying Domains (`-30`) deal damage to win Coin + XP + Potion Boss Chests.
- **💤 Sleep Cycle / Night Mode:** Auto-activates from 11:00 PM–7:00 AM (or manually via `🌙`/`☀️`), putting Tabby in a pixel nightcap with floating `Zzz`, quieting non-critical popups, and halving HP drain while resting.
- **🎭 Site-Aware Funny Reactions:** 100% local hostname reactions for GitHub, LeetCode, Stack Overflow, YouTube, Spotify, Reddit, ChatGPT, Notion, Gmail, and more — including playful callouts when distracted during Focus Mode.

### 3. RPG Progression, Customization & Economy
- **Lv. 1 → Lv. 20+ Progression & 6 Evolution Tiers:** Evolve through `Pixel Egg` → `Sproutling` → `Tab Dragon` → `Cyber Phoenix` → `Cosmic Leviathan` → `Astral Emperor`, unlocking **10 species**, **11 layerable hats/accessories**, **9 color skins**, and **8 stage themes**. Every species remembers its own saved outfit (`speciesLoadouts`).
- **✏️ 12×12 Pixel Art Pet Designer (Unlocks Lv. 5):** Built-in click-and-drag pixel studio with **Mirror Symmetry**, starter templates, custom pet naming, **compact `THT1:` RLE share codes** (copy/import with friends), and **192×192 transparent PNG sticker export**.
- **🪙 Tab Coins, 🛒 Shop, 🎁 7-Day Daily Prizes & 🧪 HP Reserve:** Earn coins from tab hygiene, claim escalating 7-day login prizes, keep **🧪 HP Potions (`+35 HP`, 3 gifted free)** and **💖 Full Elixirs** in reserve for instant healing, and unlock **✨ Animated Particle Auras** (`Sakura Petals`, `Fireflies`, `Matrix Rain`, `Rainbow Aura`).
- **📜 Daily Quests & 🏆 Trophy Case:** 3 rotating daily bounties with real-time progress bars plus 10 retro achievements with claimable Coin & XP rewards.

---

## System Architecture

```mermaid
flowchart LR
  subgraph Chrome["Chrome Extension APIs"]
    Tabs["chrome.tabs &<br/>chrome.tabGroups"]
    Alarms["chrome.alarms<br/>(Health Tick + Focus Timer)"]
    Action["chrome.action<br/>(Live Mood Badge)"]
    Storage[("chrome.storage.local<br/>(PetState + WidgetPrefs)")]
  end

  subgraph SW["MV3 Background Service Worker"]
    BG["entrypoints/background.ts"]
    Engine["utils/petEngine.ts<br/>(Serialized Mutation Engine)"]
  end

  subgraph UI["Extension UI Surfaces"]
    Popup["entrypoints/popup/App.tsx<br/>(Arcade HUD + Web Audio SFX)"]
    Content["entrypoints/content.tsx<br/>(Shadow DOM Draggable PiP Widget)"]
    Sprites["components/PetSprite.tsx +<br/>BossSprite.tsx + CustomPetDesigner.tsx"]
  end

  Tabs --> BG
  Alarms --> BG
  BG --> Engine
  Engine <--> Storage
  Engine --> Action
  Engine --> Tabs

  Popup -- "chrome.runtime.sendMessage" --> BG
  Content -- "chrome.runtime.sendMessage" --> BG
  Storage -- "chrome.storage.onChanged" --> Popup
  Storage -- "chrome.storage.onChanged" --> Content
  Popup --> Sprites
  Content --> Sprites
```

> For a deep dive into message contracts, permissions, and resilience guarantees, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Key Engineering Decisions

| Challenge | Engineering Solution |
| --- | --- |
| **MV3 Service Worker Ephemerality** | All Chrome listeners (`onInstalled`, `onStartup`, `alarms.onAlarm`, `tabs.*`, `runtime.onMessage`) register synchronously at startup; zero durable state is stored in worker memory. |
| **Race Conditions on Burst Tab Events** | A lightweight per-wake promise queue (`enqueueMutation`) serializes concurrent read-modify-write cycles against `chrome.storage.local` (e.g., closing 25 tabs at once). |
| **Zero Data Loss on Tab Closure** | Both **Cryo-Vault** purges and **Tab Workspace** freezes persist tab metadata to storage *before* invoking `chrome.tabs.remove()`, with a batch-to-individual `Promise.allSettled` fallback (`removeTabsSafely`). |
| **CSS & DOM Isolation on Arbitrary Sites** | The PiP widget mounts inside a WXT Shadow DOM (`createShadowRootUi`) with `pointer-events: none` on the root host, non-HTML document guards (`!document?.body`), and invalidated-context `try/catch` guards. |
| **CSP-Compliant Audio & Shareable Art** | Chiptune SFX (`utils/sfx.ts`) synthesize waveforms directly via `AudioContext` with `onended` node cleanup; custom 12×12 sprites encode via palette + RLE (`utils/spriteCodec.ts`) with strict hex/bounds validation on decode. |

---

## Tech Stack

- **Framework & Build:** WXT (`0.21`), Vite (`8`), Chrome Manifest V3
- **UI & Language:** React `19`, TypeScript `5.9` (strict `tsc --noEmit`)
- **Browser APIs:** `chrome.tabs`, `chrome.tabGroups`, `chrome.storage.local`, `chrome.alarms`, `chrome.action`, `chrome.runtime`
- **Graphics & Audio:** Procedural SVG (`crispEdges`), HTML5 Canvas PNG export, Web Audio API (`OscillatorNode` + `GainNode`)

---

## Project Structure

```text
├── components/
│   ├── BossSprite.tsx         # 16x16 pixel-art Boss sprites (Tabzilla, RAM Monster, Hoard Hydra)
│   ├── CustomPetDesigner.tsx  # 12x12 pixel editor with mirror symmetry, share codes & PNG export
│   └── PetSprite.tsx          # 10+ pixel avatars, 11 hats, 9 skins, nightcap, focus glasses & auras
├── entrypoints/
│   ├── background.ts          # MV3 service worker (alarms, tab listeners, auto-rules, message router)
│   ├── content.tsx            # Shadow DOM draggable/resizable PiP widget with live reactions
│   └── popup/
│       ├── App.tsx            # Arcade HUD, Shop, Daily Quests, Stats/Trophies, Workspaces & Guide
│       ├── index.html
│       ├── main.tsx
│       └── style.css
├── utils/
│   ├── achievements.ts        # 10 Trophy Case achievements & evaluator
│   ├── guideContent.ts        # Shared in-app Care Guide synced with engine constants
│   ├── petEngine.ts           # Ephemeral-safe state engine (HP/XP/Coins/Levels/Bosses/Focus/Vault)
│   ├── sfx.ts                 # Zero-asset Web Audio API 8-bit chiptune synthesizer
│   ├── siteReactions.ts       # 100% local site-aware personality & focus distraction nudges
│   └── spriteCodec.ts         # Palette + RLE THT1 share code codec & 192x192 PNG sticker exporter
├── ARCHITECTURE.md            # System architecture, permissions breakdown & failure-handling guide
└── wxt.config.ts              # WXT + React + Manifest V3 permissions config
```

---

## Local Development & Testing

### Prerequisites
- Node.js 18+ and npm
- Google Chrome (or any Chromium-based browser)

### Build & Verify
```bash
npm install
npm run compile   # Strict TypeScript typecheck (tsc --noEmit)
npm run build     # Production Chrome MV3 bundle -> .output/chrome-mv3
```

### Load Unpacked in Chrome
1. Run `npm run build`.
2. Navigate to `chrome://extensions` and enable **Developer mode** (top-right).
3. Click **Load unpacked** and select the `.output/chrome-mv3` directory.
4. Pin **Tab-Hoarder Tamagotchi** to your toolbar and open any webpage to see your floating PiP companion in action!
