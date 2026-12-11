export type PetMood = 'happy' | 'sweating' | 'sick' | 'critical';

export type EvolutionStage = 'Pixel Egg' | 'Sproutling' | 'Tab Dragon';

export interface PetState {
  name: string;
  hp: number;
  xp: number;
  streakDays: number;
  lastStreakDate: string | null;
  tabLastActive: Record<string, number>;
  cornerOverlayEnabled: boolean;
  lastTick: number;
  lastKnownTabCount: number;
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
export const TICK_PERIOD_MINUTES = 15;
export const STALE_THRESHOLD_MS = 48 * 60 * 60 * 1000; // 48 hours
export const LOW_TAB_STREAK_LIMIT = 15;
export const HP_PER_PURGED_TAB = 5;
export const XP_PER_PURGED_TAB = 15;
export const OVERLAY_HP_THRESHOLD = 40;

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

export function createDefaultPetState(now = Date.now()): PetState {
  return {
    name: 'Tabby',
    hp: 100,
    xp: 0,
    streakDays: 0,
    lastStreakDate: null,
    tabLastActive: {},
    cornerOverlayEnabled: true,
    lastTick: now,
    lastKnownTabCount: 0,
  };
}

export function clampHp(hp: number): number {
  return Math.max(0, Math.min(100, Math.round(hp)));
}

export function computeMood(hp: number, openTabCount: number): PetMood {
  if (hp <= 20 || openTabCount > 40) {
    return 'critical';
  }
  if (hp <= 45 || openTabCount >= 26) {
    return 'sick';
  }
  if (hp <= 75 || openTabCount >= 11) {
    return 'sweating';
  }
  return 'happy';
}

export function computeEvolutionStage(xp: number): EvolutionStage {
  if (xp >= 500) return 'Tab Dragon';
  if (xp >= 100) return 'Sproutling';
  return 'Pixel Egg';
}

export function computeEvolutionProgress(xp: number): EvolutionProgress {
  const safeXp = Math.max(0, Math.floor(xp));
  if (safeXp >= 500) {
    return {
      stage: 'Tab Dragon',
      nextStage: null,
      currentXp: safeXp,
      stageMinXp: 500,
      nextStageXp: null,
      progressPercent: 100,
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
  if (openTabCount > LOW_TAB_STREAK_LIMIT) {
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

export function getTickDeltas(openTabCount: number): { hpDelta: number; xpDelta: number } {
  if (openTabCount <= 10) {
    return { hpDelta: 4, xpDelta: 10 };
  }
  if (openTabCount <= 25) {
    return { hpDelta: -2, xpDelta: 0 };
  }
  if (openTabCount <= 40) {
    return { hpDelta: -6, xpDelta: 0 };
  }
  return { hpDelta: -12, xpDelta: 0 };
}

export function formatTabAge(ageMs: number): string {
  const totalMinutes = Math.max(0, Math.floor(ageMs / (60 * 1000)));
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

export async function loadPetState(): Promise<PetState> {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const raw = result[STORAGE_KEY] as Partial<PetState> | undefined;
  const defaults = createDefaultPetState();

  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : defaults.name,
    hp: typeof raw.hp === 'number' && Number.isFinite(raw.hp) ? clampHp(raw.hp) : defaults.hp,
    xp: typeof raw.xp === 'number' && Number.isFinite(raw.xp) ? Math.max(0, Math.floor(raw.xp)) : defaults.xp,
    streakDays:
      typeof raw.streakDays === 'number' && Number.isFinite(raw.streakDays)
        ? Math.max(0, Math.floor(raw.streakDays))
        : defaults.streakDays,
    lastStreakDate: typeof raw.lastStreakDate === 'string' ? raw.lastStreakDate : null,
    tabLastActive:
      raw.tabLastActive && typeof raw.tabLastActive === 'object' ? { ...raw.tabLastActive } : {},
    cornerOverlayEnabled:
      typeof raw.cornerOverlayEnabled === 'boolean'
        ? raw.cornerOverlayEnabled
        : defaults.cornerOverlayEnabled,
    lastTick:
      typeof raw.lastTick === 'number' && Number.isFinite(raw.lastTick)
        ? raw.lastTick
        : defaults.lastTick,
    lastKnownTabCount:
      typeof raw.lastKnownTabCount === 'number' && Number.isFinite(raw.lastKnownTabCount)
        ? Math.max(0, Math.floor(raw.lastKnownTabCount))
        : defaults.lastKnownTabCount,
  };
}

export async function savePetState(state: PetState): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: state });
}

export async function updateActionBadge(tabCount: number, hp: number): Promise<void> {
  const mood = computeMood(hp, tabCount);
  const badgeText = tabCount > 999 ? '999+' : String(tabCount);

  await Promise.all([
    chrome.action.setBadgeText({ text: badgeText }),
    chrome.action.setBadgeBackgroundColor({ color: MOOD_COLORS[mood] }),
  ]);

  if (typeof chrome.action.setBadgeTextColor === 'function') {
    try {
      await chrome.action.setBadgeTextColor({ color: '#ffffff' });
    } catch {
      // Ignore on browsers that do not support setBadgeTextColor
    }
  }
}

export async function syncTabsAndBadge(
  options: { touchedTabId?: number; removedTabId?: number } = {},
): Promise<{ state: PetState; tabs: chrome.tabs.Tab[] }> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), chrome.tabs.query({})]);

    const nextTabLastActive: Record<string, number> = {};
    for (const tab of tabs) {
      if (tab.id === undefined) continue;
      if (options.removedTabId !== undefined && tab.id === options.removedTabId) continue;

      const key = String(tab.id);
      if (options.touchedTabId === tab.id || tab.active) {
        nextTabLastActive[key] = now;
      } else {
        nextTabLastActive[key] = resolveTabLastActive(tab, state.tabLastActive, now);
      }
    }

    const openTabCount = tabs.length;
    const streak = updateStreakForTabCount(state, openTabCount, now);

    const nextState: PetState = {
      ...state,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: openTabCount,
    };

    await savePetState(nextState);
    await updateActionBadge(openTabCount, nextState.hp);

    return { state: nextState, tabs };
  });
}

export async function runHealthTick(): Promise<PetState> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), chrome.tabs.query({})]);
    const openTabCount = tabs.length;

    const { hpDelta, xpDelta } = getTickDeltas(openTabCount);
    const nextHp = clampHp(state.hp + hpDelta);
    const nextXp = Math.max(0, state.xp + xpDelta);
    const streak = updateStreakForTabCount(state, openTabCount, now);

    const nextTabLastActive: Record<string, number> = {};
    for (const tab of tabs) {
      if (tab.id === undefined) continue;
      const key = String(tab.id);
      nextTabLastActive[key] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: nextXp,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastTick: now,
      lastKnownTabCount: openTabCount,
    };

    await savePetState(nextState);
    await updateActionBadge(openTabCount, nextState.hp);
    return nextState;
  });
}

export async function purgeStaleTabs(): Promise<PurgeResult> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), chrome.tabs.query({})]);
    const staleTabs = getStaleTabs(tabs, state.tabLastActive, now);

    if (staleTabs.length === 0) {
      return { closedCount: 0, hpGained: 0, xpGained: 0, state };
    }

    const idsToClose = staleTabs.map((t) => t.id);
    await chrome.tabs.remove(idsToClose);

    const remainingTabs = await chrome.tabs.query({});
    const closedCount = idsToClose.length;
    const rawHpGain = closedCount * HP_PER_PURGED_TAB;
    const nextHp = clampHp(state.hp + rawHpGain);
    const hpGained = nextHp - state.hp;
    const xpGained = closedCount * XP_PER_PURGED_TAB;
    const nextXp = state.xp + xpGained;

    const closedSet = new Set(idsToClose.map(String));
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
    const nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: nextXp,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: remainingTabs.length,
    };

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

export async function closeSingleStaleTab(tabId: number): Promise<PurgeResult> {
  return enqueueMutation(async () => {
    const now = Date.now();
    const [state, tabs] = await Promise.all([loadPetState(), chrome.tabs.query({})]);
    const targetTab = tabs.find((t) => t.id === tabId);
    const wasStale = targetTab ? isEligibleStaleTab(targetTab, state.tabLastActive, now) : false;

    try {
      await chrome.tabs.remove(tabId);
    } catch {
      // Tab may already have been closed
    }

    const remainingTabs = await chrome.tabs.query({});
    const nextHp = wasStale ? clampHp(state.hp + HP_PER_PURGED_TAB) : state.hp;
    const hpGained = nextHp - state.hp;
    const xpGained = wasStale ? XP_PER_PURGED_TAB : 0;
    const nextXp = state.xp + xpGained;

    const nextTabLastActive: Record<string, number> = {};
    for (const tab of remainingTabs) {
      if (tab.id === undefined || tab.id === tabId) continue;
      nextTabLastActive[String(tab.id)] = tab.active
        ? now
        : resolveTabLastActive(tab, state.tabLastActive, now);
    }

    const streak = updateStreakForTabCount(state, remainingTabs.length, now);
    const nextState: PetState = {
      ...state,
      hp: nextHp,
      xp: nextXp,
      ...streak,
      tabLastActive: nextTabLastActive,
      lastKnownTabCount: remainingTabs.length,
    };

    await savePetState(nextState);
    await updateActionBadge(remainingTabs.length, nextState.hp);

    return {
      closedCount: targetTab ? 1 : 0,
      hpGained,
      xpGained,
      state: nextState,
    };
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

export async function ensureHealthAlarm(): Promise<void> {
  const existing = await chrome.alarms.get(ALARM_NAME);
  if (!existing) {
    await chrome.alarms.create(ALARM_NAME, {
      periodInMinutes: TICK_PERIOD_MINUTES,
    });
  }
}
