export type PetMood = 'happy' | 'sweating' | 'sick' | 'critical';

export type SleepMode = 'auto' | 'awake' | 'sleeping';

export type EvolutionStage =
  | 'Pixel Egg'
  | 'Sproutling'
  | 'Tab Dragon'
  | 'Cyber Phoenix'
  | 'Cosmic Leviathan'
  | 'Astral Emperor';

export type PetAvatarId =
  | 'classic'
  | 'neko'
  | 'capybara'
  | 'shiba'
  | 'axolotl'
  | 'bot'
  | 'ghost'
  | 'fox'
  | 'alien'
  | 'mecha'
  | 'custom';

export type PetAccessoryId =
  | 'none'
  | 'crown'
  | 'wizard'
  | 'sunglasses'
  | 'headphones'
  | 'beanie'
  | 'halo'
  | 'party'
  | 'bandana'
  | 'tophat'
  | 'visor'
  | 'aura';

export type PetPaletteId =
  | 'default'
  | 'sakura'
  | 'cyber'
  | 'golden'
  | 'midnight'
  | 'matcha'
  | 'crimson'
  | 'frost'
  | 'obsidian';

export type PetThemeId =
  | 'arcade'
  | 'starfield'
  | 'matrix'
  | 'sunset'
  | 'forest'
  | 'aurora'
  | 'volcano'
  | 'nebula';

export type PetAuraId = 'none' | 'sakura' | 'fireflies' | 'matrix' | 'rainbow';

export interface PetAuraDef {
  id: PetAuraId;
  emoji: string;
  label: string;
  cost: number;
  description: string;
}

export const PET_AURAS: PetAuraDef[] = [
  { id: 'none', emoji: '∅', label: 'No Aura', cost: 0, description: 'Clean classic look.' },
  {
    id: 'sakura',
    emoji: '🌸',
    label: 'Sakura Petals',
    cost: 120,
    description: 'Drifting pink pixel blossoms.',
  },
  {
    id: 'fireflies',
    emoji: '✨',
    label: 'Fireflies',
    cost: 150,
    description: 'Warm glowing golden fireflies.',
  },
  {
    id: 'matrix',
    emoji: '💚',
    label: 'Matrix Rain',
    cost: 180,
    description: 'Falling neon cyber droplets.',
  },
  {
    id: 'rainbow',
    emoji: '🌈',
    label: 'Rainbow Aura',
    cost: 250,
    description: 'Prismatic orbiting pixel stars.',
  },
];

export interface PetCustomization {
  avatar: PetAvatarId;
  accessory: PetAccessoryId;
  palette: PetPaletteId;
  theme: PetThemeId;
}

export interface SpeciesLoadout {
  accessory: PetAccessoryId;
  palette: PetPaletteId;
  theme: PetThemeId;
}

export interface LevelInfo {
  level: number;
  currentXp: number;
  levelMinXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export const LEVEL_XP_THRESHOLDS = [
  0, // Lv 1
  50, // Lv 2
  120, // Lv 3
  220, // Lv 4
  350, // Lv 5
  500, // Lv 6
  700, // Lv 7
  950, // Lv 8
  1250, // Lv 9
  1600, // Lv 10
  2000, // Lv 11
  2500, // Lv 12
  3100, // Lv 13
  3800, // Lv 14
  4600, // Lv 15
  5500, // Lv 16
  6500, // Lv 17
  7600, // Lv 18
  8800, // Lv 19
  10000, // Lv 20
] as const;

export const CUSTOM_DESIGNER_MIN_LEVEL = 5;
export const CUSTOM_GRID_SIZE = 12;

export const PET_AVATARS: { id: PetAvatarId; label: string; emoji: string; minLevel: number }[] = [
  { id: 'classic', label: 'Classic', emoji: '🐉', minLevel: 1 },
  { id: 'neko', label: 'Neko', emoji: '🐱', minLevel: 2 },
  { id: 'shiba', label: 'Shiba', emoji: '🐕', minLevel: 4 },
  { id: 'custom', label: 'Custom', emoji: '✏️', minLevel: CUSTOM_DESIGNER_MIN_LEVEL },
  { id: 'capybara', label: 'Capybara', emoji: '🍊', minLevel: 6 },
  { id: 'axolotl', label: 'Axolotl', emoji: '🦎', minLevel: 8 },
  { id: 'bot', label: 'Robo', emoji: '🤖', minLevel: 10 },
  { id: 'ghost', label: 'Ghost', emoji: '👻', minLevel: 12 },
  { id: 'fox', label: 'Kitsune', emoji: '🦊', minLevel: 14 },
  { id: 'alien', label: 'Cosmo', emoji: '👽', minLevel: 17 },
  { id: 'mecha', label: 'Mecha', emoji: '🦾', minLevel: 20 },
];

export const PET_ACCESSORIES: {
  id: PetAccessoryId;
  label: string;
  emoji: string;
  minLevel: number;
}[] = [
  { id: 'none', label: 'None', emoji: '∅', minLevel: 1 },
  { id: 'beanie', label: 'Beanie', emoji: '🧶', minLevel: 2 },
  { id: 'party', label: 'Party', emoji: '🎉', minLevel: 3 },
  { id: 'sunglasses', label: 'Shades', emoji: '🕶', minLevel: 5 },
  { id: 'headphones', label: 'Headset', emoji: '🎧', minLevel: 7 },
  { id: 'crown', label: 'Crown', emoji: '👑', minLevel: 9 },
  { id: 'wizard', label: 'Wizard', emoji: '🧙', minLevel: 11 },
  { id: 'halo', label: 'Halo', emoji: '😇', minLevel: 12 },
  { id: 'bandana', label: 'Ninja', emoji: '🥷', minLevel: 13 },
  { id: 'tophat', label: 'Top Hat', emoji: '🎩', minLevel: 15 },
  { id: 'visor', label: 'Visor', emoji: '🥽', minLevel: 18 },
  { id: 'aura', label: 'Galaxy', emoji: '✨', minLevel: 20 },
];

export const PET_PALETTES: {
  id: PetPaletteId;
  label: string;
  swatch: string;
  minLevel: number;
}[] = [
  { id: 'default', label: 'Original', swatch: '#14b8a6', minLevel: 1 },
  { id: 'matcha', label: 'Matcha', swatch: '#84cc16', minLevel: 2 },
  { id: 'sakura', label: 'Sakura', swatch: '#f472b6', minLevel: 4 },
  { id: 'cyber', label: 'Cyber', swatch: '#22d3ee', minLevel: 6 },
  { id: 'midnight', label: 'Midnight', swatch: '#a855f7', minLevel: 8 },
  { id: 'golden', label: 'Golden', swatch: '#facc15', minLevel: 10 },
  { id: 'crimson', label: 'Crimson', swatch: '#ef4444', minLevel: 13 },
  { id: 'frost', label: 'Frost', swatch: '#38bdf8', minLevel: 16 },
  { id: 'obsidian', label: 'Obsidian', swatch: '#475569', minLevel: 19 },
];

export const PET_THEMES: {
  id: PetThemeId;
  label: string;
  background: string;
  minLevel: number;
}[] = [
  {
    id: 'arcade',
    label: 'Arcade',
    background: 'radial-gradient(circle at 50% 62%, #13283d 0%, #09131c 75%)',
    minLevel: 1,
  },
  {
    id: 'forest',
    label: 'Cozy',
    background: 'radial-gradient(circle at 50% 45%, #14532d 0%, #071912 78%)',
    minLevel: 3,
  },
  {
    id: 'starfield',
    label: 'Starry',
    background: 'radial-gradient(circle at 30% 25%, #1e1b4b 0%, #090d1f 70%)',
    minLevel: 5,
  },
  {
    id: 'matrix',
    label: 'Cyber',
    background: 'radial-gradient(circle at 50% 40%, #064e3b 0%, #041518 75%)',
    minLevel: 7,
  },
  {
    id: 'sunset',
    label: 'Vapor',
    background: 'linear-gradient(180deg, #2e1065 0%, #701a75 55%, #1e1b4b 100%)',
    minLevel: 9,
  },
  {
    id: 'aurora',
    label: 'Aurora',
    background: 'linear-gradient(155deg, #0f766e 0%, #1e1b4b 55%, #4c1d95 100%)',
    minLevel: 14,
  },
  {
    id: 'volcano',
    label: 'Magma',
    background: 'radial-gradient(circle at 50% 75%, #991b1b 0%, #450a0a 48%, #090d16 90%)',
    minLevel: 16,
  },
  {
    id: 'nebula',
    label: 'Nebula',
    background: 'radial-gradient(circle at 30% 30%, #86198f 0%, #312e81 48%, #070b18 90%)',
    minLevel: 19,
  },
];

export const DEFAULT_CUSTOMIZATION: PetCustomization = {
  avatar: 'classic',
  accessory: 'none',
  palette: 'default',
  theme: 'arcade',
};

/**
 * Computes the pet's current RPG level and XP progress toward the next level.
 */
export function computeLevelInfo(xp: number): LevelInfo {
  const safeXp = Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;
  const maxTableIndex = LEVEL_XP_THRESHOLDS.length - 1;
  const maxTableXp = LEVEL_XP_THRESHOLDS[maxTableIndex]!;

  if (safeXp >= maxTableXp) {
    const extraLevels = Math.floor((safeXp - maxTableXp) / 1000);
    const level = LEVEL_XP_THRESHOLDS.length + extraLevels;
    const levelMinXp = maxTableXp + extraLevels * 1000;
    const nextLevelXp = levelMinXp + 1000;
    return {
      level,
      currentXp: safeXp,
      levelMinXp,
      nextLevelXp,
      progressPercent: Math.round(((safeXp - levelMinXp) / 1000) * 100),
    };
  }

  let idx = 0;
  while (idx < maxTableIndex && safeXp >= LEVEL_XP_THRESHOLDS[idx + 1]!) {
    idx += 1;
  }

  const levelMinXp = LEVEL_XP_THRESHOLDS[idx]!;
  const nextLevelXp = LEVEL_XP_THRESHOLDS[idx + 1]!;
  const span = Math.max(1, nextLevelXp - levelMinXp);
  return {
    level: idx + 1,
    currentXp: safeXp,
    levelMinXp,
    nextLevelXp,
    progressPercent: Math.round(((safeXp - levelMinXp) / span) * 100),
  };
}

export function isItemUnlocked(minLevel: number, xp: number): boolean {
  return computeLevelInfo(xp).level >= minLevel;
}

export interface CryoVaultEntry {
  id: string;
  title: string;
  url: string;
  favIconUrl?: string;
  closedAt: number;
  ageHours: number;
}

export interface PetState {
  name: string;
  hp: number;
  xp: number;
  streakDays: number;
  lastStreakDate: string | null;
  tabLastActive: Record<string, number>;
  cornerOverlayEnabled: boolean;
  soundEnabled: boolean;
  lastTick: number;
  lastKnownTabCount: number;
  duplicateCount: number;
  cryoVault: CryoVaultEntry[];
  customization: PetCustomization;
  speciesLoadouts: Partial<Record<PetAvatarId, SpeciesLoadout>>;
  customSprite: string[];
  coins: number;
  hpPotions: number;
  fullElixirs: number;
  dailyLoginStreak: number;
  lastDailyClaimDate: string | null;
  focusSession: FocusSession | null;
  focusCompletedCount: number;
  activeBoss: BossBattle | null;
  lastDailyBossDate: string | null;
  bossesDefeatedCount: number;
  sleepMode: SleepMode;
  workspaces: TabWorkspace[];
  autoZapDuplicates: boolean;
  autoSnooze72h: boolean;
  healthyTabLimit: number;
  stats: PetStats;
  dailyQuests: DailyQuestsState;
  claimedAchievements: string[];
  ownedAuras: PetAuraId[];
  activeAura: PetAuraId;
}

export interface StaleTabInfo {
  id: number;
  title: string;
  url: string;
  favIconUrl?: string;
  lastActive: number;
  ageMs: number;
}

export interface PurgeResult {
  closedCount: number;
  hpGained: number;
  xpGained: number;
  state: PetState;
}

export interface ZapResult {
  zappedCount: number;
  hpGained: number;
  xpGained: number;
  state: PetState;
}

export interface ReviveResult {
  revived: boolean;
  entry?: CryoVaultEntry;
  state: PetState;
}

export interface GroupByDomainResult {
  groupsCreated: number;
  tabsGrouped: number;
  domains: string[];
  hpGained: number;
  xpGained: number;
  state: PetState;
}

export interface EvolutionProgress {
  stage: EvolutionStage;
  nextStage: EvolutionStage | null;
  currentXp: number;
  stageMinXp: number;
  nextStageXp: number | null;
  progressPercent: number;
}

export const STORAGE_KEY = 'tabHoarderPetState';
export const ALARM_NAME = 'pet-health-tick';
export const FOCUS_ALARM_NAME = 'pet-focus-complete';
export const TICK_PERIOD_MINUTES = 15;
export const STALE_THRESHOLD_MS = 48 * 60 * 60 * 1000; // 48 hours
export const AUTO_SNOOZE_THRESHOLD_MS = 72 * 60 * 60 * 1000; // 72 hours
export const LOW_TAB_STREAK_LIMIT = 15;
export const DEFAULT_HEALTHY_TAB_LIMIT = 10;
export const MIN_HEALTHY_TAB_LIMIT = 5;
export const MAX_HEALTHY_TAB_LIMIT = 25;
export const HP_PER_PURGED_TAB = 5;
export const XP_PER_PURGED_TAB = 15;
export const COINS_PER_PURGED_TAB = 10;
export const HP_PER_ZAPPED_DUPLICATE = 3;
export const XP_PER_ZAPPED_DUPLICATE = 10;
export const COINS_PER_ZAPPED_DUPLICATE = 6;
export const HP_FOR_DOMAIN_TIDY = 5;
export const XP_FOR_DOMAIN_TIDY = 10;
export const COINS_FOR_DOMAIN_TIDY = 8;
export const COINS_PER_HEALTHY_TICK = 5;
export const STARTER_HP_POTIONS = 3;
export const HP_POTION_HEAL = 35;
export const CRYO_VAULT_MAX_ENTRIES = 100;
export const WORKSPACES_MAX_ENTRIES = 20;
export const OVERLAY_HP_THRESHOLD = 40;

export const ESTIMATED_MB_PER_TAB = 65;

export interface PetStats {
  totalTabsPurged: number;
  totalDuplicatesZapped: number;
  totalDomainsTidied: number;
  totalWorkspacesFrozen: number;
  totalTabsFrozen: number;
  longestStreakDays: number;
  peakTabCount: number;
}

export function createDefaultPetStats(): PetStats {
  return {
    totalTabsPurged: 0,
    totalDuplicatesZapped: 0,
    totalDomainsTidied: 0,
    totalWorkspacesFrozen: 0,
    totalTabsFrozen: 0,
    longestStreakDays: 0,
    peakTabCount: 0,
  };
}

/**
 * Estimates total browser RAM saved (in MB) from purged, zapped, and frozen tabs.
 */
export function estimateRamSavedMb(stats: PetStats): number {
  const clearedTabs =
    Math.max(0, stats.totalTabsPurged) +
    Math.max(0, stats.totalDuplicatesZapped) +
    Math.max(0, stats.totalTabsFrozen);
  return clearedTabs * ESTIMATED_MB_PER_TAB;
}

export function formatRamSaved(mb: number): string {
  const safeMb = Number.isFinite(mb) ? Math.max(0, Math.round(mb)) : 0;
  if (safeMb >= 1024) {
    return `${(safeMb / 1024).toFixed(2)} GB`;
  }
  return `${safeMb} MB`;
}

export interface TabWorkspaceEntry {
  title: string;
  url: string;
}

export interface TabWorkspace {
  id: string;
  name: string;
  createdAt: number;
  tabs: TabWorkspaceEntry[];
}

export interface FreezeWorkspaceResult {
  frozen: boolean;
  workspace?: TabWorkspace;
  closedCount: number;
  hpGained: number;
  xpGained: number;
  coinsGained: number;
  state: PetState;
}

export interface RestoreWorkspaceResult {
  restored: boolean;
  openedCount: number;
  workspace?: TabWorkspace;
  state: PetState;
}

export type DailyQuestKind =
  | 'close_tabs'
  | 'zap_dupes'
  | 'tidy_domain'
  | 'focus_sprint'
  | 'purge_or_freeze';

export interface DailyQuest {
  id: string;
  kind: DailyQuestKind;
  title: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardXp: number;
  claimed: boolean;
}

export interface DailyQuestsState {
  dateKey: string;
  quests: DailyQuest[];
}

export interface DailyQuestClaimResult {
  claimed: boolean;
  quest?: DailyQuest;
  state: PetState;
}

export interface DailyRewardTier {
  day: number;
  coins: number;
  xp: number;
  potions: number;
  elixirs: number;
  label: string;
}

export const DAILY_REWARD_TIERS: DailyRewardTier[] = [
  { day: 1, coins: 25, xp: 0, potions: 0, elixirs: 0, label: '+25 🪙' },
  { day: 2, coins: 40, xp: 0, potions: 0, elixirs: 0, label: '+40 🪙' },
  { day: 3, coins: 60, xp: 0, potions: 1, elixirs: 0, label: '+60 🪙 +1 🧪' },
  { day: 4, coins: 85, xp: 40, potions: 0, elixirs: 0, label: '+85 🪙 +40 XP' },
  { day: 5, coins: 110, xp: 0, potions: 1, elixirs: 0, label: '+110 🪙 +1 🧪' },
  { day: 6, coins: 150, xp: 80, potions: 0, elixirs: 0, label: '+150 🪙 +80 XP' },
  { day: 7, coins: 250, xp: 150, potions: 0, elixirs: 1, label: '+250 🪙 +1 💖 +150 XP' },
];

export type ShopItemId = 'hp_potion' | 'full_elixir' | 'xp_cookie' | 'mega_feast';

export interface ShopItem {
  id: ShopItemId;
  emoji: string;
  name: string;
  cost: number;
  description: string;
  type: 'reserve' | 'instant';
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'hp_potion',
    emoji: '🧪',
    name: 'HP Potion',
    cost: 40,
    description: `Keep in reserve. Use anytime for +${HP_POTION_HEAL} HP instantly.`,
    type: 'reserve',
  },
  {
    id: 'full_elixir',
    emoji: '💖',
    name: 'Full Elixir',
    cost: 95,
    description: 'Keep in reserve. Restores HP to 100/100 instantly.',
    type: 'reserve',
  },
  {
    id: 'xp_cookie',
    emoji: '🍪',
    name: 'XP Cookie',
    cost: 60,
    description: 'Feed immediately for +75 XP toward your next level.',
    type: 'instant',
  },
  {
    id: 'mega_feast',
    emoji: '🎂',
    name: 'Mega Feast',
    cost: 140,
    description: 'Feed immediately for +200 XP & +25 HP!',
    type: 'instant',
  },
];

export interface DailyClaimResult {
  claimed: boolean;
  tier?: DailyRewardTier;
  state: PetState;
}

export interface ShopPurchaseResult {
  purchased: boolean;
  reason?: string;
  item?: ShopItem;
  state: PetState;
}

export const BOSS_TAB_OVERLOAD_THRESHOLD = 30;
export const BOSS_DMG_CLOSE_TAB = 10;
export const BOSS_DMG_ZAP_DUPE = 20;
export const BOSS_DMG_PURGE_STALE = 25;
export const BOSS_DMG_TIDY_DOMAIN = 30;

export type BossId = 'tabzilla' | 'ram_monster' | 'hoard_hydra';

export interface BossDefinition {
  id: BossId;
  name: string;
  maxHp: number;
  rewardCoins: number;
  rewardXp: number;
  rewardPotions: number;
}

export const BOSS_ROSTER: BossDefinition[] = [
  {
    id: 'tabzilla',
    name: 'Tabzilla',
    maxHp: 100,
    rewardCoins: 120,
    rewardXp: 150,
    rewardPotions: 1,
  },
  {
    id: 'ram_monster',
    name: 'RAM Monster',
    maxHp: 120,
    rewardCoins: 150,
    rewardXp: 180,
    rewardPotions: 1,
  },
  {
    id: 'hoard_hydra',
    name: 'Hoard Hydra',
    maxHp: 150,
    rewardCoins: 200,
    rewardXp: 240,
    rewardPotions: 2,
  },
];

export interface BossBattle {
  id: BossId;
  name: string;
  hp: number;
  maxHp: number;
  rewardCoins: number;
  rewardXp: number;
  rewardPotions: number;
  spawnedAt: number;
  reason: 'daily' | 'tab_overload' | 'manual';
}

export interface FocusPreset {
  minutes: number;
  label: string;
  coins: number;
  xp: number;
  hp: number;
}

export const FOCUS_PRESETS: FocusPreset[] = [
  { minutes: 5, label: '5m', coins: 20, xp: 30, hp: 10 },
  { minutes: 15, label: '15m', coins: 45, xp: 65, hp: 15 },
  { minutes: 25, label: '25m', coins: 80, xp: 120, hp: 25 },
  { minutes: 45, label: '45m', coins: 150, xp: 220, hp: 35 },
];

export interface FocusSession {
  durationMinutes: number;
  startedAt: number;
  endsAt: number;
  startTabCount: number;
  tabsOpenedDuring: number;
}

export interface FocusCompleteResult {
  completed: boolean;
  cleanBonus: boolean;
  coinsGained: number;
  xpGained: number;
  hpGained: number;
  state: PetState;
}

export interface PowerUpUseResult {
  used: boolean;
  hpGained: number;
  reason?: string;
  state: PetState;
}

export const MOOD_COLORS: Record<PetMood, string> = {
  happy: '#22c55e',
  sweating: '#f59e0b',
  sick: '#f97316',
  critical: '#ef4444',
};

export const MOOD_LABELS: Record<PetMood, string> = {
  happy: 'HAPPY',
  sweating: 'SWEATING',
  sick: 'SICK',
  critical: 'CRITICAL',
};

export function createDefaultCustomSprite(): string[] {
  // Cute 12x12 starter pixel blob so Custom avatar looks great right away
  const rows = [
    '....cccc....',
    '..cccccccc..',
    '.cccccccccc.',
    '.ccwccccwcc.',
    '.cckcccckcc.',
    '.cccccccccc.',
    '.ccpccccpcc.',
    '.cccckkcccc.',
    '..cccccccc..',
    '..cc....cc..',
    '..cc....cc..',
    '............',
  ];
  const colorMap: Record<string, string> = {
    '.': '',
    c: '#38bdf8',
    w: '#ffffff',
    k: '#0f172a',
    p: '#fb7185',
  };
  const cells: string[] = [];
  for (const row of rows) {
    for (const ch of row) {
      cells.push(colorMap[ch] ?? '');
    }
  }
  return cells;
}

export function createDailyQuestsForDate(dateKey: string): DailyQuestsState {
  // Deterministic day seed so today's 3 quests stay stable across reloads
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) | 0;
  }
  const parityA = Math.abs(hash) % 2;
  const parityB = Math.abs(hash >> 1) % 2;

  const quest1: DailyQuest = {
    id: `${dateKey}-q1`,
    kind: 'close_tabs',
    title: 'Close 5 tabs today',
    target: 5,
    progress: 0,
    rewardCoins: 35,
    rewardXp: 40,
    claimed: false,
  };

  const quest2: DailyQuest =
    parityA === 0
      ? {
          id: `${dateKey}-q2`,
          kind: 'zap_dupes',
          title: 'Zap 2 duplicate tabs',
          target: 2,
          progress: 0,
          rewardCoins: 45,
          rewardXp: 55,
          claimed: false,
        }
      : {
          id: `${dateKey}-q2`,
          kind: 'tidy_domain',
          title: 'Tidy 1 domain group',
          target: 1,
          progress: 0,
          rewardCoins: 40,
          rewardXp: 50,
          claimed: false,
        };

  const quest3: DailyQuest =
    parityB === 0
      ? {
          id: `${dateKey}-q3`,
          kind: 'focus_sprint',
          title: 'Complete 1 Focus Sprint',
          target: 1,
          progress: 0,
          rewardCoins: 60,
          rewardXp: 80,
          claimed: false,
        }
      : {
          id: `${dateKey}-q3`,
          kind: 'purge_or_freeze',
          title: 'Purge 2 stale tabs or Freeze a session',
          target: 2,
          progress: 0,
          rewardCoins: 55,
          rewardXp: 70,
          claimed: false,
        };

  return {
    dateKey,
    quests: [quest1, quest2, quest3],
  };
}

export function getActiveDailyQuests(state: PetState, now = Date.now()): DailyQuestsState {
  const today = formatLocalDateKey(now);
  if (state.dailyQuests && state.dailyQuests.dateKey === today && state.dailyQuests.quests.length > 0) {
    return state.dailyQuests;
  }
  return createDailyQuestsForDate(today);
}

function advanceDailyQuests(
  state: PetState,
  increments: Partial<Record<DailyQuestKind, number>>,
  now: number,
): DailyQuestsState {
  const current = getActiveDailyQuests(state, now);
  const nextQuests = current.quests.map((q) => {
    const delta = increments[q.kind] ?? 0;
    if (delta <= 0) return q;
    return {
      ...q,
      progress: Math.min(q.target, q.progress + Math.floor(delta)),
    };
  });
  return {
    dateKey: current.dateKey,
    quests: nextQuests,
  };
}

export function createDefaultPetState(now = Date.now()): PetState {
  return {
    name: 'Tabby',
    hp: 100,
    xp: 0,
    streakDays: 0,
    lastStreakDate: null,
    tabLastActive: {},
    cornerOverlayEnabled: true,
    soundEnabled: true,
    lastTick: now,
    lastKnownTabCount: 0,
    duplicateCount: 0,
    cryoVault: [],
    customization: { ...DEFAULT_CUSTOMIZATION },
    speciesLoadouts: {},
    customSprite: createDefaultCustomSprite(),
    coins: 30,
    hpPotions: STARTER_HP_POTIONS,
    fullElixirs: 0,
    dailyLoginStreak: 0,
    lastDailyClaimDate: null,
    focusSession: null,
    focusCompletedCount: 0,
    activeBoss: null,
    lastDailyBossDate: null,
    bossesDefeatedCount: 0,
    sleepMode: 'auto',
    workspaces: [],
    autoZapDuplicates: false,
    autoSnooze72h: false,
    healthyTabLimit: DEFAULT_HEALTHY_TAB_LIMIT,
    stats: createDefaultPetStats(),
    dailyQuests: createDailyQuestsForDate(formatLocalDateKey(now)),
    claimedAchievements: [],
    ownedAuras: ['none'],
    activeAura: 'none',
  };
}

/**
 * Returns true when Tabby is sleeping (either manually tucked in, or automatically
 * during late-night hours 23:00–06:59 local time when `sleepMode === 'auto'`).
 */
export function isPetSleeping(state: Pick<PetState, 'sleepMode'>, now = Date.now()): boolean {
  if (state.sleepMode === 'sleeping') return true;
  if (state.sleepMode === 'awake') return false;
  const hour = new Date(now).getHours();
  return hour >= 23 || hour < 7;
}

/**
 * Clamps and rounds HP into the inclusive `[0, 100]` range, defaulting non-finite values to `0`.
 */
export function clampHp(hp: number): number {
  if (!Number.isFinite(hp)) return 0;
  return Math.max(0, Math.min(100, Math.round(hp)));
}

/**
 * Derives Tabby's current mood from HP, open tab count, and the user's healthy tab goal.
 */
export function computeMood(
  hp: number,
  openTabCount: number,
  healthyLimit = DEFAULT_HEALTHY_TAB_LIMIT,
): PetMood {
  const safeHp = Number.isFinite(hp) ? hp : 0;
  const safeCount = Number.isFinite(openTabCount) ? openTabCount : 0;
  const limit = Number.isFinite(healthyLimit)
    ? Math.max(MIN_HEALTHY_TAB_LIMIT, Math.min(MAX_HEALTHY_TAB_LIMIT, Math.round(healthyLimit)))
    : DEFAULT_HEALTHY_TAB_LIMIT;

  if (safeHp <= 20 || safeCount > limit + 30) {
    return 'critical';
  }
  if (safeHp <= 45 || safeCount > limit + 15) {
    return 'sick';
  }
  if (safeHp <= 75 || safeCount > limit) {
    return 'sweating';
  }
  return 'happy';
}

export function computeEvolutionStage(xp: number): EvolutionStage {
  const safeXp = Number.isFinite(xp) ? xp : 0;
  if (safeXp >= 10000) return 'Astral Emperor';
  if (safeXp >= 2500) return 'Cosmic Leviathan';
  if (safeXp >= 1200) return 'Cyber Phoenix';
  if (safeXp >= 500) return 'Tab Dragon';
  if (safeXp >= 100) return 'Sproutling';
  return 'Pixel Egg';
}

export function computeEvolutionProgress(xp: number): EvolutionProgress {
  const safeXp = Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;
  if (safeXp >= 10000) {
    return {
      stage: 'Astral Emperor',
      nextStage: null,
      currentXp: safeXp,
      stageMinXp: 10000,
      nextStageXp: null,
      progressPercent: 100,
    };
  }
  if (safeXp >= 2500) {
    return {
      stage: 'Cosmic Leviathan',
      nextStage: 'Astral Emperor',
      currentXp: safeXp,
      stageMinXp: 2500,
      nextStageXp: 10000,
      progressPercent: Math.round(((safeXp - 2500) / 7500) * 100),
    };
  }
  if (safeXp >= 1200) {
    return {
      stage: 'Cyber Phoenix',
      nextStage: 'Cosmic Leviathan',
      currentXp: safeXp,
      stageMinXp: 1200,
      nextStageXp: 2500,
      progressPercent: Math.round(((safeXp - 1200) / 1300) * 100),
    };
  }
  if (safeXp >= 500) {
    return {
      stage: 'Tab Dragon',
      nextStage: 'Cyber Phoenix',
      currentXp: safeXp,
      stageMinXp: 500,
      nextStageXp: 1200,
      progressPercent: Math.round(((safeXp - 500) / 700) * 100),
    };
  }
  if (safeXp >= 100) {
    return {
      stage: 'Sproutling',
      nextStage: 'Tab Dragon',
      currentXp: safeXp,
      stageMinXp: 100,
      nextStageXp: 500,
      progressPercent: Math.round(((safeXp - 100) / 400) * 100),
    };
  }
  return {
    stage: 'Pixel Egg',
    nextStage: 'Sproutling',
    currentXp: safeXp,
    stageMinXp: 0,
    nextStageXp: 100,
    progressPercent: Math.round((safeXp / 100) * 100),
  };
}

export function formatLocalDateKey(timestamp: number): string {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayKey(timestamp: number): string {
  const date = new Date(timestamp);
  date.setDate(date.getDate() - 1);
  return formatLocalDateKey(date.getTime());
}

export function updateStreakForTabCount(
  state: PetState,
  openTabCount: number,
  now = Date.now(),
): Pick<PetState, 'streakDays' | 'lastStreakDate'> {
  const streakLimit = Math.max(
    LOW_TAB_STREAK_LIMIT,
    (Number.isFinite(state.healthyTabLimit) ? state.healthyTabLimit : DEFAULT_HEALTHY_TAB_LIMIT) + 5,
  );
  if (openTabCount > streakLimit) {
    return {
      streakDays: 0,
      lastStreakDate: null,
    };
  }

  const today = formatLocalDateKey(now);
  if (state.lastStreakDate === today) {
    return {
      streakDays: Math.max(1, state.streakDays),
      lastStreakDate: today,
    };
  }

  const yesterday = getYesterdayKey(now);
  if (state.lastStreakDate === yesterday) {
    return {
      streakDays: state.streakDays + 1,
      lastStreakDate: today,
    };
  }

  return {
    streakDays: 1,
    lastStreakDate: today,
  };
}

export function getTickDeltas(
  openTabCount: number,
  healthyLimit = DEFAULT_HEALTHY_TAB_LIMIT,
): { hpDelta: number; xpDelta: number } {
  const limit = Number.isFinite(healthyLimit)
    ? Math.max(MIN_HEALTHY_TAB_LIMIT, Math.min(MAX_HEALTHY_TAB_LIMIT, Math.round(healthyLimit)))
    : DEFAULT_HEALTHY_TAB_LIMIT;
  if (openTabCount <= limit) {
    return { hpDelta: 4, xpDelta: 10 };
  }
  if (openTabCount <= limit + 15) {
    return { hpDelta: -2, xpDelta: 0 };
  }
  if (openTabCount <= limit + 30) {
    return { hpDelta: -6, xpDelta: 0 };
  }
  return { hpDelta: -12, xpDelta: 0 };
}

export function formatTabAge(ageMs: number): string {
  const safeAgeMs = Number.isFinite(ageMs) ? ageMs : 0;
  const totalMinutes = Math.max(0, Math.floor(safeAgeMs / (60 * 1000)));
  const totalHours = Math.floor(totalMinutes / 60);
  if (totalHours < 1) {
    return `${totalMinutes}m`;
  }
  if (totalHours < 48) {
    return `${totalHours}h`;
  }
  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

export function normalizeUrlForDuplicates(rawUrl?: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.protocol}//${parsed.host}${cleanPath}${parsed.search}`;
  } catch {
    const withoutHash = trimmed.split('#')[0] ?? '';
    return withoutHash.replace(/\/+$/, '') || null;
  }
}

export function findDuplicateTabIds(
  tabs: chrome.tabs.Tab[],
  tabLastActive: Record<string, number>,
  now = Date.now(),
): number[] {
  const groups = new Map<string, chrome.tabs.Tab[]>();

  for (const tab of tabs) {
    if (tab.id === undefined) continue;
    const normalized = normalizeUrlForDuplicates(tab.url);
    if (!normalized) continue;

    const bucket = groups.get(normalized);
    if (bucket) {
      bucket.push(tab);
    } else {
      groups.set(normalized, [tab]);
    }
  }

  const duplicateIds: number[] = [];

  for (const group of groups.values()) {
    if (group.length <= 1) continue;

    // Keep the most important / most recently active copy
    const sorted = [...group].sort((a, b) => {
      if (a.active !== b.active) return a.active ? -1 : 1;
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      if (Boolean(a.audible) !== Boolean(b.audible)) return a.audible ? -1 : 1;
      const aTime = resolveTabLastActive(a, tabLastActive, now);
      const bTime = resolveTabLastActive(b, tabLastActive, now);
      if (aTime !== bTime) return bTime - aTime;
      return (b.id ?? 0) - (a.id ?? 0);
    });

    for (let i = 1; i < sorted.length; i++) {
      const id = sorted[i]?.id;
      if (id !== undefined) {
        duplicateIds.push(id);
      }
    }
  }

  return duplicateIds;
}

export function countDuplicateTabs(
  tabs: chrome.tabs.Tab[],
  tabLastActive: Record<string, number>,
  now = Date.now(),
): number {
  return findDuplicateTabIds(tabs, tabLastActive, now).length;
}

export function isEligibleStaleTab(
  tab: chrome.tabs.Tab,
  tabLastActive: Record<string, number>,
  now = Date.now(),
): boolean {
  if (tab.id === undefined) return false;
  if (tab.active || tab.pinned || tab.audible) return false;
  const lastActive = resolveTabLastActive(tab, tabLastActive, now);
  return now - lastActive >= STALE_THRESHOLD_MS;
}

export function resolveTabLastActive(
  tab: chrome.tabs.Tab,
  tabLastActive: Record<string, number>,
  now = Date.now(),
): number {
  if (tab.id !== undefined) {
    const recorded = tabLastActive[String(tab.id)];
    if (typeof recorded === 'number' && Number.isFinite(recorded)) {
      return recorded;
    }
  }
  if (typeof tab.lastAccessed === 'number' && Number.isFinite(tab.lastAccessed)) {
    return tab.lastAccessed;
  }
  return now;
}

export function getStaleTabs(
  tabs: chrome.tabs.Tab[],
  tabLastActive: Record<string, number>,
  now = Date.now(),
): StaleTabInfo[] {
  const stale: StaleTabInfo[] = [];

  for (const tab of tabs) {
    if (!isEligibleStaleTab(tab, tabLastActive, now) || tab.id === undefined) {
      continue;
    }
    const lastActive = resolveTabLastActive(tab, tabLastActive, now);
    stale.push({
      id: tab.id,
      title: tab.title?.trim() || tab.url || `Tab #${tab.id}`,
      url: tab.url || '',
      favIconUrl: tab.favIconUrl,
      lastActive,
      ageMs: Math.max(0, now - lastActive),
    });
  }

  stale.sort((a, b) => b.ageMs - a.ageMs);
  return stale;
}

export function getOldestUntouchedTab(
  tabs: chrome.tabs.Tab[],
  tabLastActive: Record<string, number>,
  now = Date.now(),
): StaleTabInfo | null {
  let oldest: StaleTabInfo | null = null;

  for (const tab of tabs) {
    if (tab.id === undefined || tab.active) continue;
    const lastActive = resolveTabLastActive(tab, tabLastActive, now);
    const ageMs = Math.max(0, now - lastActive);
    if (!oldest || ageMs > oldest.ageMs) {
      oldest = {
        id: tab.id,
        title: tab.title?.trim() || tab.url || `Tab #${tab.id}`,
        url: tab.url || '',
        favIconUrl: tab.favIconUrl,
        lastActive,
        ageMs,
      };
    }
  }

  return oldest;
}

function createVaultEntry(tab: StaleTabInfo, closedAt: number, index: number): CryoVaultEntry {
  return {
    id: `${closedAt}-${tab.id}-${index}`,
    title: tab.title,
    url: tab.url,
    favIconUrl: tab.favIconUrl,
    closedAt,
    ageHours: Math.max(0, Math.round(tab.ageMs / (60 * 60 * 1000))),
  };
}

function mergeCryoVault(
  existing: CryoVaultEntry[],
  additions: CryoVaultEntry[],
): CryoVaultEntry[] {
  const validAdditions = additions.filter((entry) => Boolean(entry.url));
  return [...validAdditions, ...existing].slice(0, CRYO_VAULT_MAX_ENTRIES);
}

function sanitizeCryoVault(raw: unknown): CryoVaultEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: CryoVaultEntry[] = [];
  for (let i = 0; i < raw.length && entries.length < CRYO_VAULT_MAX_ENTRIES; i++) {
    const item = raw[i] as Partial<CryoVaultEntry> | null;
    if (!item || typeof item !== 'object' || typeof item.url !== 'string' || !item.url) {
      continue;
    }
    const closedAt =
      typeof item.closedAt === 'number' && Number.isFinite(item.closedAt)
        ? item.closedAt
        : Date.now();
    entries.push({
      id: typeof item.id === 'string' && item.id ? item.id : `${closedAt}-${i}`,
      title: typeof item.title === 'string' && item.title.trim() ? item.title : item.url,
      url: item.url,
      favIconUrl: typeof item.favIconUrl === 'string' ? item.favIconUrl : undefined,
      closedAt,
      ageHours:
        typeof item.ageHours === 'number' && Number.isFinite(item.ageHours)
          ? Math.max(0, Math.round(item.ageHours))
          : 0,
    });
  }
  return entries;
}

const VALID_AVATARS = new Set<string>(PET_AVATARS.map((a) => a.id));
const VALID_ACCESSORIES = new Set<string>(PET_ACCESSORIES.map((a) => a.id));
const VALID_PALETTES = new Set<string>(PET_PALETTES.map((p) => p.id));
const VALID_THEMES = new Set<string>(PET_THEMES.map((t) => t.id));

function sanitizeCustomization(raw: unknown): PetCustomization {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_CUSTOMIZATION };
  }
  const obj = raw as Partial<PetCustomization>;
  return {
    avatar:
      typeof obj.avatar === 'string' && VALID_AVATARS.has(obj.avatar)
        ? (obj.avatar as PetAvatarId)
        : DEFAULT_CUSTOMIZATION.avatar,
    accessory:
      typeof obj.accessory === 'string' && VALID_ACCESSORIES.has(obj.accessory)
        ? (obj.accessory as PetAccessoryId)
        : DEFAULT_CUSTOMIZATION.accessory,
    palette:
      typeof obj.palette === 'string' && VALID_PALETTES.has(obj.palette)
        ? (obj.palette as PetPaletteId)
        : DEFAULT_CUSTOMIZATION.palette,
    theme:
      typeof obj.theme === 'string' && VALID_THEMES.has(obj.theme)
        ? (obj.theme as PetThemeId)
        : DEFAULT_CUSTOMIZATION.theme,
  };
}

const VALID_AURAS = new Set<string>(PET_AURAS.map((a) => a.id));

function sanitizeOwnedAuras(raw: unknown): PetAuraId[] {
  const owned = new Set<PetAuraId>(['none']);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && VALID_AURAS.has(item)) {
        owned.add(item as PetAuraId);
      }
    }
  }
  return Array.from(owned);
}

function sanitizeSpeciesLoadouts(
  raw: unknown,
): Partial<Record<PetAvatarId, SpeciesLoadout>> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean: Partial<Record<PetAvatarId, SpeciesLoadout>> = {};
  for (const [speciesId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_AVATARS.has(speciesId) || !value || typeof value !== 'object') continue;
    const item = value as Partial<SpeciesLoadout>;
    clean[speciesId as PetAvatarId] = {
      accessory:
        typeof item.accessory === 'string' && VALID_ACCESSORIES.has(item.accessory)
          ? (item.accessory as PetAccessoryId)
          : DEFAULT_CUSTOMIZATION.accessory,
      palette:
        typeof item.palette === 'string' && VALID_PALETTES.has(item.palette)
          ? (item.palette as PetPaletteId)
          : DEFAULT_CUSTOMIZATION.palette,
      theme:
        typeof item.theme === 'string' && VALID_THEMES.has(item.theme)
          ? (item.theme as PetThemeId)
          : DEFAULT_CUSTOMIZATION.theme,
    };
  }
  return clean;
}

function sanitizeCustomSprite(raw: unknown): string[] {
  const expectedLen = CUSTOM_GRID_SIZE * CUSTOM_GRID_SIZE;
  if (!Array.isArray(raw) || raw.length !== expectedLen) {
    return createDefaultCustomSprite();
  }
  const hexPattern = /^#[0-9a-fA-F]{3,8}$/;
  return raw.map((cell) => (typeof cell === 'string' && hexPattern.test(cell) ? cell : ''));
}

const VALID_BOSS_IDS = new Set<string>(BOSS_ROSTER.map((b) => b.id));

function sanitizeBossBattle(raw: unknown): BossBattle | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<BossBattle>;
  if (
    typeof obj.id !== 'string' ||
    !VALID_BOSS_IDS.has(obj.id) ||
    typeof obj.maxHp !== 'number' ||
    !Number.isFinite(obj.maxHp) ||
    obj.maxHp <= 0
  ) {
    return null;
  }
  const maxHp = Math.round(obj.maxHp);
  const hp =
    typeof obj.hp === 'number' && Number.isFinite(obj.hp)
      ? Math.max(1, Math.min(maxHp, Math.round(obj.hp)))
      : maxHp;
  const fallbackDef = BOSS_ROSTER.find((b) => b.id === obj.id) ?? BOSS_ROSTER[0]!;
  return {
    id: obj.id as BossId,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name : fallbackDef.name,
    hp,
    maxHp,
    rewardCoins:
      typeof obj.rewardCoins === 'number' && Number.isFinite(obj.rewardCoins)
        ? Math.max(0, Math.round(obj.rewardCoins))
        : fallbackDef.rewardCoins,
    rewardXp:
      typeof obj.rewardXp === 'number' && Number.isFinite(obj.rewardXp)
        ? Math.max(0, Math.round(obj.rewardXp))
        : fallbackDef.rewardXp,
    rewardPotions:
      typeof obj.rewardPotions === 'number' && Number.isFinite(obj.rewardPotions)
        ? Math.max(0, Math.round(obj.rewardPotions))
        : fallbackDef.rewardPotions,
    spawnedAt:
      typeof obj.spawnedAt === 'number' && Number.isFinite(obj.spawnedAt)
        ? obj.spawnedAt
        : Date.now(),
    reason:
      obj.reason === 'daily' || obj.reason === 'tab_overload' || obj.reason === 'manual'
        ? obj.reason
        : 'daily',
  };
}

function createBossEncounter(
  reason: BossBattle['reason'],
  bossesDefeatedCount: number,
  now: number,
): BossBattle {
  const def =
    reason === 'tab_overload'
      ? (BOSS_ROSTER.find((b) => b.id === 'ram_monster') ?? BOSS_ROSTER[1]!)
      : (BOSS_ROSTER[bossesDefeatedCount % BOSS_ROSTER.length] ?? BOSS_ROSTER[0]!);
  return {
    id: def.id,
    name: def.name,
    hp: def.maxHp,
    maxHp: def.maxHp,
    rewardCoins: def.rewardCoins,
    rewardXp: def.rewardXp,
    rewardPotions: def.rewardPotions,
    spawnedAt: now,
    reason,
  };
}

function applyBossDamageToState(state: PetState, damage: number, now: number): PetState {
  if (!state.activeBoss || damage <= 0) return state;
  const nextHp = state.activeBoss.hp - Math.round(damage);
  if (nextHp > 0) {
    return {
      ...state,
      activeBoss: {
        ...state.activeBoss,
        hp: nextHp,
      },
    };
  }

  // Boss defeated! Award Boss Chest (coins, XP, HP potions)
  const defeated = state.activeBoss;
  return {
    ...state,
    coins: state.coins + defeated.rewardCoins,
    xp: state.xp + defeated.rewardXp,
    hpPotions: state.hpPotions + defeated.rewardPotions,
    activeBoss: null,
    lastDailyBossDate: formatLocalDateKey(now),
    bossesDefeatedCount: state.bossesDefeatedCount + 1,
  };
}

function maybeSpawnBoss(state: PetState, openTabCount: number, now: number): PetState {
  if (state.activeBoss) return state;
  const today = formatLocalDateKey(now);
  if (openTabCount >= BOSS_TAB_OVERLOAD_THRESHOLD) {
    return {
      ...state,
      activeBoss: createBossEncounter('tab_overload', state.bossesDefeatedCount, now),
    };
  }
  if (state.lastDailyBossDate !== today) {
    return {
      ...state,
      activeBoss: createBossEncounter('daily', state.bossesDefeatedCount, now),
      lastDailyBossDate: today,
    };
  }
  return state;
}

const VALID_QUEST_KINDS = new Set<string>([
  'close_tabs',
  'zap_dupes',
  'tidy_domain',
  'focus_sprint',
  'purge_or_freeze',
]);

function sanitizeDailyQuests(raw: unknown, now = Date.now()): DailyQuestsState {
  const today = formatLocalDateKey(now);
  if (!raw || typeof raw !== 'object') {
    return createDailyQuestsForDate(today);
  }
  const obj = raw as Partial<DailyQuestsState>;
  if (obj.dateKey !== today || !Array.isArray(obj.quests) || obj.quests.length === 0) {
    return createDailyQuestsForDate(today);
  }
  const clean: DailyQuest[] = [];
  for (const item of obj.quests) {
    if (!item || typeof item !== 'object') continue;
    const q = item as Partial<DailyQuest>;
    if (
      typeof q.id !== 'string' ||
      typeof q.kind !== 'string' ||
      !VALID_QUEST_KINDS.has(q.kind) ||
      typeof q.title !== 'string' ||
      typeof q.target !== 'number' ||
      !Number.isFinite(q.target) ||
      q.target <= 0
    ) {
      continue;
    }
    const target = Math.max(1, Math.floor(q.target));
    clean.push({
      id: q.id,
      kind: q.kind as DailyQuestKind,
      title: q.title,
      target,
      progress:
        typeof q.progress === 'number' && Number.isFinite(q.progress)
          ? Math.max(0, Math.min(target, Math.floor(q.progress)))
          : 0,
      rewardCoins:
        typeof q.rewardCoins === 'number' && Number.isFinite(q.rewardCoins)
          ? Math.max(0, Math.floor(q.rewardCoins))
          : 30,
      rewardXp:
        typeof q.rewardXp === 'number' && Number.isFinite(q.rewardXp)
          ? Math.max(0, Math.floor(q.rewardXp))
          : 40,
      claimed: Boolean(q.claimed),
    });
  }
  return clean.length > 0 ? { dateKey: today, quests: clean } : createDailyQuestsForDate(today);
}

function sanitizePetStats(raw: unknown): PetStats {
  const defaults = createDefaultPetStats();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Partial<PetStats>;
  const safeInt = (val: unknown, fallback = 0): number =>
    typeof val === 'number' && Number.isFinite(val) ? Math.max(0, Math.floor(val)) : fallback;
  return {
    totalTabsPurged: safeInt(obj.totalTabsPurged),
    totalDuplicatesZapped: safeInt(obj.totalDuplicatesZapped),
    totalDomainsTidied: safeInt(obj.totalDomainsTidied),
    totalWorkspacesFrozen: safeInt(obj.totalWorkspacesFrozen),
    totalTabsFrozen: safeInt(obj.totalTabsFrozen),
    longestStreakDays: safeInt(obj.longestStreakDays),
    peakTabCount: safeInt(obj.peakTabCount),
  };
}

function sanitizeWorkspaces(raw: unknown): TabWorkspace[] {
  if (!Array.isArray(raw)) return [];
  const clean: TabWorkspace[] = [];
  for (let i = 0; i < raw.length && clean.length < WORKSPACES_MAX_ENTRIES; i++) {
    const item = raw[i] as Partial<TabWorkspace> | null;
    if (!item || typeof item !== 'object' || !Array.isArray(item.tabs)) continue;
    const tabs: TabWorkspaceEntry[] = [];
    for (let j = 0; j < item.tabs.length && tabs.length < 100; j++) {
      const t = item.tabs[j] as Partial<TabWorkspaceEntry> | null;
      if (!t || typeof t !== 'object' || typeof t.url !== 'string' || !t.url) continue;
      tabs.push({
        title: typeof t.title === 'string' && t.title.trim() ? t.title : t.url,
        url: t.url,
      });
    }
    if (tabs.length === 0) continue;
    const createdAt =
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
        ? item.createdAt
        : Date.now();
    clean.push({
      id: typeof item.id === 'string' && item.id ? item.id : `ws-${createdAt}-${i}`,
      name:
        typeof item.name === 'string' && item.name.trim()
          ? item.name.trim().slice(0, 32)
          : `Session ${formatLocalDateKey(createdAt)}`,
      createdAt,
      tabs,
    });
  }
  return clean;
}

function sanitizeFocusSession(raw: unknown): FocusSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<FocusSession>;
  if (
    typeof obj.durationMinutes !== 'number' ||
    !Number.isFinite(obj.durationMinutes) ||
    obj.durationMinutes <= 0 ||
    typeof obj.startedAt !== 'number' ||
    !Number.isFinite(obj.startedAt) ||
    typeof obj.endsAt !== 'number' ||
    !Number.isFinite(obj.endsAt)
  ) {
    return null;
  }
  return {
    durationMinutes: Math.round(obj.durationMinutes),
    startedAt: obj.startedAt,
    endsAt: obj.endsAt,
    startTabCount:
      typeof obj.startTabCount === 'number' && Number.isFinite(obj.startTabCount)
        ? Math.max(0, Math.floor(obj.startTabCount))
        : 0,
    tabsOpenedDuring:
      typeof obj.tabsOpenedDuring === 'number' && Number.isFinite(obj.tabsOpenedDuring)
        ? Math.max(0, Math.floor(obj.tabsOpenedDuring))
        : 0,
  };
}

function sanitizeTabLastActive(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      clean[key] = value;
    }
  }
  return clean;
}

async function queryAllTabsSafely(): Promise<chrome.tabs.Tab[]> {
  try {
    if (!chrome?.tabs?.query) return [];
    return await chrome.tabs.query({});
  } catch {
    return [];
  }
}

async function removeTabsSafely(tabIds: number[]): Promise<number[]> {
  if (tabIds.length === 0 || !chrome?.tabs?.remove) return [];
  try {
    await chrome.tabs.remove(tabIds);
    return tabIds;
  } catch {
    // One or more tabs may have already closed; fall back to removing individually
    const settled = await Promise.allSettled(
      tabIds.map(async (id) => {
        await chrome.tabs.remove(id);
        return id;
      }),
    );
    return settled
      .filter((res): res is PromiseFulfilledResult<number> => res.status === 'fulfilled')
      .map((res) => res.value);
  }
}

// Serialize storage mutations within a single wake cycle to prevent lost updates
// without storing any persistent pet state in memory.
let mutationQueue: Promise<unknown> = Promise.resolve();

function enqueueMutation<T>(fn: () => Promise<T>): Promise<T> {
  const next = mutationQueue.then(fn, fn);
  mutationQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

/**
 * Loads and sanitizes persisted `PetState` from `chrome.storage.local`,
 * falling back to `createDefaultPetState()` when missing or invalid.
 */
export async function loadPetState(): Promise<PetState> {
  const defaults = createDefaultPetState();
  let raw: Partial<PetState> | undefined;

  try {
    if (!chrome?.storage?.local) return defaults;
    const result = await chrome.storage.local.get(STORAGE_KEY);
    raw = result?.[STORAGE_KEY] as Partial<PetState> | undefined;
  } catch {
    return defaults;
  }

  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : defaults.name,
    hp: typeof raw.hp === 'number' && Number.isFinite(raw.hp) ? clampHp(raw.hp) : defaults.hp,
    xp:
      typeof raw.xp === 'number' && Number.isFinite(raw.xp)
        ? Math.max(0, Math.floor(raw.xp))
        : defaults.xp,
    streakDays:
      typeof raw.streakDays === 'number' && Number.isFinite(raw.streakDays)
        ? Math.max(0, Math.floor(raw.streakDays))
        : defaults.streakDays,
    lastStreakDate: typeof raw.lastStreakDate === 'string' ? raw.lastStreakDate : null,
    tabLastActive: sanitizeTabLastActive(raw.tabLastActive),
    cornerOverlayEnabled:
      typeof raw.cornerOverlayEnabled === 'boolean'
        ? raw.cornerOverlayEnabled
        : defaults.cornerOverlayEnabled,
    soundEnabled:
      typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : defaults.soundEnabled,
    lastTick:
      typeof raw.lastTick === 'number' && Number.isFinite(raw.lastTick)
        ? raw.lastTick
        : defaults.lastTick,
    lastKnownTabCount:
      typeof raw.lastKnownTabCount === 'number' && Number.isFinite(raw.lastKnownTabCount)
        ? Math.max(0, Math.floor(raw.lastKnownTabCount))
        : defaults.lastKnownTabCount,
    duplicateCount:
      typeof raw.duplicateCount === 'number' && Number.isFinite(raw.duplicateCount)
        ? Math.max(0, Math.floor(raw.duplicateCount))
        : defaults.duplicateCount,
    cryoVault: sanitizeCryoVault(raw.cryoVault),
    customization: sanitizeCustomization(raw.customization),
    speciesLoadouts: sanitizeSpeciesLoadouts(raw.speciesLoadouts),
    customSprite: sanitizeCustomSprite(raw.customSprite),
    coins:
      typeof raw.coins === 'number' && Number.isFinite(raw.coins)
        ? Math.max(0, Math.floor(raw.coins))
        : defaults.coins,
    hpPotions:
      typeof raw.hpPotions === 'number' && Number.isFinite(raw.hpPotions)
        ? Math.max(0, Math.floor(raw.hpPotions))
        : defaults.hpPotions,
    fullElixirs:
      typeof raw.fullElixirs === 'number' && Number.isFinite(raw.fullElixirs)
        ? Math.max(0, Math.floor(raw.fullElixirs))
        : defaults.fullElixirs,
    dailyLoginStreak:
      typeof raw.dailyLoginStreak === 'number' && Number.isFinite(raw.dailyLoginStreak)
        ? Math.max(0, Math.floor(raw.dailyLoginStreak))
        : defaults.dailyLoginStreak,
    lastDailyClaimDate:
      typeof raw.lastDailyClaimDate === 'string' ? raw.lastDailyClaimDate : null,
    focusSession: sanitizeFocusSession(raw.focusSession),
    focusCompletedCount:
      typeof raw.focusCompletedCount === 'number' && Number.isFinite(raw.focusCompletedCount)
        ? Math.max(0, Math.floor(raw.focusCompletedCount))
        : 0,
    activeBoss: sanitizeBossBattle(raw.activeBoss),
    lastDailyBossDate:
      typeof raw.lastDailyBossDate === 'string' ? raw.lastDailyBossDate : null,
    bossesDefeatedCount:
      typeof raw.bossesDefeatedCount === 'number' && Number.isFinite(raw.bossesDefeatedCount)
        ? Math.max(0, Math.floor(raw.bossesDefeatedCount))
        : 0,
    sleepMode:
      raw.sleepMode === 'auto' || raw.sleepMode === 'awake' || raw.sleepMode === 'sleeping'
        ? raw.sleepMode
        : 'auto',
    workspaces: sanitizeWorkspaces(raw.workspaces),
    autoZapDuplicates:
      typeof raw.autoZapDuplicates === 'boolean' ? raw.autoZapDuplicates : false,
    autoSnooze72h:
      typeof raw.autoSnooze72h === 'boolean' ? raw.autoSnooze72h : false,
    healthyTabLimit:
      typeof raw.healthyTabLimit === 'number' && Number.isFinite(raw.healthyTabLimit)
        ? Math.max(
            MIN_HEALTHY_TAB_LIMIT,
            Math.min(MAX_HEALTHY_TAB_LIMIT, Math.round(raw.healthyTabLimit)),
          )
        : DEFAULT_HEALTHY_TAB_LIMIT,
    stats: sanitizePetStats(raw.stats),
    dailyQuests: sanitizeDailyQuests(raw.dailyQuests),
    claimedAchievements: Array.isArray(raw.claimedAchievements)
      ? Array.from(
          new Set(
            raw.claimedAchievements.filter((id): id is string => typeof id === 'string' && id.length > 0),
          ),
        )
      : [],
    ownedAuras: sanitizeOwnedAuras(raw.ownedAuras),
    activeAura:
      typeof raw.activeAura === 'string' && VALID_AURAS.has(raw.activeAura)
        ? (raw.activeAura as PetAuraId)
        : 'none',
  };
}

/**
 * Persists `PetState` to `chrome.storage.local` with non-fatal error logging.
 */
export async function savePetState(state: PetState): Promise<void> {
  try {
    if (!chrome?.storage?.local) return;
    await chrome.storage.local.set({ [STORAGE_KEY]: state });
  } catch (err) {
    console.warn('[Tab-Hoarder Tamagotchi] Failed to persist pet state:', err);
  }
}

/**
 * Updates the Chrome toolbar action badge with the current tab count and mood color.
 */
export async function updateActionBadge(
  tabCount: number,
  hp: number,
  healthyLimit = DEFAULT_HEALTHY_TAB_LIMIT,
): Promise<void> {
  if (!chrome?.action) return;
  const mood = computeMood(hp, tabCount, healthyLimit);
  const badgeText = tabCount > 999 ? '999+' : String(Math.max(0, tabCount));

  try {
    await Promise.all([
      chrome.action.setBadgeText({ text: badgeText }),
      chrome.action.setBadgeBackgroundColor({ color: MOOD_COLORS[mood] }),
    ]);

    if (typeof chrome.action.setBadgeTextColor === 'function') {
      await chrome.action.setBadgeTextColor({ color: '#ffffff' });
    }
  } catch {
    // Ignore transient action badge errors during browser shutdown or unsupported platforms
  }
}

/**
 * Reconciles open tabs, activity timestamps, duplicate counts, low-tab streaks,
 * and the toolbar badge inside the serialized mutation queue.
 */
export async function syncTabsAndBadge(
  options: { touchedTabId?: number; removedTabId?: number } = {},
): Promise<{ state: PetState; tabs: chrome.tabs.Tab[] }> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, rawTabs] = await Promise.all([loadPetState(), queryAllTabsSafely()]);
    const tabs =
      options.removedTabId !== undefined
        ? rawTabs.filter((tab) => tab.id !== options.removedTabId)
        : rawTabs;

    const nextTabLastActive: Record<string, number> = {};
    for (const tab of tabs) {
      if (tab.id === undefined) continue;

      const key = String(tab.id);
      if (options.touchedTabId === tab.id || tab.active) {
        nextTabLastActive[key] = now;
      } else {
        nextTabLastActive[key] = resolveTabLastActive(tab, state.tabLastActive, now);
      }
    }

    const openTabCount = tabs.length;
    const duplicateCount = countDuplicateTabs(tabs, nextTabLastActive, now);
    const streak = updateStreakForTabCount(state, openTabCount, now);

    // Track tabs opened while a Pomodoro Focus Sprint is active
    let nextFocusSession = state.focusSession;
    if (
      nextFocusSession &&
      options.touchedTabId !== undefined &&
      options.removedTabId === undefined &&
      openTabCount > state.lastKnownTabCount
    ) {
      nextFocusSession = {
        ...nextFocusSession,
        tabsOpenedDuring: nextFocusSession.tabsOpenedDuring + (openTabCount - state.lastKnownTabCount),
      };
    }

    let nextState: PetState = {
      ...state,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: openTabCount,
      duplicateCount,
      focusSession: nextFocusSession,
      stats: {
        ...state.stats,
        peakTabCount: Math.max(state.stats.peakTabCount, openTabCount),
        longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
      },
    };

    if (options.removedTabId !== undefined) {
      nextState = {
        ...nextState,
        dailyQuests: advanceDailyQuests(nextState, { close_tabs: 1 }, now),
      };
      if (nextState.activeBoss) {
        nextState = applyBossDamageToState(nextState, BOSS_DMG_CLOSE_TAB, now);
      }
    } else {
      nextState = maybeSpawnBoss(nextState, openTabCount, now);
    }

    await savePetState(nextState);
    await updateActionBadge(openTabCount, nextState.hp, nextState.healthyTabLimit);

    return { state: nextState, tabs };
  });
}

/**
 * Runs a scheduled 15-minute health tick, applying HP/XP deltas based on open tab count.
 */
export async function runHealthTick(): Promise<PetState> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), queryAllTabsSafely()]);
    const openTabCount = tabs.length;

    const { hpDelta: rawHpDelta, xpDelta } = getTickDeltas(openTabCount, state.healthyTabLimit);
    const sleeping = isPetSleeping(state, now);
    // While resting in Sleep / Night Mode, negative HP drain is halved
    const hpDelta = sleeping && rawHpDelta < 0 ? Math.ceil(rawHpDelta / 2) : rawHpDelta;
    const nextHp = clampHp(state.hp + hpDelta);
    const nextXp = Math.max(0, state.xp + xpDelta);
    const coinsDelta = openTabCount <= state.healthyTabLimit ? COINS_PER_HEALTHY_TICK : 0;
    const nextCoins = state.coins + coinsDelta;
    const streak = updateStreakForTabCount(state, openTabCount, now);

    const nextTabLastActive: Record<string, number> = {};
    for (const tab of tabs) {
      if (tab.id === undefined) continue;
      const key = String(tab.id);
      nextTabLastActive[key] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const duplicateCount = countDuplicateTabs(tabs, nextTabLastActive, now);

    const nextState = maybeSpawnBoss(
      {
        ...state,
        hp: nextHp,
        xp: nextXp,
        coins: nextCoins,
        ...streak,
        tabLastActive: nextTabLastActive,
        lastTick: now,
        lastKnownTabCount: openTabCount,
        duplicateCount,
        stats: {
          ...state.stats,
          peakTabCount: Math.max(state.stats.peakTabCount, openTabCount),
          longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
        },
      },
      openTabCount,
      now,
    );

    await savePetState(nextState);
    await updateActionBadge(openTabCount, nextState.hp);
    return nextState;
  }).then(async (tickedState) => {
    // Run opt-in automation rules after the tick completes cleanly
    if (tickedState.autoZapDuplicates) {
      await autoZapWebDuplicatesIfEnabled();
    }
    if (tickedState.autoSnooze72h) {
      await autoSnooze72hTabsIfEnabled();
    }
    return loadPetState();
  });
}

/**
 * Archives all 48h+ untouched eligible tabs into the Cryo-Vault before closing them,
 * rewarding HP and XP for each tab confirmed closed.
 */
export async function purgeStaleTabs(): Promise<PurgeResult> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), queryAllTabsSafely()]);
    const staleTabs = getStaleTabs(tabs, state.tabLastActive, now);

    if (staleTabs.length === 0) {
      return { closedCount: 0, hpGained: 0, xpGained: 0, state };
    }

    // Archive into Cryo-Vault BEFORE closing tabs so users never lose links
    const entryByTabId = new Map<number, CryoVaultEntry>();
    const archivedEntries = staleTabs.map((tab, idx) => {
      const entry = createVaultEntry(tab, now, idx);
      entryByTabId.set(tab.id, entry);
      return entry;
    });
    const preCloseCryoVault = mergeCryoVault(state.cryoVault, archivedEntries);
    await savePetState({ ...state, cryoVault: preCloseCryoVault });

    const idsToClose = staleTabs.map((t) => t.id);
    const closedIds = await removeTabsSafely(idsToClose);

    const closedIdSet = new Set(closedIds);
    const closedEntries = staleTabs
      .filter((tab) => closedIdSet.has(tab.id))
      .map((tab) => entryByTabId.get(tab.id))
      .filter((entry): entry is CryoVaultEntry => entry !== undefined);
    const nextCryoVault = mergeCryoVault(state.cryoVault, closedEntries);

    const remainingTabs = await queryAllTabsSafely();
    const closedCount = closedIds.length;
    const rawHpGain = closedCount * HP_PER_PURGED_TAB;
    const nextHp = clampHp(state.hp + rawHpGain);
    const hpGained = nextHp - state.hp;
    const xpGained = closedCount * XP_PER_PURGED_TAB;
    const nextXp = state.xp + xpGained;
    const nextCoins = state.coins + closedCount * COINS_PER_PURGED_TAB;

    const closedSet = new Set(closedIds.map(String));
    const nextTabLastActive: Record<string, number> = {};
    for (const tab of remainingTabs) {
      if (tab.id === undefined) continue;
      const key = String(tab.id);
      if (closedSet.has(key)) continue;
      nextTabLastActive[key] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, remainingTabs.length, now);
    const duplicateCount = countDuplicateTabs(remainingTabs, nextTabLastActive, now);
    let nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: nextXp,
      coins: nextCoins,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: remainingTabs.length,
      duplicateCount,
      cryoVault: nextCryoVault,
      stats: {
        ...state.stats,
        totalTabsPurged: state.stats.totalTabsPurged + closedCount,
        longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
      },
      dailyQuests:
        closedCount > 0
          ? advanceDailyQuests(
              state,
              { close_tabs: closedCount, purge_or_freeze: closedCount },
              now,
            )
          : getActiveDailyQuests(state, now),
    };

    if (closedCount > 0 && nextState.activeBoss) {
      nextState = applyBossDamageToState(nextState, closedCount * BOSS_DMG_PURGE_STALE, now);
    }

    await savePetState(nextState);
    await updateActionBadge(remainingTabs.length, nextState.hp);

    return {
      closedCount,
      hpGained,
      xpGained,
      state: nextState,
    };
  });
}

/**
 * Archives (when eligible) and closes a single stale tab, updating pet state and badge.
 */
export async function closeSingleStaleTab(tabId: number): Promise<PurgeResult> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), queryAllTabsSafely()]);
    const targetTab = tabs.find((t) => t.id === tabId);
    const wasStale = targetTab ? isEligibleStaleTab(targetTab, state.tabLastActive, now) : false;

    let preCloseCryoVault = state.cryoVault;
    if (targetTab && wasStale && targetTab.id !== undefined) {
      const lastActive = resolveTabLastActive(targetTab, state.tabLastActive, now);
      const staleInfo: StaleTabInfo = {
        id: targetTab.id,
        title: targetTab.title?.trim() || targetTab.url || `Tab #${targetTab.id}`,
        url: targetTab.url || '',
        favIconUrl: targetTab.favIconUrl,
        lastActive,
        ageMs: Math.max(0, now - lastActive),
      };
      preCloseCryoVault = mergeCryoVault(state.cryoVault, [createVaultEntry(staleInfo, now, 0)]);
      await savePetState({ ...state, cryoVault: preCloseCryoVault });
    }

    let removed = false;
    try {
      if (chrome?.tabs?.remove) {
        await chrome.tabs.remove(tabId);
        removed = true;
      }
    } catch {
      // Tab may already have been closed
    }

    const remainingTabs = await queryAllTabsSafely();
    const earnedReward = removed && wasStale;
    const nextCryoVault = earnedReward ? preCloseCryoVault : state.cryoVault;
    const nextHp = earnedReward ? clampHp(state.hp + HP_PER_PURGED_TAB) : state.hp;
    const hpGained = nextHp - state.hp;
    const xpGained = earnedReward ? XP_PER_PURGED_TAB : 0;
    const nextXp = state.xp + xpGained;
    const nextCoins = state.coins + (earnedReward ? COINS_PER_PURGED_TAB : 0);

    const nextTabLastActive: Record<string, number> = {};
    for (const tab of remainingTabs) {
      if (tab.id === undefined || tab.id === tabId) continue;
      nextTabLastActive[String(tab.id)] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, remainingTabs.length, now);
    const duplicateCount = countDuplicateTabs(remainingTabs, nextTabLastActive, now);
    let nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: nextXp,
      coins: nextCoins,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: remainingTabs.length,
      duplicateCount,
      cryoVault: nextCryoVault,
      stats: {
        ...state.stats,
        totalTabsPurged: state.stats.totalTabsPurged + (removed ? 1 : 0),
        longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
      },
      dailyQuests: removed
        ? advanceDailyQuests(
            state,
            { close_tabs: 1, ...(wasStale ? { purge_or_freeze: 1 } : {}) },
            now,
          )
        : getActiveDailyQuests(state, now),
    };

    if (removed && nextState.activeBoss) {
      nextState = applyBossDamageToState(
        nextState,
        wasStale ? BOSS_DMG_PURGE_STALE : BOSS_DMG_CLOSE_TAB,
        now,
      );
    }

    await savePetState(nextState);
    await updateActionBadge(remainingTabs.length, nextState.hp);

    return {
      closedCount: removed ? 1 : 0,
      hpGained,
      xpGained,
      state: nextState,
    };
  });
}

/**
 * Reopens an archived Cryo-Vault entry in a background tab and removes it from the vault.
 */
export async function reviveVaultTab(selector: {
  id?: string;
  url?: string;
}): Promise<ReviveResult> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const state = await loadPetState();

    let index = selector.id
      ? state.cryoVault.findIndex((entry) => entry.id === selector.id)
      : -1;
    if (index === -1 && selector.url) {
      index = state.cryoVault.findIndex((entry) => entry.url === selector.url);
    }

    if (index === -1) {
      return { revived: false, state };
    }

    const entry = state.cryoVault[index];
    if (!entry) {
      return { revived: false, state };
    }
    try {
      if (!chrome?.tabs?.create) {
        return { revived: false, state };
      }
      await chrome.tabs.create({ url: entry.url, active: false });
    } catch {
      return { revived: false, state };
    }

    const nextCryoVault = [
      ...state.cryoVault.slice(0, index),
      ...state.cryoVault.slice(index + 1),
    ];

    const tabs = await queryAllTabsSafely();
    const nextTabLastActive: Record<string, number> = {};
    for (const tab of tabs) {
      if (tab.id === undefined) continue;
      nextTabLastActive[String(tab.id)] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, tabs.length, now);
    const duplicateCount = countDuplicateTabs(tabs, nextTabLastActive, now);

    const nextState: PetState = {
      ...state,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: tabs.length,
      duplicateCount,
      cryoVault: nextCryoVault,
    };

    await savePetState(nextState);
    await updateActionBadge(tabs.length, nextState.hp);

    return { revived: true, entry, state: nextState };
  });
}

/**
 * Closes duplicate tabs (keeping the most active/pinned/audible copy) and awards HP/XP.
 */
export async function zapDuplicateTabs(): Promise<ZapResult> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), queryAllTabsSafely()]);
    const duplicateIds = findDuplicateTabIds(tabs, state.tabLastActive, now);

    if (duplicateIds.length === 0) {
      if (state.duplicateCount !== 0) {
        const updated = { ...state, duplicateCount: 0 };
        await savePetState(updated);
        return { zappedCount: 0, hpGained: 0, xpGained: 0, state: updated };
      }
      return { zappedCount: 0, hpGained: 0, xpGained: 0, state };
    }

    const zappedIds = await removeTabsSafely(duplicateIds);

    const remainingTabs = await queryAllTabsSafely();
    const zappedCount = zappedIds.length;
    const rawHpGain = zappedCount * HP_PER_ZAPPED_DUPLICATE;
    const nextHp = clampHp(state.hp + rawHpGain);
    const hpGained = nextHp - state.hp;
    const xpGained = zappedCount * XP_PER_ZAPPED_DUPLICATE;
    const nextXp = state.xp + xpGained;
    const nextCoins = state.coins + zappedCount * COINS_PER_ZAPPED_DUPLICATE;

    const closedSet = new Set(zappedIds.map(String));
    const nextTabLastActive: Record<string, number> = {};
    for (const tab of remainingTabs) {
      if (tab.id === undefined) continue;
      const key = String(tab.id);
      if (closedSet.has(key)) continue;
      nextTabLastActive[key] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, remainingTabs.length, now);
    const duplicateCount = countDuplicateTabs(remainingTabs, nextTabLastActive, now);
    let nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: nextXp,
      coins: nextCoins,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: remainingTabs.length,
      duplicateCount,
      stats: {
        ...state.stats,
        totalDuplicatesZapped: state.stats.totalDuplicatesZapped + zappedCount,
        longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
      },
      dailyQuests:
        zappedCount > 0
          ? advanceDailyQuests(state, { zap_dupes: zappedCount, close_tabs: zappedCount }, now)
          : getActiveDailyQuests(state, now),
    };

    if (zappedCount > 0 && nextState.activeBoss) {
      nextState = applyBossDamageToState(nextState, zappedCount * BOSS_DMG_ZAP_DUPE, now);
    }

    await savePetState(nextState);
    await updateActionBadge(remainingTabs.length, nextState.hp);

    return {
      zappedCount,
      hpGained,
      xpGained,
      state: nextState,
    };
  });
}

type TabGroupColor = NonNullable<chrome.tabGroups.UpdateProperties['color']>;

const TAB_GROUP_COLORS: TabGroupColor[] = [
  'blue',
  'cyan',
  'green',
  'yellow',
  'orange',
  'pink',
  'purple',
  'red',
];

const TWO_PART_TLDS = new Set([
  'co.uk',
  'org.uk',
  'ac.uk',
  'com.au',
  'co.in',
  'co.jp',
  'com.br',
  'com.cn',
  'co.nz',
]);

export function extractRootDomain(rawUrl?: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (!host) return null;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host === 'localhost') {
      return host;
    }
    const parts = host.split('.');
    if (parts.length <= 2) return host;
    const lastTwo = parts.slice(-2).join('.');
    if (TWO_PART_TLDS.has(lastTwo) && parts.length >= 3) {
      return parts.slice(-3).join('.');
    }
    return lastTwo;
  } catch {
    return null;
  }
}

function pickGroupColor(domain: string): TabGroupColor {
  let hash = 0;
  for (let i = 0; i < domain.length; i++) {
    hash = (hash * 31 + domain.charCodeAt(i)) | 0;
  }
  const index = Math.abs(hash) % TAB_GROUP_COLORS.length;
  return TAB_GROUP_COLORS[index] ?? 'blue';
}

/**
 * Groups unpinned HTTP(S) tabs in the current window by root domain (2+ tabs per domain)
 * and awards a tidy bonus when at least one group is created.
 */
export async function groupTabsByDomain(): Promise<GroupByDomainResult> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const state = await loadPetState();

    let windowTabs: chrome.tabs.Tab[] = [];
    try {
      if (chrome?.tabs?.query) {
        windowTabs = await chrome.tabs.query({ currentWindow: true, pinned: false });
      }
    } catch {
      windowTabs = [];
    }

    const domainBuckets = new Map<string, number[]>();
    for (const tab of windowTabs) {
      if (tab.id === undefined || tab.pinned) continue;
      const domain = extractRootDomain(tab.url);
      if (!domain) continue;
      const bucket = domainBuckets.get(domain);
      if (bucket) {
        bucket.push(tab.id);
      } else {
        domainBuckets.set(domain, [tab.id]);
      }
    }

    let groupsCreated = 0;
    let tabsGrouped = 0;
    const domains: string[] = [];

    for (const [domain, tabIds] of domainBuckets.entries()) {
      if (tabIds.length < 2) continue;
      const firstId = tabIds[0];
      if (firstId === undefined) continue;
      const groupTuple: [number, ...number[]] = [firstId, ...tabIds.slice(1)];

      try {
        if (typeof chrome?.tabs?.group !== 'function') break;
        const groupId = await chrome.tabs.group({ tabIds: groupTuple });
        if (typeof chrome?.tabGroups?.update === 'function') {
          await chrome.tabGroups.update(groupId, {
            title: domain,
            color: pickGroupColor(domain),
          });
        }
        groupsCreated += 1;
        tabsGrouped += tabIds.length;
        domains.push(domain);
      } catch {
        // Skip domain if any tab closed or cannot be grouped
      }
    }

    if (groupsCreated === 0) {
      return {
        groupsCreated: 0,
        tabsGrouped: 0,
        domains: [],
        hpGained: 0,
        xpGained: 0,
        state,
      };
    }

    const allTabs = await queryAllTabsSafely();
    const nextHp = clampHp(state.hp + HP_FOR_DOMAIN_TIDY);
    const hpGained = nextHp - state.hp;
    const xpGained = XP_FOR_DOMAIN_TIDY;
    const nextXp = state.xp + xpGained;
    const nextCoins = state.coins + COINS_FOR_DOMAIN_TIDY;

    const nextTabLastActive: Record<string, number> = {};
    for (const tab of allTabs) {
      if (tab.id === undefined) continue;
      nextTabLastActive[String(tab.id)] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, allTabs.length, now);
    const duplicateCount = countDuplicateTabs(allTabs, nextTabLastActive, now);

    let nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: nextXp,
      coins: nextCoins,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: allTabs.length,
      duplicateCount,
      stats: {
        ...state.stats,
        totalDomainsTidied: state.stats.totalDomainsTidied + groupsCreated,
        longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
      },
      dailyQuests:
        groupsCreated > 0
          ? advanceDailyQuests(state, { tidy_domain: groupsCreated }, now)
          : getActiveDailyQuests(state, now),
    };

    if (groupsCreated > 0 && nextState.activeBoss) {
      nextState = applyBossDamageToState(nextState, BOSS_DMG_TIDY_DOMAIN, now);
    }

    await savePetState(nextState);
    await updateActionBadge(allTabs.length, nextState.hp);

    return {
      groupsCreated,
      tabsGrouped,
      domains,
      hpGained,
      xpGained,
      state: nextState,
    };
  });
}

export async function clearCryoVault(): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const nextState: PetState = {
      ...state,
      cryoVault: [],
    };
    await savePetState(nextState);
    return nextState;
  });
}

export async function setCornerOverlayEnabled(enabled: boolean): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const nextState: PetState = {
      ...state,
      cornerOverlayEnabled: enabled,
    };
    await savePetState(nextState);
    return nextState;
  });
}

export async function setSoundEnabled(enabled: boolean): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const nextState: PetState = {
      ...state,
      soundEnabled: enabled,
    };
    await savePetState(nextState);
    return nextState;
  });
}

/**
 * Updates pet name and/or visual customization (avatar, accessory, palette, theme)
 * inside the serialized mutation queue. Enforces level unlock requirements and
 * preserves per-species accessory/skin/theme loadouts when switching avatars.
 */
export async function updatePetCustomization(patch: {
  name?: string;
  avatar?: PetAvatarId;
  accessory?: PetAccessoryId;
  palette?: PetPaletteId;
  theme?: PetThemeId;
}): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const level = computeLevelInfo(state.xp).level;

    const cleanName =
      typeof patch.name === 'string' && patch.name.trim()
        ? patch.name.trim().slice(0, 16)
        : state.name;

    // Persist current species loadout before any switch
    const nextLoadouts: Partial<Record<PetAvatarId, SpeciesLoadout>> = {
      ...state.speciesLoadouts,
      [state.customization.avatar]: {
        accessory: state.customization.accessory,
        palette: state.customization.palette,
        theme: state.customization.theme,
      },
    };

    // Determine target avatar (only allow switching if unlocked for current level)
    let nextAvatar = state.customization.avatar;
    if (patch.avatar !== undefined) {
      const avatarMeta = PET_AVATARS.find((a) => a.id === patch.avatar);
      if (avatarMeta && level >= avatarMeta.minLevel) {
        nextAvatar = patch.avatar;
      }
    }

    // Restore saved loadout for the target species when switching avatars
    const baseForSpecies: SpeciesLoadout =
      nextAvatar !== state.customization.avatar
        ? (nextLoadouts[nextAvatar] ?? {
            accessory: DEFAULT_CUSTOMIZATION.accessory,
            palette: DEFAULT_CUSTOMIZATION.palette,
            theme: DEFAULT_CUSTOMIZATION.theme,
          })
        : {
            accessory: state.customization.accessory,
            palette: state.customization.palette,
            theme: state.customization.theme,
          };

    let nextAccessory = baseForSpecies.accessory;
    if (patch.accessory !== undefined) {
      const meta = PET_ACCESSORIES.find((a) => a.id === patch.accessory);
      if (meta && level >= meta.minLevel) {
        nextAccessory = patch.accessory;
      }
    }

    let nextPalette = baseForSpecies.palette;
    if (patch.palette !== undefined) {
      const meta = PET_PALETTES.find((p) => p.id === patch.palette);
      if (meta && level >= meta.minLevel) {
        nextPalette = patch.palette;
      }
    }

    let nextTheme = baseForSpecies.theme;
    if (patch.theme !== undefined) {
      const meta = PET_THEMES.find((t) => t.id === patch.theme);
      if (meta && level >= meta.minLevel) {
        nextTheme = patch.theme;
      }
    }

    const nextCustomization = sanitizeCustomization({
      avatar: nextAvatar,
      accessory: nextAccessory,
      palette: nextPalette,
      theme: nextTheme,
    });

    // Keep the target species' saved loadout up to date
    nextLoadouts[nextCustomization.avatar] = {
      accessory: nextCustomization.accessory,
      palette: nextCustomization.palette,
      theme: nextCustomization.theme,
    };

    const nextState: PetState = {
      ...state,
      name: cleanName,
      customization: nextCustomization,
      speciesLoadouts: nextLoadouts,
    };
    await savePetState(nextState);
    return nextState;
  });
}

/**
 * Saves a user-drawn 12x12 pixel sprite (unlocked at `CUSTOM_DESIGNER_MIN_LEVEL`)
 * and optionally equips the `custom` avatar immediately.
 */
export async function saveCustomSprite(
  cells: string[],
  equipNow = true,
): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const level = computeLevelInfo(state.xp).level;
    if (level < CUSTOM_DESIGNER_MIN_LEVEL) {
      return state;
    }

    const sanitized = sanitizeCustomSprite(cells);
    const nextLoadouts = {
      ...state.speciesLoadouts,
      [state.customization.avatar]: {
        accessory: state.customization.accessory,
        palette: state.customization.palette,
        theme: state.customization.theme,
      },
    };

    const customLoadout = nextLoadouts.custom ?? {
      accessory: DEFAULT_CUSTOMIZATION.accessory,
      palette: DEFAULT_CUSTOMIZATION.palette,
      theme: DEFAULT_CUSTOMIZATION.theme,
    };

    const nextCustomization = equipNow
      ? sanitizeCustomization({ avatar: 'custom', ...customLoadout })
      : state.customization;

    const nextState: PetState = {
      ...state,
      customSprite: sanitized,
      customization: nextCustomization,
      speciesLoadouts: nextLoadouts,
    };
    await savePetState(nextState);
    return nextState;
  });
}

/**
 * Returns whether today's Daily Login Prize is available and which day (1..7) is next.
 */
export function getDailyRewardStatus(
  state: PetState,
  now = Date.now(),
): { canClaim: boolean; nextDay: number; nextTier: DailyRewardTier } {
  const today = formatLocalDateKey(now);
  if (state.lastDailyClaimDate === today) {
    const currentDay = Math.max(1, ((state.dailyLoginStreak - 1) % 7) + 1);
    return {
      canClaim: false,
      nextDay: currentDay,
      nextTier: DAILY_REWARD_TIERS[currentDay - 1] ?? DAILY_REWARD_TIERS[0]!,
    };
  }

  const yesterday = getYesterdayKey(now);
  const nextStreak = state.lastDailyClaimDate === yesterday ? state.dailyLoginStreak + 1 : 1;
  const nextDay = ((nextStreak - 1) % 7) + 1;
  return {
    canClaim: true,
    nextDay,
    nextTier: DAILY_REWARD_TIERS[nextDay - 1] ?? DAILY_REWARD_TIERS[0]!,
  };
}

/**
 * Claims today's escalating 7-day Daily Login Prize (coins, XP, and/or HP power-ups).
 */
export async function claimDailyReward(now = Date.now()): Promise<DailyClaimResult> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const today = formatLocalDateKey(now);
    if (state.lastDailyClaimDate === today) {
      return { claimed: false, state };
    }

    const yesterday = getYesterdayKey(now);
    const nextStreak = state.lastDailyClaimDate === yesterday ? state.dailyLoginStreak + 1 : 1;
    const dayIndex = (nextStreak - 1) % DAILY_REWARD_TIERS.length;
    const tier = DAILY_REWARD_TIERS[dayIndex] ?? DAILY_REWARD_TIERS[0]!;

    const nextState: PetState = {
      ...state,
      coins: state.coins + tier.coins,
      xp: state.xp + tier.xp,
      hpPotions: state.hpPotions + tier.potions,
      fullElixirs: state.fullElixirs + tier.elixirs,
      dailyLoginStreak: nextStreak,
      lastDailyClaimDate: today,
    };

    await savePetState(nextState);
    return { claimed: true, tier, state: nextState };
  });
}

/**
 * Purchases a Shop item with coins (reserve HP power-ups or instant XP treats).
 */
export async function buyShopItem(itemId: ShopItemId): Promise<ShopPurchaseResult> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
    if (!item) {
      return { purchased: false, reason: 'Item not found.', state };
    }
    if (state.coins < item.cost) {
      return {
        purchased: false,
        reason: `Need ${item.cost - state.coins} more 🪙!`,
        item,
        state,
      };
    }

    let nextState: PetState = {
      ...state,
      coins: state.coins - item.cost,
    };

    if (itemId === 'hp_potion') {
      nextState = { ...nextState, hpPotions: state.hpPotions + 1 };
    } else if (itemId === 'full_elixir') {
      nextState = { ...nextState, fullElixirs: state.fullElixirs + 1 };
    } else if (itemId === 'xp_cookie') {
      nextState = { ...nextState, xp: state.xp + 75 };
    } else if (itemId === 'mega_feast') {
      nextState = {
        ...nextState,
        xp: state.xp + 200,
        hp: clampHp(state.hp + 25),
      };
    }

    await savePetState(nextState);
    await updateActionBadge(nextState.lastKnownTabCount, nextState.hp);
    return { purchased: true, item, state: nextState };
  });
}

/**
 * Consumes one reserved HP Potion (+35 HP) or Full Elixir (100 HP) to heal instantly.
 */
export async function useHpPowerUp(kind: 'potion' | 'elixir'): Promise<PowerUpUseResult> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    if (state.hp >= 100) {
      return { used: false, hpGained: 0, reason: 'HP is already full!', state };
    }

    if (kind === 'potion') {
      if (state.hpPotions <= 0) {
        return {
          used: false,
          hpGained: 0,
          reason: 'No HP Potions left — buy more in 🛒 Shop!',
          state,
        };
      }
      const nextHp = clampHp(state.hp + HP_POTION_HEAL);
      const hpGained = nextHp - state.hp;
      const nextState: PetState = {
        ...state,
        hp: nextHp,
        hpPotions: state.hpPotions - 1,
      };
      await savePetState(nextState);
      await updateActionBadge(nextState.lastKnownTabCount, nextState.hp);
      return { used: true, hpGained, state: nextState };
    }

    if (state.fullElixirs <= 0) {
      return {
        used: false,
        hpGained: 0,
        reason: 'No Full Elixirs left — buy one in 🛒 Shop!',
        state,
      };
    }
    const hpGained = 100 - state.hp;
    const nextState: PetState = {
      ...state,
      hp: 100,
      fullElixirs: state.fullElixirs - 1,
    };
    await savePetState(nextState);
    await updateActionBadge(nextState.lastKnownTabCount, nextState.hp);
    return { used: true, hpGained, state: nextState };
  });
}

/**
 * Starts a Pomodoro Focus Sprint and schedules a one-shot MV3 alarm so completion
 * rewards are granted reliably even if the popup is closed.
 */
export async function startFocusSession(durationMinutes: number): Promise<PetState> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const safeMinutes = Math.max(1, Math.min(120, Math.round(durationMinutes)));
    const [state, tabs] = await Promise.all([loadPetState(), queryAllTabsSafely()]);
    const endsAt = now + safeMinutes * 60 * 1000;

    const session: FocusSession = {
      durationMinutes: safeMinutes,
      startedAt: now,
      endsAt,
      startTabCount: tabs.length,
      tabsOpenedDuring: 0,
    };

    const nextState: PetState = {
      ...state,
      focusSession: session,
      lastKnownTabCount: tabs.length,
    };

    await savePetState(nextState);
    try {
      if (chrome?.alarms) {
        await chrome.alarms.clear(FOCUS_ALARM_NAME);
        await chrome.alarms.create(FOCUS_ALARM_NAME, { when: endsAt });
      }
    } catch {
      // UI polling fallback will still complete expired sessions
    }

    return nextState;
  });
}

/**
 * Cancels an active Pomodoro Focus Sprint without awarding completion rewards.
 */
export async function cancelFocusSession(): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const nextState: PetState = {
      ...state,
      focusSession: null,
    };
    await savePetState(nextState);
    try {
      if (chrome?.alarms) {
        await chrome.alarms.clear(FOCUS_ALARM_NAME);
      }
    } catch {
      // Ignore alarm clear errors
    }
    return nextState;
  });
}

/**
 * Completes an expired Pomodoro Focus Sprint, awarding Coins, XP, and HP
 * (with a +25% Clean Focus Bonus if <= 2 new tabs were opened during the sprint).
 */
export async function completeFocusSession(now = Date.now()): Promise<FocusCompleteResult> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const session = state.focusSession;
    if (!session || now < session.endsAt - 500) {
      return {
        completed: false,
        cleanBonus: false,
        coinsGained: 0,
        xpGained: 0,
        hpGained: 0,
        state,
      };
    }

    const preset =
      FOCUS_PRESETS.find((p) => p.minutes === session.durationMinutes) ?? {
        minutes: session.durationMinutes,
        label: `${session.durationMinutes}m`,
        coins: Math.max(15, session.durationMinutes * 3),
        xp: Math.max(20, session.durationMinutes * 5),
        hp: Math.min(35, Math.max(10, session.durationMinutes)),
      };

    const cleanBonus = session.tabsOpenedDuring <= 2;
    const multiplier = cleanBonus ? 1.25 : 1;
    const coinsGained = Math.round(preset.coins * multiplier);
    const xpGained = Math.round(preset.xp * multiplier);
    const nextHp = clampHp(state.hp + preset.hp);
    const hpGained = nextHp - state.hp;

    const nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: state.xp + xpGained,
      coins: state.coins + coinsGained,
      focusSession: null,
      focusCompletedCount: state.focusCompletedCount + 1,
      dailyQuests: advanceDailyQuests(state, { focus_sprint: 1 }, now),
    };

    await savePetState(nextState);
    await updateActionBadge(nextState.lastKnownTabCount, nextState.hp);
    try {
      if (chrome?.alarms) {
        await chrome.alarms.clear(FOCUS_ALARM_NAME);
      }
    } catch {
      // Ignore
    }

    return {
      completed: true,
      cleanBonus,
      coinsGained,
      xpGained,
      hpGained,
      state: nextState,
    };
  });
}

/**
 * Manually summons a Boss Battle encounter when no boss is currently active.
 */
export async function summonBossBattle(): Promise<PetState> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const state = await loadPetState();
    if (state.activeBoss) return state;
    const nextState: PetState = {
      ...state,
      activeBoss: createBossEncounter('manual', state.bossesDefeatedCount, now),
    };
    await savePetState(nextState);
    return nextState;
  });
}

/**
 * Updates Tabby's Sleep / Night Mode (`'auto'`, `'awake'`, or `'sleeping'`).
 */
export async function setSleepMode(mode: SleepMode): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const nextState: PetState = {
      ...state,
      sleepMode: mode,
    };
    await savePetState(nextState);
    return nextState;
  });
}

/**
 * Snapshots all unpinned HTTP(S) tabs in the current window into a named Workspace,
 * persists it BEFORE closing them (for zero data loss), and awards HP/XP/Coins.
 */
export async function freezeCurrentWorkspace(
  rawName?: string,
  closeTabs = true,
): Promise<FreezeWorkspaceResult> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const state = await loadPetState();

    let windowTabs: chrome.tabs.Tab[] = [];
    try {
      if (chrome?.tabs?.query) {
        windowTabs = await chrome.tabs.query({ currentWindow: true });
      }
    } catch {
      windowTabs = [];
    }

    const eligible = windowTabs.filter(
      (t) =>
        t.id !== undefined &&
        !t.pinned &&
        typeof t.url === 'string' &&
        (t.url.startsWith('http://') || t.url.startsWith('https://')),
    );

    if (eligible.length === 0) {
      return {
        frozen: false,
        closedCount: 0,
        hpGained: 0,
        xpGained: 0,
        coinsGained: 0,
        state,
      };
    }

    const cleanName =
      typeof rawName === 'string' && rawName.trim()
        ? rawName.trim().slice(0, 32)
        : `Session (${eligible.length} tabs)`;

    const workspace: TabWorkspace = {
      id: `ws-${now}-${Math.floor(Math.random() * 1000)}`,
      name: cleanName,
      createdAt: now,
      tabs: eligible.slice(0, 100).map((t) => ({
        title: t.title?.trim() || t.url || 'Saved Tab',
        url: t.url || '',
      })),
    };

    const nextWorkspaces = [workspace, ...state.workspaces].slice(0, WORKSPACES_MAX_ENTRIES);

    // Persist workspace BEFORE closing tabs so user never loses links
    await savePetState({ ...state, workspaces: nextWorkspaces });

    let closedCount = 0;
    if (closeTabs) {
      const idsToClose = eligible
        .map((t) => t.id)
        .filter((id): id is number => id !== undefined);

      // Keep the browser window open if every tab in the window is about to be closed
      if (idsToClose.length >= windowTabs.length && chrome?.tabs?.create) {
        try {
          await chrome.tabs.create({ active: true });
        } catch {
          // Ignore if unable to open fallback tab
        }
      }

      const closedIds = await removeTabsSafely(idsToClose);
      closedCount = closedIds.length;
    }

    const remainingTabs = await queryAllTabsSafely();
    const rawHp = Math.min(30, closedCount * 4);
    const nextHp = clampHp(state.hp + rawHp);
    const hpGained = nextHp - state.hp;
    const xpGained = Math.min(120, closedCount * 10);
    const coinsGained = Math.min(80, closedCount * 8);

    const nextTabLastActive: Record<string, number> = {};
    for (const tab of remainingTabs) {
      if (tab.id === undefined) continue;
      nextTabLastActive[String(tab.id)] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, remainingTabs.length, now);
    const duplicateCount = countDuplicateTabs(remainingTabs, nextTabLastActive, now);

    let nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: state.xp + xpGained,
      coins: state.coins + coinsGained,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: remainingTabs.length,
      duplicateCount,
      workspaces: nextWorkspaces,
      stats: {
        ...state.stats,
        totalWorkspacesFrozen: state.stats.totalWorkspacesFrozen + 1,
        totalTabsFrozen: state.stats.totalTabsFrozen + closedCount,
        longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
      },
      dailyQuests: advanceDailyQuests(
        state,
        { purge_or_freeze: Math.max(2, closedCount), close_tabs: closedCount },
        now,
      ),
    };

    if (closedCount > 0 && nextState.activeBoss) {
      nextState = applyBossDamageToState(
        nextState,
        Math.min(50, closedCount * BOSS_DMG_CLOSE_TAB),
        now,
      );
    }

    await savePetState(nextState);
    await updateActionBadge(remainingTabs.length, nextState.hp);

    return {
      frozen: true,
      workspace,
      closedCount,
      hpGained,
      xpGained,
      coinsGained,
      state: nextState,
    };
  });
}

/**
 * Reopens all saved tabs from a Workspace snapshot in background tabs.
 */
export async function restoreWorkspace(workspaceId: string): Promise<RestoreWorkspaceResult> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const workspace = state.workspaces.find((w) => w.id === workspaceId);
    if (!workspace || !chrome?.tabs?.create) {
      return { restored: false, openedCount: 0, state };
    }

    let openedCount = 0;
    for (const tab of workspace.tabs) {
      try {
        await chrome.tabs.create({ url: tab.url, active: false });
        openedCount += 1;
      } catch {
        // Skip invalid/blocked URLs cleanly
      }
    }

    return {
      restored: openedCount > 0,
      openedCount,
      workspace,
      state,
    };
  });
}

/**
 * Deletes a saved Workspace snapshot by ID.
 */
export async function deleteWorkspace(workspaceId: string): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const nextState: PetState = {
      ...state,
      workspaces: state.workspaces.filter((w) => w.id !== workspaceId),
    };
    await savePetState(nextState);
    return nextState;
  });
}

/**
 * Updates opt-in automation toggles (`autoZapDuplicates`, `autoSnooze72h`).
 */
export async function setAutomationRules(patch: {
  autoZapDuplicates?: boolean;
  autoSnooze72h?: boolean;
}): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const nextState: PetState = {
      ...state,
      ...(patch.autoZapDuplicates !== undefined
        ? { autoZapDuplicates: patch.autoZapDuplicates }
        : {}),
      ...(patch.autoSnooze72h !== undefined ? { autoSnooze72h: patch.autoSnooze72h } : {}),
    };
    await savePetState(nextState);
    return nextState;
  });
}

/**
 * Updates the user's personalized healthy tab limit goal (`5–25` tabs)
 * and refreshes the toolbar badge mood color immediately.
 */
export async function setHealthyTabLimit(limit: number): Promise<PetState> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const clamped = Number.isFinite(limit)
      ? Math.max(MIN_HEALTHY_TAB_LIMIT, Math.min(MAX_HEALTHY_TAB_LIMIT, Math.round(limit)))
      : DEFAULT_HEALTHY_TAB_LIMIT;
    const nextState: PetState = {
      ...state,
      healthyTabLimit: clamped,
    };
    await savePetState(nextState);
    await updateActionBadge(nextState.lastKnownTabCount, nextState.hp, nextState.healthyTabLimit);
    return nextState;
  });
}

/**
 * Claims a completed Daily Quest bounty, awarding Coins and XP.
 */
export async function claimDailyQuest(
  questId: string,
  now = Date.now(),
): Promise<DailyQuestClaimResult> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const activeQuests = getActiveDailyQuests(state, now);
    const targetQuest = activeQuests.quests.find((q) => q.id === questId);
    if (!targetQuest || targetQuest.claimed || targetQuest.progress < targetQuest.target) {
      return { claimed: false, state };
    }

    const updatedQuests: DailyQuestsState = {
      dateKey: activeQuests.dateKey,
      quests: activeQuests.quests.map((q) =>
        q.id === questId ? { ...q, claimed: true } : q,
      ),
    };

    const nextState: PetState = {
      ...state,
      coins: state.coins + targetQuest.rewardCoins,
      xp: state.xp + targetQuest.rewardXp,
      dailyQuests: updatedQuests,
    };

    await savePetState(nextState);
    return { claimed: true, quest: { ...targetQuest, claimed: true }, state: nextState };
  });
}

/**
 * Marks a Trophy Case achievement as claimed and awards its Coin & XP bounty once.
 */
export async function claimAchievementReward(
  achievementId: string,
  rewardCoins: number,
  rewardXp: number,
): Promise<{ claimed: boolean; state: PetState }> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    if (!achievementId || state.claimedAchievements.includes(achievementId)) {
      return { claimed: false, state };
    }
    const safeCoins = Number.isFinite(rewardCoins) ? Math.max(0, Math.floor(rewardCoins)) : 0;
    const safeXp = Number.isFinite(rewardXp) ? Math.max(0, Math.floor(rewardXp)) : 0;
    const nextState: PetState = {
      ...state,
      coins: state.coins + safeCoins,
      xp: state.xp + safeXp,
      claimedAchievements: [...state.claimedAchievements, achievementId],
    };
    await savePetState(nextState);
    return { claimed: true, state: nextState };
  });
}

/**
 * Buys an animated particle aura with Tab Coins (if not yet owned) and equips it.
 */
export async function buyOrEquipAura(
  auraId: PetAuraId,
): Promise<{
  ok: boolean;
  action: 'bought' | 'equipped' | 'insufficient';
  aura?: PetAuraDef;
  state: PetState;
}> {
  return enqueueMutation(async () => {
    const state = await loadPetState();
    const aura = PET_AURAS.find((a) => a.id === auraId);
    if (!aura) {
      return { ok: false, action: 'insufficient', state };
    }

    if (state.ownedAuras.includes(auraId) || aura.cost === 0) {
      const nextState: PetState = {
        ...state,
        activeAura: auraId,
      };
      await savePetState(nextState);
      return { ok: true, action: 'equipped', aura, state: nextState };
    }

    if (state.coins < aura.cost) {
      return { ok: false, action: 'insufficient', aura, state };
    }

    const nextState: PetState = {
      ...state,
      coins: state.coins - aura.cost,
      ownedAuras: Array.from(new Set([...state.ownedAuras, auraId])),
      activeAura: auraId,
    };
    await savePetState(nextState);
    return { ok: true, action: 'bought', aura, state: nextState };
  });
}

/**
 * Automatically zaps duplicate HTTP(S) tabs when `autoZapDuplicates` is enabled.
 * Skips internal browser pages (e.g. `chrome://newtab`) so opening blank tabs is never interrupted.
 */
export async function autoZapWebDuplicatesIfEnabled(): Promise<ZapResult | null> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, allTabs] = await Promise.all([loadPetState(), queryAllTabsSafely()]);
    if (!state.autoZapDuplicates) return null;

    const webTabs = allTabs.filter(
      (t) =>
        typeof t.url === 'string' &&
        (t.url.startsWith('http://') || t.url.startsWith('https://')),
    );
    const duplicateIds = findDuplicateTabIds(webTabs, state.tabLastActive, now);
    if (duplicateIds.length === 0) return null;

    const zappedIds = await removeTabsSafely(duplicateIds);
    if (zappedIds.length === 0) return null;

    const remainingTabs = await queryAllTabsSafely();
    const zappedCount = zappedIds.length;
    const nextHp = clampHp(state.hp + zappedCount * HP_PER_ZAPPED_DUPLICATE);
    const hpGained = nextHp - state.hp;
    const xpGained = zappedCount * XP_PER_ZAPPED_DUPLICATE;

    const closedSet = new Set(zappedIds.map(String));
    const nextTabLastActive: Record<string, number> = {};
    for (const tab of remainingTabs) {
      if (tab.id === undefined) continue;
      const key = String(tab.id);
      if (closedSet.has(key)) continue;
      nextTabLastActive[key] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, remainingTabs.length, now);
    const duplicateCount = countDuplicateTabs(remainingTabs, nextTabLastActive, now);

    let nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: state.xp + xpGained,
      coins: state.coins + zappedCount * COINS_PER_ZAPPED_DUPLICATE,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: remainingTabs.length,
      duplicateCount,
      stats: {
        ...state.stats,
        totalDuplicatesZapped: state.stats.totalDuplicatesZapped + zappedCount,
        longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
      },
    };

    if (nextState.activeBoss) {
      nextState = applyBossDamageToState(nextState, zappedCount * BOSS_DMG_ZAP_DUPE, now);
    }

    await savePetState(nextState);
    await updateActionBadge(remainingTabs.length, nextState.hp);
    return { zappedCount, hpGained, xpGained, state: nextState };
  });
}

/**
 * Automatically archives & closes eligible tabs untouched for 72h+ into Cryo-Vault
 * when `autoSnooze72h` is enabled (never touches active, pinned, or audible tabs).
 */
export async function autoSnooze72hTabsIfEnabled(): Promise<PurgeResult | null> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), queryAllTabsSafely()]);
    if (!state.autoSnooze72h) return null;

    const snoozeCandidates = getStaleTabs(tabs, state.tabLastActive, now).filter(
      (t) => t.ageMs >= AUTO_SNOOZE_THRESHOLD_MS,
    );
    if (snoozeCandidates.length === 0) return null;

    const entryByTabId = new Map<number, CryoVaultEntry>();
    const archivedEntries = snoozeCandidates.map((tab, idx) => {
      const entry = createVaultEntry(tab, now, idx);
      entryByTabId.set(tab.id, entry);
      return entry;
    });
    const preCloseCryoVault = mergeCryoVault(state.cryoVault, archivedEntries);
    await savePetState({ ...state, cryoVault: preCloseCryoVault });

    const closedIds = await removeTabsSafely(snoozeCandidates.map((t) => t.id));
    if (closedIds.length === 0) return null;

    const closedIdSet = new Set(closedIds);
    const closedEntries = snoozeCandidates
      .filter((tab) => closedIdSet.has(tab.id))
      .map((tab) => entryByTabId.get(tab.id))
      .filter((entry): entry is CryoVaultEntry => entry !== undefined);
    const nextCryoVault = mergeCryoVault(state.cryoVault, closedEntries);

    const remainingTabs = await queryAllTabsSafely();
    const closedCount = closedIds.length;
    const nextHp = clampHp(state.hp + closedCount * HP_PER_PURGED_TAB);
    const hpGained = nextHp - state.hp;
    const xpGained = closedCount * XP_PER_PURGED_TAB;

    const closedSet = new Set(closedIds.map(String));
    const nextTabLastActive: Record<string, number> = {};
    for (const tab of remainingTabs) {
      if (tab.id === undefined) continue;
      const key = String(tab.id);
      if (closedSet.has(key)) continue;
      nextTabLastActive[key] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, remainingTabs.length, now);
    const duplicateCount = countDuplicateTabs(remainingTabs, nextTabLastActive, now);

    let nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: state.xp + xpGained,
      coins: state.coins + closedCount * COINS_PER_PURGED_TAB,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: remainingTabs.length,
      duplicateCount,
      cryoVault: nextCryoVault,
      stats: {
        ...state.stats,
        totalTabsPurged: state.stats.totalTabsPurged + closedCount,
        longestStreakDays: Math.max(state.stats.longestStreakDays, streak.streakDays),
      },
    };

    if (nextState.activeBoss) {
      nextState = applyBossDamageToState(nextState, closedCount * BOSS_DMG_PURGE_STALE, now);
    }

    await savePetState(nextState);
    await updateActionBadge(remainingTabs.length, nextState.hp);
    return { closedCount, hpGained, xpGained, state: nextState };
  });
}

/**
 * Idempotently ensures the recurring 15-minute `pet-health-tick` alarm is registered.
 */
export async function ensureHealthAlarm(): Promise<void> {
  try {
    if (!chrome?.alarms) return;
    const existing = await chrome.alarms.get(ALARM_NAME);
    if (!existing) {
      await chrome.alarms.create(ALARM_NAME, {
        periodInMinutes: TICK_PERIOD_MINUTES,
      });
    }
  } catch (err) {
    console.warn('[Tab-Hoarder Tamagotchi] Failed to schedule health alarm:', err);
  }
}
