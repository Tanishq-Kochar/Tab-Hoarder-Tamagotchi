# Architecture — Tab-Hoarder Tamagotchi

## 1. System Overview

**Tab-Hoarder Tamagotchi** is a Chrome Manifest V3 extension built with **WXT**, **React 19**, and **TypeScript**. It gamifies browser tab hygiene by pairing an ephemeral-safe background pet state engine with an arcade popup HUD, a Shadow DOM low-HP page overlay, and a zero-asset Web Audio API chiptune synthesizer.

### Core Modules

| Module | Role |
| --- | --- |
| `wxt.config.ts` | WXT + React configuration and Manifest V3 permissions declaration. |
| `entrypoints/background.ts` | MV3 service worker registering lifecycle hooks, 15-minute health alarm, Pomodoro focus alarm, tab/auto-rule listeners, and runtime message handlers. |
| `utils/petEngine.ts` | Serialized state engine owning `PetState` persistence, HP/XP/Coins/Levels (Lv. 1–20+), 6 evolution tiers, Boss Battles, Pomodoro Focus Sprints, Sleep/Night Mode, Tab Workspaces, Auto-Zap/Auto-Snooze, Daily Quests, Particle Auras, and lifetime analytics. |
| `entrypoints/popup/App.tsx` | 320px React arcade HUD with Graveyard, Duplicate Zapper, Domain Tidier, Workspaces, Cryo-Vault (Markdown export), Shop/Quests, Stats/Trophies, Customization Studio, Pixel Designer, and Care Guide. |
| `entrypoints/content.tsx` | Shadow DOM draggable/resizable PiP corner pet widget with edge-aware layout, live tab/boss/focus reactions, quick actions, and full arcade expansion. |
| `components/PetSprite.tsx` | Procedural 22×22 `crispEdges` pixel-art SVG sprites (10+ species + custom 12×12), 11 hats, 9 color skins, nightcap, focus glasses, and 4 animated particle auras. |
| `components/BossSprite.tsx` | 16×16 procedural pixel-art boss sprites (`Tabzilla`, `RAM Monster`, `Hoard Hydra`). |
| `components/CustomPetDesigner.tsx` | Interactive 12×12 pixel art studio (unlocked Lv. 5) with mirror symmetry, templates, share codes, and PNG sticker export. |
| `utils/achievements.ts` | 10 Trophy Case achievements and claimable Coin/XP evaluator. |
| `utils/siteReactions.ts` | 100% local hostname-based pet reactions and Focus Mode distraction callouts. |
| `utils/spriteCodec.ts` | Compact `THT1:` palette + RLE share code encoder/decoder and 192×192 PNG sticker exporter. |
| `utils/guideContent.ts` | Shared in-app Care Guide data synced directly with `petEngine.ts` constants. |
| `utils/sfx.ts` | Zero-asset Web Audio API chiptune synthesizer (`playFeedChime`, `playEvolutionFanfare`, `playLaserZap`). |

---

## 2. Component & Module Data Flow

All durable state is stored under a single key (`tabHoarderPetState`) in `chrome.storage.local`. There is no long-lived in-memory state in the service worker; every wake cycle reads, validates, mutates, and writes back through `utils/petEngine.ts`.

```mermaid
flowchart TD
  subgraph ChromeAPIs["Chrome Extension APIs"]
    Tabs["chrome.tabs<br/>(onCreated / onRemoved / onActivated / onUpdated)"]
    TabGroups["chrome.tabGroups<br/>(group + update)"]
    Alarms["chrome.alarms<br/>(pet-health-tick, 15m)"]
    Action["chrome.action<br/>(Toolbar Badge)"]
    Storage[("chrome.storage.local<br/>tabHoarderPetState")]
  end

  subgraph Background["MV3 Service Worker (entrypoints/background.ts)"]
    Listeners["Lifecycle, Tab & Alarm Listeners"]
    Router["chrome.runtime.onMessage Router"]
  end

  subgraph Engine["State Engine (utils/petEngine.ts)"]
    Queue["enqueueMutation() Promise Queue"]
    Logic["HP / XP / Mood / Streak /<br/>Stale & Duplicate / Cryo-Vault"]
  end

  subgraph Surfaces["UI Surfaces"]
    Popup["Popup HUD (entrypoints/popup/App.tsx)<br/>+ PetSprite + utils/sfx.ts"]
    Content["Content Overlay (entrypoints/content.tsx)<br/>Shadow DOM + PetSprite"]
  end

  Tabs --> Listeners
  Alarms --> Listeners
  Listeners --> Queue
  Router --> Queue
  Queue --> Logic
  Logic <--> Storage
  Logic --> Action
  Logic --> Tabs
  Logic --> TabGroups

  Popup -- "PURGE_STALE_TABS / ZAP_DUPLICATES /<br/>GROUP_TABS_BY_DOMAIN / REVIVE_VAULT_TAB /<br/>CLEAR_VAULT / SYNC_NOW" --> Router
  Popup <--> Storage
  Storage -- "chrome.storage.onChanged" --> Popup
  Storage -- "chrome.storage.onChanged" --> Content
```

### Runtime Message Protocol (`entrypoints/background.ts`)

| Message `type` | Handler | Effect |
| --- | --- | --- |
| `PURGE_STALE_TABS` | `purgeStaleTabs()` | Archives 48h+ untouched tabs to `cryoVault`, closes them, awards `+5 HP` / `+15 XP` per tab. |
| `REVIVE_VAULT_TAB` | `reviveVaultTab({ id, url })` | Reopens an archived Cryo-Vault entry in a background tab and removes it from the vault. |
| `ZAP_DUPLICATES` | `zapDuplicateTabs()` | Normalizes URLs, keeps the highest-priority copy, closes duplicates, awards `+3 HP` / `+10 XP` each. |
| `GROUP_TABS_BY_DOMAIN` | `groupTabsByDomain()` | Groups unpinned current-window tabs sharing a root domain (2+ tabs), awards `+5 HP` / `+10 XP`. |
| `CLEAR_VAULT` | `clearCryoVault()` | Empties `cryoVault` in storage. |
| `FREEZE_WORKSPACE` | `freezeCurrentWorkspace(name, closeTabs)` | Snapshots unpinned HTTP(S) tabs in the current window before closing them for HP/XP/Coins. |
| `RESTORE_WORKSPACE` | `restoreWorkspace(id)` | Reopens all saved tabs from a workspace snapshot in background tabs. |
| `DELETE_WORKSPACE` | `deleteWorkspace(id)` | Removes a saved workspace snapshot from storage. |
| `SYNC_NOW` | `syncTabsAndBadge()` | Recomputes tab activity timestamps, duplicate count, streak, boss spawns, and toolbar badge. |

---

## 3. Security & Permissions Breakdown

Declared in `wxt.config.ts` and `entrypoints/content.tsx`:

| Permission / Host Scope | Why It Is Needed | Scope & Privacy Controls |
| --- | --- | --- |
| `tabs` | Count open tabs, inspect URLs/titles/last-accessed times for stale & duplicate detection, close purged/duplicate tabs, and reopen revived Cryo-Vault tabs. | Processed 100% locally in-browser; no tab URLs or titles ever leave the device. |
| `tabGroups` | Name and color-code Chrome tab groups created by **Tidy by Domain**. | Only operates on unpinned `http:`/`https:` tabs in the current window when explicitly triggered by the user. |
| `storage` | Persist `PetState` (`hp`, `xp`, `streakDays`, `tabLastActive`, `cryoVault`, UI preferences) in `chrome.storage.local`. | Bounded storage (`cryoVault` capped at `100` entries); strict schema sanitization on every read. |
| `alarms` | Schedule the 15-minute `pet-health-tick` alarm to update HP, XP, and streaks while the service worker sleeps. | Single named alarm (`pet-health-tick`), created idempotently via `ensureHealthAlarm()`. |
| Content script `<all_urls>` | Render the optional low-HP corner warning badge on active web pages when `HP < 40`. | Isolated inside a WXT Shadow DOM (`createShadowRootUi`) with `pointer-events: none` on the host container; skips non-HTML documents (`!document?.body`) and never reads or mutates host page DOM content. |

- **Zero External Network Requests:** No telemetry, analytics, remote fonts, or external API calls.
- **MV3 CSP Compliance:** All chiptune sound effects are synthesized in-memory using `AudioContext` oscillators (`utils/sfx.ts`), requiring no external media assets or relaxed CSP rules.

---

## 4. Failure-Handling & Resilience Notes

- **Ephemeral MV3 Service Worker Safety:** All Chrome event listeners are registered synchronously at top-level startup inside `defineBackground()`. No durable pet state is cached in service worker globals.
- **Serialized State Mutations (`enqueueMutation`):** Rapid burst events (e.g., closing a window with dozens of tabs) are chained through a per-wake promise queue so concurrent read-modify-write cycles against `chrome.storage.local` cannot clobber each other.
- **Schema Sanitization on Read:** `loadPetState()` validates every field against finite-number, type, and bounds checks (`clampHp`, `sanitizeTabLastActive`, `sanitizeCryoVault`), falling back cleanly to `createDefaultPetState()` if storage is empty, corrupted, or transiently unavailable.
- **Write-Before-Close Cryo-Vault Durability:** Both `purgeStaleTabs()` and `closeSingleStaleTab()` persist archived tab metadata to `chrome.storage.local` *before* calling `chrome.tabs.remove()`, ensuring links are recoverable even if the worker terminates mid-operation.
- **Resilient Batch Tab Removal (`removeTabsSafely`):** Attempts a single batch `chrome.tabs.remove(ids)` call; if any tab was already closed externally, it falls back to per-tab `Promise.allSettled` removal and awards HP/XP strictly for tabs confirmed closed.
- **Invalidated Extension Context Guards:** Both `entrypoints/content.tsx` and `entrypoints/popup/App.tsx` guard `chrome.*` API access and listener registration/cleanup with `try/catch` and optional chaining so extension reloads or updates never produce uncaught page errors or unhandled promise rejections.
- **Non-Blocking Audio Synthesis:** `utils/sfx.ts` lazily creates/resumes a shared `AudioContext`, disconnects oscillator/gain nodes in `onended`, and swallows autoplay or closed-context errors so audio failures never block UI actions.
