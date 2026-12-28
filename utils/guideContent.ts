import {
  CRYO_VAULT_MAX_ENTRIES,
  HP_FOR_DOMAIN_TIDY,
  HP_PER_PURGED_TAB,
  HP_PER_ZAPPED_DUPLICATE,
  LOW_TAB_STREAK_LIMIT,
  TICK_PERIOD_MINUTES,
  XP_FOR_DOMAIN_TIDY,
  XP_PER_PURGED_TAB,
  XP_PER_ZAPPED_DUPLICATE,
} from './petEngine';

export interface GuideItem {
  badge: string;
  tone: 'green' | 'amber' | 'orange' | 'red' | 'cyan' | 'purple';
  title: string;
  detail: string;
}

/**
 * Every-15-minute passive HP/XP tick rules driven by open tab count.
 */
export const TICK_RULES: GuideItem[] = [
  {
    badge: '0–10 TABS',
    tone: 'green',
    title: `+4 HP, +10 XP every ${TICK_PERIOD_MINUTES}m`,
    detail: 'Tabby stays happy, auto-heals back toward 100 HP, and earns passive XP.',
  },
  {
    badge: '11–25 TABS',
    tone: 'amber',
    title: `-2 HP every ${TICK_PERIOD_MINUTES}m`,
    detail: 'Getting warm (Sweating). Trim tabs or tidy up to stop slow HP drain.',
  },
  {
    badge: '26–40 TABS',
    tone: 'orange',
    title: `-6 HP every ${TICK_PERIOD_MINUTES}m`,
    detail: 'Feverish (Sick). HP drops steadily until you bring tabs down.',
  },
  {
    badge: '41+ TABS',
    tone: 'red',
    title: `-12 HP every ${TICK_PERIOD_MINUTES}m`,
    detail: 'Critical overload! HP drains fast down to 0.',
  },
];

/**
 * Instant heal & XP actions available in both the popup HUD and floating widget.
 */
export const HEAL_ACTIONS: GuideItem[] = [
  {
    badge: 'PURGE 48h+',
    tone: 'green',
    title: `+${HP_PER_PURGED_TAB} HP, +${XP_PER_PURGED_TAB} XP per tab`,
    detail: `Closes tabs untouched for 48h+ (skips active, pinned & audible tabs) and saves them to Cryo-Vault first.`,
  },
  {
    badge: '⚡ ZAP DUPES',
    tone: 'amber',
    title: `+${HP_PER_ZAPPED_DUPLICATE} HP, +${XP_PER_ZAPPED_DUPLICATE} XP per dupe`,
    detail: 'Closes duplicate URLs while keeping your most recently active or pinned copy.',
  },
  {
    badge: 'TIDY DOMAINS',
    tone: 'cyan',
    title: `+${HP_FOR_DOMAIN_TIDY} HP, +${XP_FOR_DOMAIN_TIDY} XP`,
    detail: 'Groups 2+ unpinned tabs from the same website into color-coded Chrome tab groups.',
  },
];

/**
 * Situation-by-situation playbook so users know what to do at 0 HP, low HP, or when evolving.
 */
export const SITUATION_PLAYBOOK: GuideItem[] = [
  {
    badge: '0 HP / SOS',
    tone: 'red',
    title: 'Use a 🧪 HP Potion or Tidy Tabs!',
    detail: `Tabby never dies permanently! Use a reserved 🧪 HP Potion (+35 HP) or 💖 Full Elixir for instant heal, or Zap/Purge/Tidy and keep ≤10 tabs (+4 HP & +5 🪙 / ${TICK_PERIOD_MINUTES}m).`,
  },
  {
    badge: '📜 QUESTS',
    tone: 'amber',
    title: '3 Rotating Daily Quests / Bounties',
    detail:
      'Open 🎁/🛒 to track 3 fresh daily missions (closing tabs, zapping dupes, tidying domains, Focus Sprints, or freezing sessions) for bonus Coins & XP!',
  },
  {
    badge: '🎯 TAB GOAL',
    tone: 'cyan',
    title: 'Customize Your Healthy Tab Limit (5–25)',
    detail:
      'Use the 🎯 Healthy Tab Goal slider to set your personal target. Staying at or under your goal auto-heals Tabby (+4 HP, +10 XP, +5 🪙) every 15m!',
  },
  {
    badge: '📊 STATS',
    tone: 'cyan',
    title: 'Tab Hygiene Analytics & RAM Saved',
    detail:
      'Click 📊 to track your estimated RAM saved, total tabs purged/zapped/frozen, longest streak, peak tab count, focus sprints & bosses slain!',
  },
  {
    badge: '🤖 AUTO RULES',
    tone: 'green',
    title: 'Opt-In Auto-Zap & Auto-Snooze (72h+)',
    detail:
      'Turn on ⚡ Auto-Zap to automatically close duplicate web tabs on load, and 💤 Auto-Snooze 72h+ to freeze idle tabs into Cryo-Vault automatically!',
  },
  {
    badge: '🧊 WORKSPACES',
    tone: 'cyan',
    title: 'Freeze & Restore Entire Tab Sessions!',
    detail:
      'Name and freeze all unpinned tabs in your current window into a Workspace (up to 20 saved) to earn HP, XP & Coins — then Restore the whole bundle in 1 click anytime!',
  },
  {
    badge: '🎭 REACTIONS',
    tone: 'green',
    title: 'Site-Aware Funny Reactions',
    detail:
      'Visit GitHub, LeetCode, YouTube, Reddit, Spotify, ChatGPT, and more — Tabby reacts to what you are browsing (and calls you out if you get distracted during Focus Mode!).',
  },
  {
    badge: '💤 SLEEP',
    tone: 'cyan',
    title: 'Night Mode (11 PM–7 AM) & Manual Sleep (🌙)',
    detail:
      'Tabby puts on a cozy nightcap with floating Zzz at night or when you click 🌙. While sleeping, HP drain from extra tabs is cut in half and popups stay quiet!',
  },
  {
    badge: '👾 BOSSES',
    tone: 'red',
    title: 'Defeat Tabzilla & RAM Monster for Big Chests!',
    detail:
      'A pixel boss spawns once daily or at 30+ tabs (or click Summon). Deal damage by closing tabs (-10), Zapping Dupes (-20), Purging 48h+ (-25), or Tidying Domains (-30) to win Coins, XP & HP Potions!',
  },
  {
    badge: '🍅 FOCUS',
    tone: 'purple',
    title: 'Pomodoro Focus Sprints (+25% Clean Bonus!)',
    detail:
      'Start a 5m–45m Focus Sprint! Stay disciplined (≤2 new tabs opened) to earn +25% bonus Coins, XP & HP when the timer finishes.',
  },
  {
    badge: '🪙 SHOP & 🎁',
    tone: 'amber',
    title: 'Earn Coins, Claim Daily Prizes & Buy Power-Ups',
    detail:
      'Claim escalating 7-day Daily Login Prizes (Day 7 jackpot!) and earn 🪙 from tab hygiene. Spend 🪙 in 🛒 Shop on reserve HP Potions (3 free to start!), Full Elixirs & XP Treats.',
  },
  {
    badge: 'AFRAID TO CLOSE?',
    tone: 'cyan',
    title: `Use ❄ Cryo-Vault (up to ${CRYO_VAULT_MAX_ENTRIES} tabs)`,
    detail: 'Every purged stale tab is frozen in Cryo-Vault. Click Revive to reopen any link, or Export .md to save a checklist.',
  },
  {
    badge: 'EVOLUTION',
    tone: 'purple',
    title: '6 Stages up to Astral Emperor!',
    detail:
      'Pixel Egg (0) → Sproutling (100) → Tab Dragon (500) → Cyber Phoenix (1200) → Cosmic Leviathan (2500) → Astral Emperor (10,000 XP).',
  },
  {
    badge: '🎨 LEVELS',
    tone: 'cyan',
    title: 'Level Up (Lv.1 → Lv.20+) & Design Your Own!',
    detail:
      'Rename your pet anytime! Reach Lv.5 to unlock the ✏️ Pixel Designer and draw your own custom Tamagotchi, plus unlock 10 species, 11 hats, 9 skins & 8 themes.',
  },
  {
    badge: '🔥 STREAK',
    tone: 'amber',
    title: `Keep ≤${LOW_TAB_STREAK_LIMIT} tabs daily`,
    detail: `Stay at ${LOW_TAB_STREAK_LIMIT} or fewer open tabs to grow your daily streak. Going over ${LOW_TAB_STREAK_LIMIT} resets it.`,
  },
];
