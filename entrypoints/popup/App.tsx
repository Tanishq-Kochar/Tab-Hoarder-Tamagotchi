import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PetSprite, type FeedBurstEvent } from '../../components/PetSprite';
import { CustomPetDesigner } from '../../components/CustomPetDesigner';
import { BossSprite } from '../../components/BossSprite';
import {
  BOSS_DMG_CLOSE_TAB,
  BOSS_DMG_PURGE_STALE,
  BOSS_DMG_TIDY_DOMAIN,
  BOSS_DMG_ZAP_DUPE,
  CUSTOM_DESIGNER_MIN_LEVEL,
  DAILY_REWARD_TIERS,
  FOCUS_PRESETS,
  HP_POTION_HEAL,
  MAX_HEALTHY_TAB_LIMIT,
  MIN_HEALTHY_TAB_LIMIT,
  MOOD_COLORS,
  MOOD_LABELS,
  PET_ACCESSORIES,
  PET_AURAS,
  PET_AVATARS,
  PET_PALETTES,
  PET_THEMES,
  SHOP_ITEMS,
  STORAGE_KEY,
  buyOrEquipAura,
  buyShopItem,
  cancelFocusSession,
  claimAchievementReward,
  claimDailyQuest,
  claimDailyReward,
  closeSingleStaleTab,
  completeFocusSession,
  computeEvolutionProgress,
  computeEvolutionStage,
  computeLevelInfo,
  computeMood,
  createDefaultPetState,
  estimateRamSavedMb,
  formatLocalDateKey,
  formatRamSaved,
  formatTabAge,
  getActiveDailyQuests,
  getDailyRewardStatus,
  getOldestUntouchedTab,
  getStaleTabs,
  isPetSleeping,
  loadPetState,
  purgeStaleTabs,
  saveCustomSprite,
  setAutomationRules,
  setCornerOverlayEnabled,
  setHealthyTabLimit,
  setSleepMode,
  setSoundEnabled,
  startFocusSession,
  summonBossBattle,
  syncTabsAndBadge,
  updatePetCustomization,
  useHpPowerUp,
  type CryoVaultEntry,
  type FreezeWorkspaceResult,
  type GroupByDomainResult,
  type PetAccessoryId,
  type PetAuraId,
  type PetAvatarId,
  type PetPaletteId,
  type PetState,
  type PetThemeId,
  type RestoreWorkspaceResult,
  type ReviveResult,
  type ShopItemId,
  type StaleTabInfo,
  type TabWorkspace,
  type ZapResult,
} from '../../utils/petEngine';
import { playEvolutionFanfare, playFeedChime, playLaserZap } from '../../utils/sfx';
import {
  HEAL_ACTIONS,
  SITUATION_PLAYBOOK,
  TICK_RULES,
  type GuideItem,
} from '../../utils/guideContent';
import { getSiteReaction } from '../../utils/siteReactions';
import { evaluateAchievements, type EvaluatedAchievement } from '../../utils/achievements';

interface SegmentedBarProps {
  label: string;
  valueText: string;
  percent: number;
  fillColor: string;
}

const SegmentedBar: React.FC<SegmentedBarProps> = ({
  label,
  valueText,
  percent,
  fillColor,
}) => {
  const filledSegments = Math.round((Math.max(0, Math.min(100, percent)) / 100) * 10);

  return (
    <div className="bar-group">
      <div className="bar-header">
        <span>{label}</span>
        <span>{valueText}</span>
      </div>
      <div
        className="segmented-track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {Array.from({ length: 10 }, (_, idx) => {
          const isFilled = idx < filledSegments;
          return (
            <div
              key={idx}
              className={`segment ${isFilled ? 'segment-filled' : ''}`}
              style={isFilled ? { backgroundColor: fillColor } : undefined}
            />
          );
        })}
      </div>
    </div>
  );
};

/**
 * Extracts a display-friendly hostname (without leading `www.`) or scheme from a URL.
 */
function extractDomain(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, '') || parsed.protocol.replace(/:$/, '');
  } catch {
    return rawUrl;
  }
}

/**
 * Escapes brackets and newlines so tab titles render safely inside Markdown links.
 */
function escapeMarkdownTitle(title: string): string {
  return title.replace(/[\[\]]/g, '\\$&').replace(/\r?\n/g, ' ').trim();
}

/**
 * Sends a typed runtime message to the MV3 background service worker and rejects cleanly
 * if the extension runtime is unavailable or reports `chrome.runtime.lastError`.
 */
function sendRuntimeMessage<T>(payload: Record<string, unknown>): Promise<T> {
  return new Promise((resolve, reject) => {
    if (!chrome?.runtime?.sendMessage) {
      reject(new Error('Extension runtime is unavailable'));
      return;
    }

    try {
      chrome.runtime.sendMessage(payload, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve(response as T);
      });
    } catch (err) {
      reject(err instanceof Error ? err : new Error(String(err)));
    }
  });
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [petState, setPetState] = useState<PetState>(() => createDefaultPetState());
  const [tabCount, setTabCount] = useState<number>(0);
  const [staleTabs, setStaleTabs] = useState<StaleTabInfo[]>([]);
  const [oldestTab, setOldestTab] = useState<StaleTabInfo | null>(null);
  const [activeTabUrl, setActiveTabUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isPurging, setIsPurging] = useState(false);
  const [isZapping, setIsZapping] = useState(false);
  const [isTidying, setIsTidying] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [workspacesOpen, setWorkspacesOpen] = useState(false);
  const [workspaceNameDraft, setWorkspaceNameDraft] = useState('');
  const [isFreezing, setIsFreezing] = useState(false);
  const [activePanel, setActivePanel] = useState<
    'hud' | 'guide' | 'customize' | 'designer' | 'shop' | 'stats'
  >('hud');
  const [nameDraft, setNameDraft] = useState('Tabby');
  const [feedBurst, setFeedBurst] = useState<FeedBurstEvent | null>(null);
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const toastTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  const triggerFeedBurst = useCallback((hpGained: number, xpGained: number) => {
    const label = hpGained > 0 ? `+${hpGained} HP` : `+${xpGained} XP`;
    setFeedBurst({ id: Date.now() + Math.random(), label });
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      setFeedBurst(null);
      burstTimerRef.current = null;
    }, 1150);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  const refreshView = useCallback(async (shouldSync = false) => {
    try {
      const now = Date.now();
      let state: PetState;
      let tabs: chrome.tabs.Tab[];

      if (shouldSync) {
        const synced = await syncTabsAndBadge();
        state = synced.state;
        tabs = synced.tabs;
      } else {
        [state, tabs] = await Promise.all([
          loadPetState(),
          chrome?.tabs?.query ? chrome.tabs.query({}) : Promise.resolve([]),
        ]);
      }

      setPetState(state);
      setNameDraft(state.name);
      setTabCount(tabs.length);
      setStaleTabs(getStaleTabs(tabs, state.tabLastActive, now));
      setOldestTab(getOldestUntouchedTab(tabs, state.tabLastActive, now));
      const activeTab = tabs.find((t) => t.active && t.url);
      setActiveTabUrl(activeTab?.url ?? null);
    } catch {
      // Keep last known UI state if Chrome APIs transiently fail
    }
  }, []);

  useEffect(() => {
    void refreshView(true);

    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName === 'local' && changes[STORAGE_KEY]) {
        void refreshView(false);
      }
    };

    const handleTabEvent = () => {
      void refreshView(false);
    };

    try {
      chrome.storage?.onChanged?.addListener(handleStorageChange);
      chrome.tabs?.onCreated?.addListener(handleTabEvent);
      chrome.tabs?.onRemoved?.addListener(handleTabEvent);
      chrome.tabs?.onActivated?.addListener(handleTabEvent);
    } catch {
      // Ignore if extension context is unavailable
    }

    return () => {
      try {
        chrome.storage?.onChanged?.removeListener(handleStorageChange);
        chrome.tabs?.onCreated?.removeListener(handleTabEvent);
        chrome.tabs?.onRemoved?.removeListener(handleTabEvent);
        chrome.tabs?.onActivated?.removeListener(handleTabEvent);
      } catch {
        // Ignore cleanup errors on invalidated context
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, [refreshView]);

  const handlePurgeAll = async () => {
    if (isPurging) return;
    setIsPurging(true);
    try {
      const prevStage = computeEvolutionStage(petState.xp);
      const result = await purgeStaleTabs();
      await refreshView(false);

      if (result.closedCount === 0) {
        showToast('No 48h+ stale tabs to purge right now!');
      } else {
        triggerFeedBurst(result.hpGained, result.xpGained);
        const nextStage = computeEvolutionStage(result.state.xp);
        if (nextStage !== prevStage) {
          playEvolutionFanfare(result.state.soundEnabled);
          showToast(
            `Evolved into ${nextStage}! Archived ${result.closedCount} tab${result.closedCount === 1 ? '' : 's'} (+${result.hpGained} HP, +${result.xpGained} XP)`,
          );
        } else {
          playFeedChime(result.state.soundEnabled);
          showToast(
            `Purged & vaulted ${result.closedCount} tab${result.closedCount === 1 ? '' : 's'}! +${result.hpGained} HP, +${result.xpGained} XP`,
          );
        }
      }
    } catch {
      showToast('Could not purge tabs right now. Try again!');
    } finally {
      setIsPurging(false);
    }
  };

  const handleZapDuplicates = async () => {
    if (isZapping) return;
    setIsZapping(true);
    try {
      const prevStage = computeEvolutionStage(petState.xp);
      const response = await sendRuntimeMessage<{ ok: boolean; result?: ZapResult }>({
        type: 'ZAP_DUPLICATES',
      });
      await refreshView(false);

      const result = response?.result;
      if (!response?.ok || !result || result.zappedCount === 0) {
        showToast('No duplicate tabs left to zap!');
        return;
      }

      const nextStage = computeEvolutionStage(result.state.xp);
      triggerFeedBurst(result.hpGained, result.xpGained);
      playLaserZap(result.state.soundEnabled);
      if (nextStage !== prevStage) {
        window.setTimeout(() => playEvolutionFanfare(result.state.soundEnabled), 180);
        showToast(
          `Zapped ${result.zappedCount} dupes & evolved into ${nextStage}! (+${result.hpGained} HP, +${result.xpGained} XP)`,
        );
      } else {
        showToast(
          `Zapped ${result.zappedCount} duplicate${result.zappedCount === 1 ? '' : 's'}! +${result.hpGained} HP, +${result.xpGained} XP`,
        );
      }
    } catch {
      showToast('Could not zap duplicates right now. Try again!');
    } finally {
      setIsZapping(false);
    }
  };

  const handleTidyByDomain = async () => {
    if (isTidying) return;
    setIsTidying(true);
    try {
      const prevStage = computeEvolutionStage(petState.xp);
      const response = await sendRuntimeMessage<{ ok: boolean; result?: GroupByDomainResult }>({
        type: 'GROUP_TABS_BY_DOMAIN',
      });
      await refreshView(false);

      const result = response?.result;
      if (!response?.ok || !result || result.groupsCreated === 0) {
        showToast('No domains with 2+ unpinned tabs to group.');
        return;
      }

      triggerFeedBurst(result.hpGained, result.xpGained);
      const nextStage = computeEvolutionStage(result.state.xp);
      if (nextStage !== prevStage) {
        playEvolutionFanfare(result.state.soundEnabled);
        showToast(
          `Grouped ${result.tabsGrouped} tabs & evolved into ${nextStage}! (+${result.hpGained} HP, +${result.xpGained} XP)`,
        );
      } else {
        playFeedChime(result.state.soundEnabled);
        showToast(
          `Grouped ${result.tabsGrouped} tabs into ${result.groupsCreated} domain${result.groupsCreated === 1 ? '' : 's'}! +${result.hpGained} HP, +${result.xpGained} XP`,
        );
      }
    } catch {
      showToast('Could not group tabs by domain right now.');
    } finally {
      setIsTidying(false);
    }
  };

  const handleCloseSingle = async (tab: StaleTabInfo) => {
    try {
      const prevStage = computeEvolutionStage(petState.xp);
      const result = await closeSingleStaleTab(tab.id);
      await refreshView(false);
      if (result.xpGained > 0) {
        triggerFeedBurst(result.hpGained, result.xpGained);
        const nextStage = computeEvolutionStage(result.state.xp);
        if (nextStage !== prevStage) {
          playEvolutionFanfare(result.state.soundEnabled);
          showToast(`Evolved into ${nextStage}! +${result.hpGained} HP, +${result.xpGained} XP`);
        } else {
          playFeedChime(result.state.soundEnabled);
          showToast(`Fed ${petState.name} & vaulted! +${result.hpGained} HP, +${result.xpGained} XP`);
        }
      }
    } catch {
      showToast('Could not close that tab right now. Try again!');
    }
  };

  const handleReviveVaultTab = async (entry: CryoVaultEntry) => {
    try {
      const response = await sendRuntimeMessage<{ ok: boolean; result?: ReviveResult }>({
        type: 'REVIVE_VAULT_TAB',
        id: entry.id,
        url: entry.url,
      });
      await refreshView(false);
      if (response?.ok && response.result?.revived) {
        const displayTitle = (entry.title || entry.url).slice(0, 24);
        showToast(`Revived "${displayTitle}" in background tab!`);
      } else {
        showToast('Could not reopen that archived tab URL.');
      }
    } catch {
      showToast('Could not revive tab right now.');
    }
  };

  const handleClearVault = async () => {
    try {
      await sendRuntimeMessage<{ ok: boolean; state?: PetState }>({
        type: 'CLEAR_VAULT',
      });
      await refreshView(false);
      showToast('Cryo-Vault cleared.');
    } catch {
      showToast('Could not clear Cryo-Vault.');
    }
  };

  const handleFreezeWorkspace = async () => {
    if (isFreezing) return;
    setIsFreezing(true);
    try {
      const response = await sendRuntimeMessage<{
        ok: boolean;
        result?: FreezeWorkspaceResult;
      }>({
        type: 'FREEZE_WORKSPACE',
        name: workspaceNameDraft.trim() || undefined,
        closeTabs: true,
      });
      await refreshView(false);
      const result = response?.result;
      if (!response?.ok || !result || !result.frozen) {
        showToast('No unpinned web tabs in this window to freeze.');
        return;
      }
      setWorkspaceNameDraft('');
      triggerFeedBurst(result.hpGained, result.xpGained);
      playFeedChime(result.state.soundEnabled);
      showToast(
        `🧊 Froze "${result.workspace?.name}" (${result.closedCount} tabs)! +${result.hpGained} HP, +${result.xpGained} XP, +${result.coinsGained} 🪙`,
      );
    } catch {
      showToast('Could not freeze workspace right now.');
    } finally {
      setIsFreezing(false);
    }
  };

  const handleRestoreWorkspace = async (workspace: TabWorkspace) => {
    try {
      const response = await sendRuntimeMessage<{
        ok: boolean;
        result?: RestoreWorkspaceResult;
      }>({
        type: 'RESTORE_WORKSPACE',
        id: workspace.id,
      });
      if (response?.ok && response.result?.restored) {
        playFeedChime(petState.soundEnabled);
        showToast(
          `🧊 Restored "${workspace.name}" (${response.result.openedCount} tabs opened)!`,
        );
      } else {
        showToast('Could not restore workspace tabs.');
      }
    } catch {
      showToast('Could not restore workspace right now.');
    }
  };

  const handleDeleteWorkspace = async (workspace: TabWorkspace) => {
    try {
      await sendRuntimeMessage<{ ok: boolean; state?: PetState }>({
        type: 'DELETE_WORKSPACE',
        id: workspace.id,
      });
      await refreshView(false);
      showToast(`Deleted workspace "${workspace.name}".`);
    } catch {
      showToast('Could not delete workspace.');
    }
  };

  const handleExportMarkdown = () => {
    if (petState.cryoVault.length === 0) return;

    try {
      const dateKey = formatLocalDateKey(Date.now());
      const lines = [
        `# Tab-Hoarder Tamagotchi — Cryo-Vault (${dateKey})`,
        '',
        ...petState.cryoVault.map((entry) => {
          const safeTitle = escapeMarkdownTitle(entry.title || entry.url);
          return `- [ ] [${safeTitle}](${entry.url})`;
        }),
        '',
      ];

      const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = `tabby-cryo-vault-${dateKey}.md`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      showToast(`Exported ${petState.cryoVault.length} Cryo-Vault links to .md!`);
    } catch {
      showToast('Could not export Cryo-Vault right now.');
    }
  };

  const handleToggleOverlay = async () => {
    try {
      const nextEnabled = !petState.cornerOverlayEnabled;
      const updated = await setCornerOverlayEnabled(nextEnabled);
      setPetState(updated);
    } catch {
      showToast('Could not update overlay setting.');
    }
  };

  const handleToggleAutoRule = async (rule: 'autoZapDuplicates' | 'autoSnooze72h') => {
    try {
      const nextVal = !petState[rule];
      const updated = await setAutomationRules({ [rule]: nextVal });
      setPetState(updated);
      showToast(
        rule === 'autoZapDuplicates'
          ? nextVal
            ? '⚡ Auto-Zap Duplicates enabled!'
            : 'Auto-Zap Duplicates turned off.'
          : nextVal
            ? '💤 Auto-Snooze 72h+ enabled (archives to Cryo-Vault)!'
            : 'Auto-Snooze 72h+ turned off.',
      );
    } catch {
      showToast('Could not update automation rule.');
    }
  };

  const handleTabLimitChange = async (nextLimit: number) => {
    try {
      const updated = await setHealthyTabLimit(nextLimit);
      setPetState(updated);
    } catch {
      showToast('Could not update tab limit goal.');
    }
  };

  const handleToggleSound = async () => {
    try {
      const nextEnabled = !petState.soundEnabled;
      const updated = await setSoundEnabled(nextEnabled);
      setPetState(updated);
      if (nextEnabled) {
        playFeedChime(true);
      }
    } catch {
      showToast('Could not update sound setting.');
    }
  };

  const handleCustomize = async (patch: {
    name?: string;
    avatar?: PetAvatarId;
    accessory?: PetAccessoryId;
    palette?: PetPaletteId;
    theme?: PetThemeId;
  }) => {
    try {
      const updated = await updatePetCustomization(patch);
      setPetState(updated);
      setNameDraft(updated.name);
      playFeedChime(updated.soundEnabled);
      if (patch.name !== undefined) {
        showToast(`Renamed your pet to "${updated.name}"!`);
      }
    } catch {
      showToast('Could not save customization.');
    }
  };

  const handleSaveCustomDesign = async (cells: string[]) => {
    try {
      const updated = await saveCustomSprite(cells, true);
      setPetState(updated);
      playEvolutionFanfare(updated.soundEnabled);
      setActivePanel('hud');
      showToast('Custom Tamagotchi saved & equipped! ✏️');
    } catch {
      showToast('Could not save custom design.');
    }
  };

  const handleClaimDaily = async () => {
    try {
      const result = await claimDailyReward();
      setPetState(result.state);
      if (result.claimed && result.tier) {
        triggerFeedBurst(0, result.tier.xp || result.tier.coins);
        playEvolutionFanfare(result.state.soundEnabled);
        showToast(`Day ${result.tier.day} Prize Claimed: ${result.tier.label}! 🎁`);
      } else {
        showToast('Today’s Daily Prize is already claimed — come back tomorrow!');
      }
    } catch {
      showToast('Could not claim Daily Prize right now.');
    }
  };

  const handleClaimQuest = async (questId: string) => {
    try {
      const prevLevel = computeLevelInfo(petState.xp).level;
      const result = await claimDailyQuest(questId);
      setPetState(result.state);
      if (result.claimed && result.quest) {
        const nextLevel = computeLevelInfo(result.state.xp).level;
        triggerFeedBurst(0, result.quest.rewardXp);
        if (nextLevel > prevLevel) {
          playEvolutionFanfare(result.state.soundEnabled);
          showToast(
            `📜 Quest Complete & Lv.${nextLevel}! +${result.quest.rewardCoins} 🪙, +${result.quest.rewardXp} XP!`,
          );
        } else {
          playFeedChime(result.state.soundEnabled);
          showToast(
            `📜 Claimed "${result.quest.title}": +${result.quest.rewardCoins} 🪙, +${result.quest.rewardXp} XP!`,
          );
        }
      }
    } catch {
      showToast('Could not claim quest right now.');
    }
  };

  const handleClaimAchievement = async (badge: EvaluatedAchievement) => {
    try {
      const prevLevel = computeLevelInfo(petState.xp).level;
      const result = await claimAchievementReward(badge.id, badge.rewardCoins, badge.rewardXp);
      setPetState(result.state);
      if (result.claimed) {
        const nextLevel = computeLevelInfo(result.state.xp).level;
        triggerFeedBurst(0, badge.rewardXp);
        if (nextLevel > prevLevel) {
          playEvolutionFanfare(result.state.soundEnabled);
          showToast(
            `🏆 ${badge.title} & Lv.${nextLevel}! +${badge.rewardCoins} 🪙, +${badge.rewardXp} XP!`,
          );
        } else {
          playEvolutionFanfare(result.state.soundEnabled);
          showToast(`🏆 Trophy Claimed: ${badge.title} (+${badge.rewardCoins} 🪙, +${badge.rewardXp} XP)!`);
        }
      }
    } catch {
      showToast('Could not claim trophy right now.');
    }
  };

  const handleBuyItem = async (itemId: ShopItemId) => {
    try {
      const prevLevel = computeLevelInfo(petState.xp).level;
      const result = await buyShopItem(itemId);
      setPetState(result.state);
      if (!result.purchased) {
        showToast(result.reason ?? 'Could not buy item.');
        return;
      }
      const nextLevel = computeLevelInfo(result.state.xp).level;
      if (nextLevel > prevLevel) {
        playEvolutionFanfare(result.state.soundEnabled);
        showToast(`Bought ${result.item?.name}! Leveled up to Lv.${nextLevel}! 🎉`);
      } else {
        playFeedChime(result.state.soundEnabled);
        showToast(`Bought ${result.item?.emoji} ${result.item?.name}!`);
      }
    } catch {
      showToast('Shop purchase failed.');
    }
  };

  const handleBuyOrEquipAura = async (auraId: PetAuraId) => {
    try {
      const result = await buyOrEquipAura(auraId);
      setPetState(result.state);
      if (!result.ok) {
        showToast(
          result.aura
            ? `Need ${result.aura.cost - result.state.coins} more 🪙 for ${result.aura.label}!`
            : 'Not enough coins!',
        );
        return;
      }
      if (result.action === 'bought') {
        playEvolutionFanfare(result.state.soundEnabled);
        showToast(`✨ Unlocked & equipped ${result.aura?.emoji} ${result.aura?.label}!`);
      } else {
        playFeedChime(result.state.soundEnabled);
        showToast(`Equipped ${result.aura?.emoji} ${result.aura?.label}!`);
      }
    } catch {
      showToast('Could not update aura.');
    }
  };

  useEffect(() => {
    if (!petState.focusSession) return;
    const tick = () => {
      const current = Date.now();
      setNowTs(current);
      if (petState.focusSession && current >= petState.focusSession.endsAt) {
        void completeFocusSession(current).then((res) => {
          if (res.completed) {
            setPetState(res.state);
            triggerFeedBurst(res.hpGained, res.xpGained);
            playEvolutionFanfare(res.state.soundEnabled);
            showToast(
              `🍅 Focus Complete! +${res.coinsGained} 🪙, +${res.xpGained} XP${res.cleanBonus ? ' (Clean +25%!)' : ''}`,
            );
          }
        });
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [petState.focusSession, showToast, triggerFeedBurst]);

  const handleStartFocus = async (minutes: number) => {
    try {
      const updated = await startFocusSession(minutes);
      setPetState(updated);
      setNowTs(Date.now());
      playFeedChime(updated.soundEnabled);
      showToast(`🍅 ${minutes}m Focus Sprint started! Keep tabs steady for +25% bonus!`);
    } catch {
      showToast('Could not start Focus Sprint.');
    }
  };

  const handleCancelFocus = async () => {
    try {
      const updated = await cancelFocusSession();
      setPetState(updated);
      showToast('Focus Sprint stopped.');
    } catch {
      showToast('Could not stop Focus Sprint.');
    }
  };

  const handleSummonBoss = async () => {
    try {
      const updated = await summonBossBattle();
      setPetState(updated);
      if (updated.activeBoss) {
        playLaserZap(updated.soundEnabled);
        showToast(`👾 ${updated.activeBoss.name} appeared! Close/Zap/Purge/Tidy to deal damage!`);
      }
    } catch {
      showToast('Could not summon boss right now.');
    }
  };

  const handleToggleSleep = async () => {
    try {
      const currentlySleeping = isPetSleeping(petState);
      const updated = await setSleepMode(currentlySleeping ? 'awake' : 'sleeping');
      setPetState(updated);
      showToast(
        currentlySleeping
          ? `☀️ Good morning! ${updated.name} woke up!`
          : `💤 Tucked ${updated.name} in! HP drain is halved while resting.`,
      );
    } catch {
      showToast('Could not update sleep mode.');
    }
  };

  const handleUsePowerUp = async (kind: 'potion' | 'elixir') => {
    try {
      const result = await useHpPowerUp(kind);
      setPetState(result.state);
      if (!result.used) {
        showToast(result.reason ?? 'Could not use power-up.');
        return;
      }
      triggerFeedBurst(result.hpGained, 0);
      playFeedChime(result.state.soundEnabled);
      showToast(
        kind === 'elixir'
          ? `Used 💖 Full Elixir! Restored +${result.hpGained} HP!`
          : `Used 🧪 HP Potion! Restored +${result.hpGained} HP!`,
      );
    } catch {
      showToast('Could not use power-up right now.');
    }
  };

  const handlePetHeadpat = () => {
    const reactions = [
      `${petState.name} purrs happily! ♥`,
      `Hehe, that tickles! ♥`,
      `${petState.name} loves the headpats!`,
      `Best tab buddy ever! ♥`,
    ];
    const line = reactions[Math.floor(Math.random() * reactions.length)] ?? reactions[0]!;
    setFeedBurst({ id: Date.now() + Math.random(), label: '♥ PAT!' });
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      setFeedBurst(null);
      burstTimerRef.current = null;
    }, 1150);
    playFeedChime(petState.soundEnabled);
    showToast(line);
  };

  const mood = computeMood(petState.hp, tabCount, petState.healthyTabLimit);
  const moodColor = MOOD_COLORS[mood];
  const sleeping = isPetSleeping(petState);
  const siteReaction = getSiteReaction(activeTabUrl, {
    isFocusing: Boolean(petState.focusSession),
  });
  const evolution = computeEvolutionProgress(petState.xp);
  const levelInfo = computeLevelInfo(petState.xp);
  const dailyStatus = getDailyRewardStatus(petState);
  const activeQuests = getActiveDailyQuests(petState);
  const claimableQuests = activeQuests.quests.filter(
    (q) => !q.claimed && q.progress >= q.target,
  );
  const hasShopAlert = dailyStatus.canClaim || claimableQuests.length > 0;
  const achievements = evaluateAchievements(petState);
  const claimableAchievements = achievements.filter((a) => a.canClaim);
  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;
  const ramSavedMb = estimateRamSavedMb(petState.stats);
  const totalClearedTabs =
    petState.stats.totalTabsPurged +
    petState.stats.totalDuplicatesZapped +
    petState.stats.totalTabsFrozen;
  const topGraveyard = staleTabs.slice(0, 5);
  const activeTheme =
    PET_THEMES.find((t) => t.id === petState.customization.theme) ?? PET_THEMES[0]!;

  const xpLabelText =
    evolution.nextStageXp !== null
      ? `${evolution.currentXp} / ${evolution.nextStageXp} XP`
      : `${evolution.currentXp} XP (MAX)`;

  return (
    <main className="hud-shell">
      <header className="hud-header">
        <div className="hud-header-top">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
            <span className="pet-name">{petState.name}</span>
            <button
              type="button"
              className="rename-inline-btn"
              onClick={() => setActivePanel('customize')}
              title="Rename your pet & customize"
              aria-label="Rename your pet"
            >
              ✎
            </button>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <span className="level-badge">LV.{levelInfo.level}</span>
            <span className="stage-badge">{evolution.stage}</span>
          </div>
        </div>
        <div className="hud-stats-row">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <span className="stat-chip stat-chip-xp">★ {petState.xp}</span>
            <span className="stat-chip stat-chip-coins" title="Tab Coins — spend in 🛒 Shop">
              🪙 {petState.coins}
            </span>
            <span
              className="stat-chip stat-chip-streak"
              title="Consecutive days keeping open tabs at 15 or fewer"
            >
              🔥{petState.streakDays}d
            </span>
          </div>
          <div className="hud-stats-right">
            <button
              type="button"
              className={`guide-toggle-btn ${sleeping ? 'guide-active' : ''}`}
              onClick={() => void handleToggleSleep()}
              aria-label={sleeping ? 'Wake up pet' : 'Put pet to sleep (Night Mode)'}
              aria-pressed={sleeping}
              title={
                sleeping
                  ? 'Sleeping (50% less HP drain) — click to wake up ☀️'
                  : 'Tuck in for Sleep / Night Mode 🌙 (auto 11 PM–7 AM)'
              }
            >
              {sleeping ? '☀️' : '🌙'}
            </button>
            <button
              type="button"
              className={`guide-toggle-btn ${activePanel === 'shop' ? 'guide-active' : ''} ${hasShopAlert ? 'shop-notify-btn' : ''}`}
              onClick={() => setActivePanel((prev) => (prev === 'shop' ? 'hud' : 'shop'))}
              aria-label={activePanel === 'shop' ? 'Close Shop, Quests & Daily Prizes' : 'Open Shop, Quests & Daily Prizes'}
              aria-pressed={activePanel === 'shop'}
              title={
                hasShopAlert
                  ? 'Daily Prize / Quest Ready! + Shop & Power-Ups'
                  : 'Shop, Daily Quests & Power-Ups'
              }
            >
              {hasShopAlert ? '🎁' : '🛒'}
            </button>
            <button
              type="button"
              className={`guide-toggle-btn ${activePanel === 'stats' ? 'guide-active' : ''} ${claimableAchievements.length > 0 ? 'shop-notify-btn' : ''}`}
              onClick={() => setActivePanel((prev) => (prev === 'stats' ? 'hud' : 'stats'))}
              aria-label={
                activePanel === 'stats' ? 'Close Tab Hygiene Stats' : 'Open Tab Hygiene Stats'
              }
              aria-pressed={activePanel === 'stats'}
              title={
                claimableAchievements.length > 0
                  ? `${claimableAchievements.length} Trophy Ready! + Stats & RAM Saved`
                  : 'Tab Hygiene Analytics & Trophy Case'
              }
            >
              {claimableAchievements.length > 0 ? '🏆' : '📊'}
            </button>
            <button
              type="button"
              className={`guide-toggle-btn ${activePanel === 'customize' ? 'guide-active' : ''}`}
              onClick={() =>
                setActivePanel((prev) => (prev === 'customize' ? 'hud' : 'customize'))
              }
              aria-label={
                activePanel === 'customize'
                  ? 'Close Customization Studio'
                  : 'Open Customization Studio'
              }
              aria-pressed={activePanel === 'customize'}
              title={
                activePanel === 'customize'
                  ? 'Back to HUD'
                  : 'Customize Avatar, Hats, Skins & Theme'
              }
            >
              🎨
            </button>
            <button
              type="button"
              className={`guide-toggle-btn ${activePanel === 'guide' ? 'guide-active' : ''}`}
              onClick={() => setActivePanel((prev) => (prev === 'guide' ? 'hud' : 'guide'))}
              aria-label={
                activePanel === 'guide' ? 'Close Tabby Care Guide' : 'Open Tabby Care Guide'
              }
              aria-pressed={activePanel === 'guide'}
              title={activePanel === 'guide' ? 'Back to HUD' : 'How Tabby Works (Care Guide)'}
            >
              {activePanel === 'guide' ? '✕' : '?'}
            </button>
            <button
              type="button"
              className={`sfx-toggle-btn ${petState.soundEnabled ? '' : 'sfx-muted'}`}
              onClick={() => void handleToggleSound()}
              aria-label={petState.soundEnabled ? 'Mute 8-bit sound effects' : 'Unmute 8-bit sound effects'}
              aria-pressed={petState.soundEnabled}
              title={petState.soundEnabled ? 'SFX: ON (click to mute)' : 'SFX: MUTED (click to unmute)'}
            >
              {petState.soundEnabled ? (
                <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M2 6h3l4-3v10L5 10H2V6zm9.5-1.5 1-1A6.5 6.5 0 0 1 12.5 12.5l-1-1a5 5 0 0 0 0-7zm-1.8 1.8 1-1a4 4 0 0 1 0 5.4l-1-1a2.5 2.5 0 0 0 0-3.4z" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M2 6h3l4-3v10L5 10H2V6zm9.2.2L12.6 7.6 14 6.2l1 1L13.6 8.6 15 10l-1 1-1.4-1.4L11.2 11l-1-1 1.4-1.4-1.4-1.4 1-1z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {activePanel === 'stats' ? (
        <section className="stats-panel" aria-label="Tab Hygiene Analytics">
          <div className="stats-hero">
            <div className="stats-hero-label">🧠 Estimated RAM Saved</div>
            <div className="stats-hero-value">{formatRamSaved(ramSavedMb)}</div>
            <div className="stats-hero-sub">
              {totalClearedTabs} cluttered {totalClearedTabs === 1 ? 'tab' : 'tabs'} cleared (~65
              MB/tab)
            </div>
          </div>

          <div className="stats-grid">
            <div className="stats-card">
              <span className="stats-card-val">{petState.stats.totalTabsPurged}</span>
              <span className="stats-card-label">⚰ Tabs Purged</span>
            </div>
            <div className="stats-card">
              <span className="stats-card-val">{petState.stats.totalDuplicatesZapped}</span>
              <span className="stats-card-label">⚡ Dupes Zapped</span>
            </div>
            <div className="stats-card">
              <span className="stats-card-val">{petState.stats.totalDomainsTidied}</span>
              <span className="stats-card-label">🗂 Groups Tidied</span>
            </div>
            <div className="stats-card">
              <span className="stats-card-val">{petState.stats.totalWorkspacesFrozen}</span>
              <span className="stats-card-label">🧊 Sessions Frozen</span>
            </div>
            <div className="stats-card">
              <span className="stats-card-val">
                {Math.max(petState.stats.longestStreakDays, petState.streakDays)}d
              </span>
              <span className="stats-card-label">🔥 Best Streak</span>
            </div>
            <div className="stats-card">
              <span className="stats-card-val">
                {Math.max(petState.stats.peakTabCount, tabCount)}
              </span>
              <span className="stats-card-label">📈 Peak Open Tabs</span>
            </div>
            <div className="stats-card">
              <span className="stats-card-val">{petState.focusCompletedCount}</span>
              <span className="stats-card-label">🍅 Focus Sprints</span>
            </div>
            <div className="stats-card">
              <span className="stats-card-val">{petState.bossesDefeatedCount}</span>
              <span className="stats-card-label">🏆 Bosses Slain</span>
            </div>
          </div>

          {/* Trophy Case / Achievements */}
          <div className="shop-block">
            <div className="shop-block-header">
              <span className="custom-label">🏆 Trophy Case</span>
              <span className="daily-day-tag">
                {unlockedAchievementsCount}/{achievements.length}
              </span>
            </div>
            <div className="trophy-list">
              {achievements.map((badge) => (
                <div
                  key={badge.id}
                  className={`trophy-item ${badge.canClaim ? 'trophy-ready' : ''} ${!badge.unlocked ? 'trophy-locked' : ''}`}
                >
                  <span className="trophy-emoji">{badge.unlocked ? badge.emoji : '🔒'}</span>
                  <div className="trophy-info">
                    <div className="trophy-title">{badge.title}</div>
                    <div className="trophy-desc">{badge.description}</div>
                  </div>
                  {badge.canClaim ? (
                    <button
                      type="button"
                      className="quest-claim-btn"
                      onClick={() => void handleClaimAchievement(badge)}
                    >
                      +{badge.rewardCoins}🪙
                    </button>
                  ) : badge.claimed ? (
                    <span className="quest-done-tag">✓</span>
                  ) : (
                    <span className="quest-pending-tag">+{badge.rewardCoins}🪙</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="guide-back-btn"
            onClick={() => setActivePanel('hud')}
          >
            ← Back to {petState.name}
          </button>
        </section>
      ) : activePanel === 'shop' ? (
        <section className="shop-panel" aria-label="Shop and Daily Login Prizes">
          {/* 7-Day Escalating Daily Login Prize */}
          <div className="shop-block daily-block">
            <div className="shop-block-header">
              <span className="custom-label">🎁 Daily Login Prize (7-Day Streak)</span>
              <span className="daily-day-tag">Day {dailyStatus.nextDay}/7</span>
            </div>
            <div className="daily-grid">
              {DAILY_REWARD_TIERS.map((tier) => {
                const isNext = dailyStatus.canClaim && tier.day === dailyStatus.nextDay;
                const isDone =
                  (!dailyStatus.canClaim && tier.day <= dailyStatus.nextDay) ||
                  (dailyStatus.canClaim && tier.day < dailyStatus.nextDay);
                return (
                  <div
                    key={tier.day}
                    className={`daily-cell ${isNext ? 'daily-cell-active' : ''} ${isDone ? 'daily-cell-done' : ''}`}
                    title={`Day ${tier.day}: ${tier.label}`}
                  >
                    <span className="daily-cell-day">D{tier.day}</span>
                    <span className="daily-cell-reward">{tier.coins}🪙</span>
                    {(tier.potions > 0 || tier.elixirs > 0 || tier.xp > 0) && (
                      <span className="daily-cell-bonus">
                        {tier.elixirs > 0 ? '+💖' : tier.potions > 0 ? '+🧪' : `+${tier.xp}XP`}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              className="daily-claim-btn"
              disabled={!dailyStatus.canClaim}
              onClick={() => void handleClaimDaily()}
            >
              {dailyStatus.canClaim
                ? `🎁 Claim Day ${dailyStatus.nextDay} Prize (${dailyStatus.nextTier.label})`
                : '✓ Today’s Prize Claimed — Return Tomorrow!'}
            </button>
          </div>

          {/* Daily Quests / Bounties */}
          <div className="shop-block">
            <div className="shop-block-header">
              <span className="custom-label">📜 Daily Quests (Resets Daily)</span>
              <span className="daily-day-tag">
                {activeQuests.quests.filter((q) => q.claimed).length}/
                {activeQuests.quests.length}
              </span>
            </div>
            <div className="quest-list">
              {activeQuests.quests.map((q) => {
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                const ready = !q.claimed && q.progress >= q.target;
                return (
                  <div key={q.id} className={`quest-item ${ready ? 'quest-item-ready' : ''}`}>
                    <div className="quest-top">
                      <span className="quest-title">{q.title}</span>
                      <span className="quest-progress-text">
                        {q.progress}/{q.target}
                      </span>
                    </div>
                    <div className="quest-bar-track">
                      <div className="quest-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="quest-bottom">
                      <span className="quest-reward">
                        +{q.rewardCoins}🪙 · +{q.rewardXp}XP
                      </span>
                      {q.claimed ? (
                        <span className="quest-done-tag">✓ Claimed</span>
                      ) : ready ? (
                        <button
                          type="button"
                          className="quest-claim-btn"
                          onClick={() => void handleClaimQuest(q.id)}
                        >
                          Claim!
                        </button>
                      ) : (
                        <span className="quest-pending-tag">In Progress</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reserve Power-Up Inventory */}
          <div className="shop-block">
            <div className="shop-block-header">
              <span className="custom-label">🎒 HP Reserve Inventory</span>
              <span className="stat-chip stat-chip-coins">🪙 {petState.coins}</span>
            </div>
            <div className="reserve-row">
              <button
                type="button"
                className="reserve-use-btn"
                disabled={petState.hpPotions <= 0 || petState.hp >= 100}
                onClick={() => void handleUsePowerUp('potion')}
                title={`Heal +${HP_POTION_HEAL} HP instantly`}
              >
                🧪 Use Potion ({petState.hpPotions})
              </button>
              <button
                type="button"
                className="reserve-use-btn reserve-elixir-btn"
                disabled={petState.fullElixirs <= 0 || petState.hp >= 100}
                onClick={() => void handleUsePowerUp('elixir')}
                title="Restore HP to 100/100 instantly"
              >
                💖 Use Elixir ({petState.fullElixirs})
              </button>
            </div>
          </div>

          {/* Coin Shop */}
          <div className="shop-block">
            <div className="custom-label">🛒 Tab Coin Shop</div>
            <div className="shop-list">
              {SHOP_ITEMS.map((item) => {
                const canAfford = petState.coins >= item.cost;
                return (
                  <div key={item.id} className="shop-item">
                    <div className="shop-item-info">
                      <div className="shop-item-title">
                        {item.emoji} {item.name}
                      </div>
                      <div className="shop-item-desc">{item.description}</div>
                    </div>
                    <button
                      type="button"
                      className="shop-buy-btn"
                      disabled={!canAfford}
                      onClick={() => void handleBuyItem(item.id)}
                    >
                      {item.cost} 🪙
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Animated Particle Auras Shop */}
          <div className="shop-block">
            <div className="custom-label">✨ Animated Particle Auras</div>
            <div className="shop-list">
              {PET_AURAS.map((aura) => {
                const owned = petState.ownedAuras.includes(aura.id) || aura.cost === 0;
                const equipped = petState.activeAura === aura.id;
                const canAfford = petState.coins >= aura.cost;
                return (
                  <div key={aura.id} className="shop-item">
                    <div className="shop-item-info">
                      <div className="shop-item-title">
                        {aura.emoji} {aura.label}
                      </div>
                      <div className="shop-item-desc">{aura.description}</div>
                    </div>
                    <button
                      type="button"
                      className={`shop-buy-btn ${equipped ? 'custom-chip-active' : ''}`}
                      disabled={!owned && !canAfford}
                      onClick={() => void handleBuyOrEquipAura(aura.id)}
                    >
                      {equipped ? '✓ Active' : owned ? 'Equip' : `${aura.cost} 🪙`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="guide-back-btn"
            onClick={() => setActivePanel('hud')}
          >
            ← Back to {petState.name}
          </button>
        </section>
      ) : activePanel === 'designer' ? (
        <CustomPetDesigner
          initialCells={petState.customSprite}
          stage={evolution.stage}
          mood={mood}
          tabCount={tabCount}
          hp={petState.hp}
          customization={petState.customization}
          themeBackground={activeTheme.background}
          onSave={handleSaveCustomDesign}
          onBack={() => setActivePanel('customize')}
        />
      ) : activePanel === 'customize' ? (
        <section className="custom-panel" aria-label="Customization Studio">
          <div
            className="custom-preview-stage"
            style={{ background: activeTheme.background }}
            onClick={handlePetHeadpat}
            title="Click to pet!"
          >
            <PetSprite
              stage={evolution.stage}
              mood={mood}
              tabCount={tabCount}
              hp={petState.hp}
              size={84}
              showSpeechBubble={false}
              feedBurst={feedBurst}
              customization={petState.customization}
              customSprite={petState.customSprite}
              aura={petState.activeAura}
            />
          </div>

          <button
            type="button"
            disabled={levelInfo.level < CUSTOM_DESIGNER_MIN_LEVEL}
            className={`designer-launch-btn ${levelInfo.level < CUSTOM_DESIGNER_MIN_LEVEL ? 'custom-chip-locked' : ''}`}
            onClick={() => setActivePanel('designer')}
            title={
              levelInfo.level >= CUSTOM_DESIGNER_MIN_LEVEL
                ? 'Open 12×12 Pixel Designer to draw your own Tamagotchi!'
                : `Reach Level ${CUSTOM_DESIGNER_MIN_LEVEL} to unlock Design Your Own Tamagotchi`
            }
          >
            {levelInfo.level >= CUSTOM_DESIGNER_MIN_LEVEL
              ? '✏️ Design Your Own Tamagotchi (Pixel Studio)'
              : `🔒 Design Your Own Tamagotchi (Unlocks Lv.${CUSTOM_DESIGNER_MIN_LEVEL})`}
          </button>

          <div className="custom-block">
            <div className="custom-label">Pet Name</div>
            <div className="custom-name-row">
              <input
                type="text"
                className="custom-name-input"
                maxLength={16}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void handleCustomize({ name: nameDraft });
                  }
                }}
                aria-label="Pet name"
              />
              <button
                type="button"
                className="custom-save-btn"
                onClick={() => void handleCustomize({ name: nameDraft })}
              >
                Save
              </button>
            </div>
          </div>

          <div className="custom-level-bar">
            <div className="custom-level-top">
              <span>
                ⭐ LEVEL {levelInfo.level} ({levelInfo.currentXp} / {levelInfo.nextLevelXp} XP)
              </span>
              <span className="custom-level-hint">Saves per species!</span>
            </div>
            <div className="custom-level-track">
              <div
                className="custom-level-fill"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>

          <div className="custom-block">
            <div className="custom-label">Avatar Species</div>
            <div className="custom-grid">
              {PET_AVATARS.map((item) => {
                const unlocked = levelInfo.level >= item.minLevel;
                const active = petState.customization.avatar === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    className={`custom-chip ${active ? 'custom-chip-active' : ''} ${!unlocked ? 'custom-chip-locked' : ''}`}
                    onClick={() => void handleCustomize({ avatar: item.id })}
                    title={
                      unlocked
                        ? `Switch to ${item.label} (keeps its own accessories)`
                        : `Unlocks at Level ${item.minLevel}`
                    }
                  >
                    <span>{unlocked ? item.emoji : '🔒'}</span>
                    <span>{unlocked ? item.label : `Lv.${item.minLevel}`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="custom-block">
            <div className="custom-label">Hat &amp; Accessories (Saved per Species)</div>
            <div className="custom-grid">
              {PET_ACCESSORIES.map((item) => {
                const unlocked = levelInfo.level >= item.minLevel;
                const active = petState.customization.accessory === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    className={`custom-chip ${active ? 'custom-chip-active' : ''} ${!unlocked ? 'custom-chip-locked' : ''}`}
                    onClick={() => void handleCustomize({ accessory: item.id })}
                    title={
                      unlocked
                        ? `Equip ${item.label} on current species`
                        : `Unlocks at Level ${item.minLevel}`
                    }
                  >
                    <span>{unlocked ? item.emoji : '🔒'}</span>
                    <span>{unlocked ? item.label : `Lv.${item.minLevel}`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="custom-block">
            <div className="custom-label">Color Skin</div>
            <div className="custom-swatch-row">
              {PET_PALETTES.map((item) => {
                const unlocked = levelInfo.level >= item.minLevel;
                const active = petState.customization.palette === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    className={`custom-swatch-btn ${active ? 'custom-chip-active' : ''} ${!unlocked ? 'custom-chip-locked' : ''}`}
                    onClick={() => void handleCustomize({ palette: item.id })}
                    title={unlocked ? item.label : `Unlocks at Level ${item.minLevel}`}
                  >
                    {unlocked ? (
                      <span
                        className="custom-swatch-dot"
                        style={{ backgroundColor: item.swatch }}
                      />
                    ) : (
                      <span>🔒</span>
                    )}
                    <span>{unlocked ? item.label : `Lv.${item.minLevel}`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="custom-block">
            <div className="custom-label">Stage Theme</div>
            <div className="custom-grid">
              {PET_THEMES.map((item) => {
                const unlocked = levelInfo.level >= item.minLevel;
                const active = petState.customization.theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    className={`custom-chip ${active ? 'custom-chip-active' : ''} ${!unlocked ? 'custom-chip-locked' : ''}`}
                    onClick={() => void handleCustomize({ theme: item.id })}
                    title={unlocked ? item.label : `Unlocks at Level ${item.minLevel}`}
                  >
                    <span>{unlocked ? item.label : `🔒 Lv.${item.minLevel}`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="guide-back-btn"
            onClick={() => setActivePanel('hud')}
          >
            ← Back to {petState.name}
          </button>
        </section>
      ) : activePanel === 'guide' ? (
        <section className="guide-panel" aria-label="Tabby Care Guide">
          <div className="guide-hero">
            <div className="guide-hero-title">📖 Tabby Care Guide</div>
            <p className="guide-hero-sub">
              Keep tabs tidy to keep {petState.name} healthy, heal HP, and evolve!
            </p>
          </div>

          <div className="guide-section">
            <div className="guide-section-title">1. Instant Ways to Heal HP &amp; Gain XP</div>
            <ul className="guide-list">
              {HEAL_ACTIONS.map((item: GuideItem) => (
                <li key={item.badge} className="guide-item">
                  <div className="guide-item-top">
                    <span className={`guide-badge guide-tone-${item.tone}`}>{item.badge}</span>
                    <span className="guide-item-title">{item.title}</span>
                  </div>
                  <p className="guide-item-detail">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="guide-section">
            <div className="guide-section-title">2. Why HP Changes (Every 15 Min)</div>
            <ul className="guide-list">
              {TICK_RULES.map((item: GuideItem) => (
                <li key={item.badge} className="guide-item">
                  <div className="guide-item-top">
                    <span className={`guide-badge guide-tone-${item.tone}`}>{item.badge}</span>
                    <span className="guide-item-title">{item.title}</span>
                  </div>
                  <p className="guide-item-detail">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="guide-section">
            <div className="guide-section-title">3. What To Do In Each Situation</div>
            <ul className="guide-list">
              {SITUATION_PLAYBOOK.map((item: GuideItem) => (
                <li key={item.badge} className="guide-item">
                  <div className="guide-item-top">
                    <span className={`guide-badge guide-tone-${item.tone}`}>{item.badge}</span>
                    <span className="guide-item-title">{item.title}</span>
                  </div>
                  <p className="guide-item-detail">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            className="guide-back-btn"
            onClick={() => setActivePanel('hud')}
          >
            ← Back to {petState.name}
          </button>
        </section>
      ) : (
        <>
          {dailyStatus.canClaim && (
            <button
              type="button"
              className="daily-banner-btn"
              onClick={() => void handleClaimDaily()}
            >
              🎁 Claim Day {dailyStatus.nextDay} Daily Prize: {dailyStatus.nextTier.label} →
            </button>
          )}

          {claimableQuests.length > 0 && (
            <button
              type="button"
              className="daily-banner-btn"
              onClick={() => setActivePanel('shop')}
            >
              📜 {claimableQuests.length} Daily{' '}
              {claimableQuests.length === 1 ? 'Quest' : 'Quests'} Ready to Claim! →
            </button>
          )}

          {petState.hp === 0 && (
            <div className="rescue-banner" role="alert">
              <div className="rescue-banner-text">
                <strong>0 HP!</strong> {petState.name} is exhausted — Zap Dupes, Purge 48h+, or
                Tidy by Domain to heal now, and close tabs to ≤10 to auto-heal (+4 HP / 15m).
              </div>
              <button
                type="button"
                className="rescue-guide-link"
                onClick={() => setActivePanel('guide')}
              >
                Full Guide →
              </button>
            </div>
          )}

          <section
            className="pet-stage"
            style={{ background: activeTheme.background }}
          >
            <div className="stage-meta">
              <span className="mood-pill" style={{ color: sleeping ? '#a5b4fc' : moodColor }}>
                <span className="mood-dot" />
                {sleeping ? '💤 SLEEPING' : MOOD_LABELS[mood]}
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  className="pat-btn"
                  onClick={handlePetHeadpat}
                  title={`Give ${petState.name} headpats!`}
                >
                  ♥ PET
                </button>
                <span className="tab-count-pill">
                  {tabCount} {tabCount === 1 ? 'TAB' : 'TABS'}
                </span>
              </div>
            </div>

            <div onClick={handlePetHeadpat} style={{ cursor: 'pointer' }} title="Click to pet!">
              <PetSprite
                stage={evolution.stage}
                mood={mood}
                tabCount={tabCount}
                hp={petState.hp}
                oldestTabTitle={oldestTab?.title ?? null}
                oldestTabAge={oldestTab ? formatTabAge(oldestTab.ageMs) : null}
                size={104}
                showSpeechBubble
                feedBurst={feedBurst}
                customization={petState.customization}
                customSprite={petState.customSprite}
                isFocusing={Boolean(petState.focusSession)}
                isSleeping={sleeping}
                siteReactionLine={siteReaction?.line ?? null}
                aura={petState.activeAura}
              />
            </div>
          </section>

      <section className="bars-panel">
        <SegmentedBar
          label="HP"
          valueText={`${petState.hp} / 100`}
          percent={petState.hp}
          fillColor={moodColor}
        />
        <SegmentedBar
          label={evolution.nextStage ? `XP → ${evolution.nextStage.toUpperCase()}` : 'XP (EVOLVED)'}
          valueText={xpLabelText}
          percent={evolution.progressPercent}
          fillColor="#38bdf8"
        />
        {(petState.hpPotions > 0 || petState.fullElixirs > 0) && (
          <div className="reserve-row" style={{ marginTop: '2px' }}>
            <button
              type="button"
              className="reserve-use-btn"
              disabled={petState.hpPotions <= 0 || petState.hp >= 100}
              onClick={() => void handleUsePowerUp('potion')}
              title={`Instant +${HP_POTION_HEAL} HP from your reserve`}
            >
              🧪 Heal +{HP_POTION_HEAL} ({petState.hpPotions})
            </button>
            {petState.fullElixirs > 0 && (
              <button
                type="button"
                className="reserve-use-btn reserve-elixir-btn"
                disabled={petState.hp >= 100}
                onClick={() => void handleUsePowerUp('elixir')}
                title="Instant 100% Full HP from your reserve"
              >
                💖 Full Heal ({petState.fullElixirs})
              </button>
            )}
          </div>
        )}
      </section>

      {/* Boss Battle Encounter Panel */}
      {petState.activeBoss ? (
        <section className="boss-panel" aria-label="Active Boss Battle">
          <div className="boss-top-row">
            <div className="boss-avatar-box">
              <BossSprite bossId={petState.activeBoss.id} size={42} />
            </div>
            <div className="boss-info">
              <div className="boss-title-row">
                <span className="boss-name">👾 {petState.activeBoss.name}</span>
                <span className="boss-hp-text">
                  {petState.activeBoss.hp} / {petState.activeBoss.maxHp} HP
                </span>
              </div>
              <div className="boss-hp-track">
                <div
                  className="boss-hp-fill"
                  style={{
                    width: `${Math.round((petState.activeBoss.hp / petState.activeBoss.maxHp) * 100)}%`,
                  }}
                />
              </div>
              <div className="boss-loot-row">
                🎁 Chest: +{petState.activeBoss.rewardCoins}🪙 +{petState.activeBoss.rewardXp}XP +
                {petState.activeBoss.rewardPotions}🧪
              </div>
            </div>
          </div>
          <div className="boss-dmg-hint">
            ⚔ Close tab (-{BOSS_DMG_CLOSE_TAB}) · Zap (-{BOSS_DMG_ZAP_DUPE}) · Purge (-
            {BOSS_DMG_PURGE_STALE}) · Tidy (-{BOSS_DMG_TIDY_DOMAIN})
          </div>
        </section>
      ) : (
        <div className="boss-idle-row">
          <span>🏆 Bosses Slain: {petState.bossesDefeatedCount}</span>
          <button
            type="button"
            className="boss-summon-btn"
            onClick={() => void handleSummonBoss()}
          >
            ⚔ Summon Boss
          </button>
        </div>
      )}

      {/* Pomodoro Focus Sprint Panel */}
      <section className="focus-panel" aria-label="Pomodoro Focus Mode">
        <div className="focus-header">
          <span>🍅 Focus Sprint</span>
          <span className="focus-done-tag">{petState.focusCompletedCount} done</span>
        </div>
        {petState.focusSession ? (
          (() => {
            const totalMs = Math.max(
              1000,
              petState.focusSession.endsAt - petState.focusSession.startedAt,
            );
            const remainingMs = Math.max(0, petState.focusSession.endsAt - nowTs);
            const elapsedPct = Math.min(100, Math.round(((totalMs - remainingMs) / totalMs) * 100));
            const cleanSoFar = petState.focusSession.tabsOpenedDuring <= 2;
            return (
              <div className="focus-active-body">
                <div className="focus-timer-row">
                  <span className="focus-countdown">{formatCountdown(remainingMs)}</span>
                  <span className={`focus-clean-pill ${cleanSoFar ? 'clean-ok' : 'clean-warn'}`}>
                    {cleanSoFar
                      ? `Clean +25% (${petState.focusSession.tabsOpenedDuring}/2 tabs)`
                      : `${petState.focusSession.tabsOpenedDuring} tabs opened`}
                  </span>
                </div>
                <div className="focus-progress-track">
                  <div className="focus-progress-fill" style={{ width: `${elapsedPct}%` }} />
                </div>
                <button
                  type="button"
                  className="focus-stop-btn"
                  onClick={() => void handleCancelFocus()}
                >
                  Stop Sprint
                </button>
              </div>
            );
          })()
        ) : (
          <div className="focus-preset-grid">
            {FOCUS_PRESETS.map((preset) => (
              <button
                key={preset.minutes}
                type="button"
                className="focus-preset-btn"
                onClick={() => void handleStartFocus(preset.minutes)}
                title={`Focus for ${preset.minutes}m → +${preset.coins} 🪙, +${preset.xp} XP, +${preset.hp} HP`}
              >
                <span className="focus-preset-time">{preset.label}</span>
                <span className="focus-preset-reward">+{preset.coins}🪙</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {toast && (
        <div className="status-toast" role="status">
          {toast}
        </div>
      )}

      <section className="graveyard-panel">
        <div className="graveyard-header">
          <span>⚰ Stale Tab Graveyard</span>
          <span className="graveyard-count">{staleTabs.length} stale</span>
        </div>

        {topGraveyard.length === 0 ? (
          <div className="graveyard-empty">
            No tabs untouched for 48h+. {petState.name} approves!
          </div>
        ) : (
          <ul className="graveyard-list">
            {topGraveyard.map((tab) => (
              <li key={tab.id} className="graveyard-item">
                <span className="graveyard-title" title={tab.title}>
                  {tab.title}
                </span>
                <span className="graveyard-age">{formatTabAge(tab.ageMs)}</span>
                <button
                  type="button"
                  className="graveyard-close-btn"
                  onClick={() => void handleCloseSingle(tab)}
                  title={`Archive & close "${tab.title}" (+5 HP, +15 XP)`}
                  aria-label={`Close stale tab ${tab.title}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {petState.duplicateCount > 0 && (
        <button
          type="button"
          className="zap-btn"
          onClick={() => void handleZapDuplicates()}
          disabled={isZapping}
        >
          {isZapping
            ? 'Zapping Duplicates...'
            : `⚡ Zap ${petState.duplicateCount} Duplicate ${petState.duplicateCount === 1 ? 'Tab' : 'Tabs'} (+HP)`}
        </button>
      )}

      <div className="primary-actions-row">
        <button
          type="button"
          className="purge-btn"
          onClick={() => void handlePurgeAll()}
          disabled={isPurging || staleTabs.length === 0}
        >
          {isPurging
            ? 'Purging...'
            : `Purge Stale Tabs & Feed (${staleTabs.length})`}
        </button>

        <button
          type="button"
          className="tidy-btn"
          onClick={() => void handleTidyByDomain()}
          disabled={isTidying}
          title="Group unpinned tabs in this window with 2+ tabs per domain (+5 HP, +10 XP)"
        >
          {isTidying ? 'Tidying...' : 'Tidy by Domain'}
        </button>
      </div>

      {/* Tab Workspaces / Freeze Session Drawer */}
      <section className="vault-panel">
        <button
          type="button"
          className="vault-trigger"
          aria-expanded={workspacesOpen}
          onClick={() => setWorkspacesOpen((prev) => !prev)}
        >
          <span className="vault-trigger-left">
            <span>🧊 Workspaces ({petState.workspaces.length} saved)</span>
          </span>
          <span className="vault-chevron">{workspacesOpen ? '▲' : '▼'}</span>
        </button>

        {workspacesOpen && (
          <div className="vault-body">
            <div className="ws-freeze-row">
              <input
                type="text"
                className="custom-name-input"
                maxLength={32}
                placeholder="Session name (e.g. Study)"
                value={workspaceNameDraft}
                onChange={(e) => setWorkspaceNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void handleFreezeWorkspace();
                  }
                }}
                aria-label="Workspace snapshot name"
              />
              <button
                type="button"
                className="ws-freeze-btn"
                disabled={isFreezing}
                onClick={() => void handleFreezeWorkspace()}
                title="Save & close all unpinned web tabs in this window (+HP, +XP, +🪙)"
              >
                {isFreezing ? '...' : '🧊 Freeze'}
              </button>
            </div>

            {petState.workspaces.length === 0 ? (
              <div className="graveyard-empty">
                Freeze your current window into a named bundle and restore it in 1 click anytime!
              </div>
            ) : (
              <ul className="vault-list">
                {petState.workspaces.map((ws) => (
                  <li key={ws.id} className="vault-item">
                    <div className="vault-item-info">
                      <span className="vault-item-title" title={ws.name}>
                        {ws.name}
                      </span>
                      <span className="vault-item-domain">
                        {ws.tabs.length} {ws.tabs.length === 1 ? 'tab' : 'tabs'} ·{' '}
                        {formatLocalDateKey(ws.createdAt)}
                      </span>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type="button"
                        className="vault-revive-btn"
                        onClick={() => void handleRestoreWorkspace(ws)}
                        title={`Reopen all ${ws.tabs.length} tabs in background`}
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        className="graveyard-close-btn"
                        onClick={() => void handleDeleteWorkspace(ws)}
                        title={`Delete workspace "${ws.name}"`}
                        aria-label={`Delete workspace ${ws.name}`}
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="vault-panel">
        <button
          type="button"
          className="vault-trigger"
          aria-expanded={vaultOpen}
          onClick={() => setVaultOpen((prev) => !prev)}
        >
          <span className="vault-trigger-left">
            <span>❄ Cryo-Vault ({petState.cryoVault.length} saved)</span>
          </span>
          <span className="vault-chevron">{vaultOpen ? '▲' : '▼'}</span>
        </button>

        {vaultOpen && (
          <div className="vault-body">
            <div className="vault-actions">
              <button
                type="button"
                className="vault-action-btn"
                onClick={handleExportMarkdown}
                disabled={petState.cryoVault.length === 0}
              >
                ⬇ Export .md
              </button>
              <button
                type="button"
                className="vault-action-btn vault-clear-btn"
                onClick={() => void handleClearVault()}
                disabled={petState.cryoVault.length === 0}
              >
                Clear Vault
              </button>
            </div>

            {petState.cryoVault.length === 0 ? (
              <div className="graveyard-empty">
                Purged stale tabs are safely frozen here for 1-click recovery.
              </div>
            ) : (
              <ul className="vault-list">
                {petState.cryoVault.map((entry) => (
                  <li key={entry.id} className="vault-item">
                    <div className="vault-item-info">
                      <span className="vault-item-title" title={entry.title}>
                        {entry.title}
                      </span>
                      <span className="vault-item-domain" title={entry.url}>
                        {extractDomain(entry.url)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="vault-revive-btn"
                      onClick={() => void handleReviveVaultTab(entry)}
                      title={`Reopen ${entry.url} in a background tab`}
                    >
                      Revive
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <footer className="overlay-toggle-row goal-slider-row">
        <div className="goal-slider-top">
          <div className="overlay-toggle-label">
            <span className="overlay-toggle-title">🎯 Healthy Tab Goal</span>
            <span className="overlay-toggle-sub">
              Auto-heal ≤ {petState.healthyTabLimit} tabs · Streak ≤ {petState.healthyTabLimit + 5}
            </span>
          </div>
          <span className="goal-limit-pill">≤ {petState.healthyTabLimit}</span>
        </div>
        <input
          type="range"
          className="goal-slider"
          min={MIN_HEALTHY_TAB_LIMIT}
          max={MAX_HEALTHY_TAB_LIMIT}
          step={1}
          value={petState.healthyTabLimit}
          onChange={(e) => void handleTabLimitChange(Number(e.target.value))}
          aria-label="Healthy tab limit goal"
        />
      </footer>

      <footer className="overlay-toggle-row">
        <div className="overlay-toggle-label">
          <span className="overlay-toggle-title">⚡ Auto-Zap Duplicates</span>
          <span className="overlay-toggle-sub">Auto-close duplicate web tabs (+HP &amp; 🪙)</span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={petState.autoZapDuplicates}
          aria-label="Toggle auto-zap duplicate tabs"
          className="toggle-switch"
          onClick={() => void handleToggleAutoRule('autoZapDuplicates')}
        >
          <span className="toggle-knob" />
        </button>
      </footer>

      <footer className="overlay-toggle-row">
        <div className="overlay-toggle-label">
          <span className="overlay-toggle-title">💤 Auto-Snooze 72h+ Tabs</span>
          <span className="overlay-toggle-sub">Freeze 72h+ idle tabs to Cryo-Vault</span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={petState.autoSnooze72h}
          aria-label="Toggle auto-snooze 72h+ tabs"
          className="toggle-switch"
          onClick={() => void handleToggleAutoRule('autoSnooze72h')}
        >
          <span className="toggle-knob" />
        </button>
      </footer>

      <footer className="overlay-toggle-row">
        <div className="overlay-toggle-label">
          <span className="overlay-toggle-title">Floating Corner Pet</span>
          <span className="overlay-toggle-sub">Hover Tabby on web pages &amp; react live</span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={petState.cornerOverlayEnabled}
          aria-label="Toggle floating corner pet"
          className="toggle-switch"
          onClick={() => void handleToggleOverlay()}
        >
          <span className="toggle-knob" />
        </button>
      </footer>
        </>
      )}
    </main>
  );
}
