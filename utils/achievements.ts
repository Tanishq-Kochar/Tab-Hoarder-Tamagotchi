import { computeLevelInfo, type PetState } from './petEngine';

export interface AchievementDef {
  id: string;
  emoji: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardXp: number;
  check: (state: PetState) => boolean;
}

export interface EvaluatedAchievement extends AchievementDef {
  unlocked: boolean;
  claimed: boolean;
  canClaim: boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_purge',
    emoji: '🧹',
    title: 'Dust Buster',
    description: 'Purge, zap, or freeze your first tab.',
    rewardCoins: 25,
    rewardXp: 25,
    check: (s) =>
      s.stats.totalTabsPurged + s.stats.totalDuplicatesZapped + s.stats.totalTabsFrozen >= 1,
  },
  {
    id: 'dupe_hunter',
    emoji: '⚡',
    title: 'Dupe Hunter',
    description: 'Zap 10+ duplicate tabs.',
    rewardCoins: 60,
    rewardXp: 60,
    check: (s) => s.stats.totalDuplicatesZapped >= 10,
  },
  {
    id: 'organizer',
    emoji: '🗂',
    title: 'Neat Freak',
    description: 'Tidy 5+ domain tab groups.',
    rewardCoins: 50,
    rewardXp: 50,
    check: (s) => s.stats.totalDomainsTidied >= 5,
  },
  {
    id: 'session_freezer',
    emoji: '🧊',
    title: 'Cryo Master',
    description: 'Freeze 3+ Tab Workspaces.',
    rewardCoins: 75,
    rewardXp: 75,
    check: (s) => s.stats.totalWorkspacesFrozen >= 3,
  },
  {
    id: 'focus_monk',
    emoji: '🍅',
    title: 'Deep Worker',
    description: 'Complete 3+ Pomodoro Focus Sprints.',
    rewardCoins: 90,
    rewardXp: 90,
    check: (s) => s.focusCompletedCount >= 3,
  },
  {
    id: 'boss_slayer',
    emoji: '👾',
    title: 'Kaiju Slayer',
    description: 'Defeat your first Boss Battle.',
    rewardCoins: 80,
    rewardXp: 80,
    check: (s) => s.bossesDefeatedCount >= 1,
  },
  {
    id: 'pixel_artist',
    emoji: '✏️',
    title: 'Pixel Artist',
    description: 'Equip your own custom-designed Tamagotchi.',
    rewardCoins: 60,
    rewardXp: 60,
    check: (s) => s.customization.avatar === 'custom',
  },
  {
    id: 'streak_keeper',
    emoji: '🔥',
    title: 'Minimalist Monk',
    description: 'Reach a 3-day low-tab streak.',
    rewardCoins: 100,
    rewardXp: 100,
    check: (s) => Math.max(s.streakDays, s.stats.longestStreakDays) >= 3,
  },
  {
    id: 'zero_clutter',
    emoji: '⚰',
    title: 'Zero Clutter',
    description: 'Purge 25+ stale tabs total.',
    rewardCoins: 100,
    rewardXp: 100,
    check: (s) => s.stats.totalTabsPurged >= 25,
  },
  {
    id: 'dragon_tamer',
    emoji: '🐉',
    title: 'Dragon Tamer',
    description: 'Reach Level 10.',
    rewardCoins: 150,
    rewardXp: 150,
    check: (s) => computeLevelInfo(s.xp).level >= 10,
  },
];

/**
 * Evaluates all 10 Trophy Case achievements against the current `PetState`.
 */
export function evaluateAchievements(state: PetState): EvaluatedAchievement[] {
  const claimedSet = new Set(state.claimedAchievements);
  return ACHIEVEMENTS.map((def) => {
    const claimed = claimedSet.has(def.id);
    const unlocked = claimed || def.check(state);
    return {
      ...def,
      unlocked,
      claimed,
      canClaim: unlocked && !claimed,
    };
  });
}
