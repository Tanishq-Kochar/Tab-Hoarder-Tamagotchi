import React, { useCallback, useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { PetSprite, type FeedBurstEvent } from '../components/PetSprite';
import { CustomPetDesigner } from '../components/CustomPetDesigner';
import { BossSprite } from '../components/BossSprite';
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
  OVERLAY_HP_THRESHOLD,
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
  completeFocusSession,
  computeEvolutionProgress,
  computeEvolutionStage,
  computeLevelInfo,
  computeMood,
  estimateRamSavedMb,
  formatRamSaved,
  getActiveDailyQuests,
  getDailyRewardStatus,
  isPetSleeping,
  loadPetState,
  saveCustomSprite,
  setAutomationRules,
  setHealthyTabLimit,
  setSleepMode,
  startFocusSession,
  summonBossBattle,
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
  type PurgeResult,
  type RestoreWorkspaceResult,
  type ReviveResult,
  type ShopItemId,
  type TabWorkspace,
  type ZapResult,
} from '../utils/petEngine';

import {
  HEAL_ACTIONS,
  SITUATION_PLAYBOOK,
  TICK_RULES,
  type GuideItem,
} from '../utils/guideContent';
import { getSiteReaction } from '../utils/siteReactions';
import { evaluateAchievements, type EvaluatedAchievement } from '../utils/achievements';

const TONE_HEX: Record<GuideItem['tone'], string> = {
  green: '#4ade80',
  amber: '#fbbf24',
  orange: '#fb923c',
  red: '#f87171',
  cyan: '#38bdf8',
  purple: '#c084fc',
};

interface BubbleNotice {
  id: number;
  text: string;
  tone: 'info' | 'happy' | 'warn';
  sticky?: boolean;
}

type ViewMode = 'minimized' | 'bubble' | 'compact' | 'full';

interface WidgetPrefs {
  petSize: number;
  panelWidth: number;
  panelHeight: number;
  posRight: number;
  posBottom: number;
}

const WIDGET_PREFS_KEY = 'tabHoarderWidgetPrefs';
const PET_SIZE_STEPS = [64, 82, 102, 124] as const;
const EDGE_PADDING = 10;
const DRAG_THRESHOLD_PX = 4;

const DEFAULT_PREFS: WidgetPrefs = {
  petSize: 82,
  panelWidth: 300,
  panelHeight: 0, // 0 = auto height
  posRight: 18,
  posBottom: 18,
};

const WIDGET_STYLES = `
  @keyframes tht-widget-float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-4px); }
  }
  @keyframes tht-widget-pop {
    0% { opacity: 0; transform: translateY(8px) scale(0.94); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes tht-widget-react {
    0%, 100% { transform: scale(1) rotate(0deg); }
    25% { transform: scale(1.12) rotate(-5deg); }
    60% { transform: scale(1.08) rotate(5deg); }
  }
  .tht-fab {
    animation: tht-widget-float 2.8s ease-in-out infinite;
    transition: transform 0.15s ease, box-shadow 0.2s ease, border-color 0.2s ease, width 0.18s ease, height 0.18s ease;
  }
  .tht-fab:hover {
    transform: scale(1.06);
    animation-play-state: paused;
  }
  .tht-fab-dragging {
    animation: none !important;
    transform: scale(1.04) !important;
    cursor: grabbing !important;
  }
  .tht-fab-reacting {
    animation: tht-widget-react 0.45s ease-out !important;
  }
  .tht-fab-wrap .tht-fab-controls {
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s ease;
  }
  .tht-fab-wrap:hover .tht-fab-controls,
  .tht-fab-wrap:focus-within .tht-fab-controls {
    opacity: 1;
    pointer-events: auto;
  }
  .tht-pop-in {
    animation: tht-widget-pop 0.18s ease-out forwards;
  }
  .tht-mini-btn {
    transition: filter 0.12s ease, transform 0.1s ease, background 0.12s ease;
  }
  .tht-mini-btn:hover:not(:disabled) {
    filter: brightness(1.14);
    transform: translateY(-1px);
  }
  .tht-mini-btn:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .tht-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 26px;
    height: 26px;
    padding: 0 6px;
    border-radius: 6px;
    border: 1px solid #334155;
    background: #131c2e;
    color: #e2e8f0;
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
    line-height: 1;
    cursor: pointer;
    transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
  }
  .tht-icon-btn:hover {
    background: #1e293b;
    color: #f8fafc;
    border-color: #64748b;
  }
  .tht-resize-grip {
    position: absolute;
    width: 16px;
    height: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    font-size: 11px;
    user-select: none;
    border-radius: 4px;
  }
  .tht-resize-grip:hover {
    color: #e2e8f0;
    background: rgba(148, 163, 184, 0.16);
  }
  .tht-drag-header {
    cursor: grab;
    user-select: none;
  }
  .tht-drag-header:active {
    cursor: grabbing;
  }
  .tht-vault-scroll::-webkit-scrollbar {
    width: 5px;
  }
  .tht-vault-scroll::-webkit-scrollbar-thumb {
    background: #334155;
    border-radius: 999px;
  }
`;

function sendRuntimeMessage<T>(payload: Record<string, unknown>): Promise<T> {
  return new Promise((resolve, reject) => {
    if (!chrome?.runtime?.sendMessage) {
      reject(new Error('Extension runtime unavailable'));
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

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clampPositionToViewport(
  posRight: number,
  posBottom: number,
  footprintW: number,
  footprintH: number,
): { posRight: number; posBottom: number } {
  const maxRight = Math.max(EDGE_PADDING, window.innerWidth - footprintW - EDGE_PADDING);
  const maxBottom = Math.max(EDGE_PADDING, window.innerHeight - footprintH - EDGE_PADDING);
  return {
    posRight: Math.round(clamp(posRight, EDGE_PADDING, maxRight)),
    posBottom: Math.round(clamp(posBottom, EDGE_PADDING, maxBottom)),
  };
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function extractDomain(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, '') || parsed.protocol.replace(/:$/, '');
  } catch {
    return rawUrl;
  }
}

const SegmentedMiniBar: React.FC<{
  label: string;
  valueText: string;
  percent: number;
  fillColor: string;
}> = ({ label, valueText, percent, fillColor }) => {
  const filled = Math.round((clamp(percent, 0, 100) / 100) * 10);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: '#cbd5e1',
          fontWeight: 700,
        }}
      >
        <span>{label}</span>
        <span>{valueText}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '3px' }}>
        {Array.from({ length: 10 }, (_, idx) => (
          <div
            key={idx}
            style={{
              height: '8px',
              borderRadius: '2px',
              background: idx < filled ? fillColor : '#1e293b',
              transition: 'background 0.2s ease',
            }}
          />
        ))}
      </div>
    </div>
  );
};

const CornerOverlay: React.FC = () => {
  const [petState, setPetState] = useState<PetState | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('bubble');
  const [subView, setSubView] = useState<
    'main' | 'guide' | 'customize' | 'designer' | 'shop' | 'stats'
  >('main');
  const [nameDraft, setNameDraft] = useState('Tabby');
  const [wsNameDraft, setWsNameDraft] = useState('');
  const [prefs, setPrefs] = useState<WidgetPrefs>(DEFAULT_PREFS);
  const [isDragging, setIsDragging] = useState(false);
  const [notice, setNotice] = useState<BubbleNotice | null>(null);
  const [feedBurst, setFeedBurst] = useState<FeedBurstEvent | null>(null);
  const [reacting, setReacting] = useState(false);
  const [busyAction, setBusyAction] = useState<'zap' | 'purge' | 'tidy' | string | null>(null);
  const [nowTs, setNowTs] = useState<number>(() => Date.now());

  const prevStateRef = useRef<PetState | null>(null);
  const greetedSiteRef = useRef(false);
  const prefsRef = useRef<WidgetPrefs>(DEFAULT_PREFS);
  const suppressClickRef = useRef(false);
  const noticeTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const reactTimerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  const persistPrefs = useCallback((next: WidgetPrefs) => {
    prefsRef.current = next;
    setPrefs(next);
    try {
      if (chrome?.storage?.local) {
        void chrome.storage.local.set({ [WIDGET_PREFS_KEY]: next });
      }
    } catch {
      // Ignore storage persistence errors on invalidated context
    }
  }, []);

  const stepPetSize = useCallback(
    (direction: -1 | 1) => {
      const current = prefsRef.current;
      const currentIdx = PET_SIZE_STEPS.findIndex((s) => s >= current.petSize);
      const safeIdx = currentIdx === -1 ? 1 : currentIdx;
      const nextIdx = clamp(safeIdx + direction, 0, PET_SIZE_STEPS.length - 1);
      const nextSize = PET_SIZE_STEPS[nextIdx] ?? DEFAULT_PREFS.petSize;
      const clampedPos = clampPositionToViewport(
        current.posRight,
        current.posBottom,
        nextSize,
        nextSize,
      );
      persistPrefs({ ...current, petSize: nextSize, ...clampedPos });
    },
    [persistPrefs],
  );

  /**
   * Starts a Picture-in-Picture style free drag from the bubble, minimized pill, or panel header.
   * Uses a small movement threshold so ordinary clicks still trigger toggles cleanly.
   */
  const startWidgetDrag = useCallback(
    (event: React.MouseEvent<HTMLElement>, options: { ignoreButtons?: boolean } = {}) => {
      if (event.button !== 0) return;
      if (options.ignoreButtons && (event.target as HTMLElement | null)?.closest('button')) {
        return;
      }

      const startX = event.clientX;
      const startY = event.clientY;
      const startRight = prefsRef.current.posRight;
      const startBottom = prefsRef.current.posBottom;
      const footprintW = prefsRef.current.petSize;
      const footprintH = prefsRef.current.petSize;

      let moved = false;
      let latestRight = startRight;
      let latestBottom = startBottom;

      const onMove = (moveEvent: MouseEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;

        if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) {
          return;
        }

        if (!moved) {
          moved = true;
          suppressClickRef.current = true;
          setIsDragging(true);
        }

        moveEvent.preventDefault();
        const clamped = clampPositionToViewport(
          startRight - dx,
          startBottom - dy,
          footprintW,
          footprintH,
        );
        latestRight = clamped.posRight;
        latestBottom = clamped.posBottom;

        setPrefs((current) => ({
          ...current,
          posRight: latestRight,
          posBottom: latestBottom,
        }));
      };

      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        if (moved) {
          setIsDragging(false);
          persistPrefs({
            ...prefsRef.current,
            posRight: latestRight,
            posBottom: latestBottom,
          });
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 0);
        }
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [persistPrefs],
  );

  const startPanelResize = useCallback(
    (event: React.MouseEvent<HTMLDivElement>, horizontalDir: -1 | 1, verticalDir: -1 | 1) => {
      event.preventDefault();
      event.stopPropagation();

      const startX = event.clientX;
      const startY = event.clientY;
      const rect = panelRef.current?.getBoundingClientRect();
      const startWidth = rect?.width ?? (viewMode === 'full' ? 390 : prefsRef.current.panelWidth);
      const startHeight = rect?.height ?? (viewMode === 'full' ? 460 : 240);

      let latestWidth = startWidth;
      let latestHeight = startHeight;

      const onMove = (moveEvent: MouseEvent) => {
        const dx = (moveEvent.clientX - startX) * horizontalDir;
        const dy = (moveEvent.clientY - startY) * verticalDir;
        const maxW = Math.min(720, Math.max(280, window.innerWidth - 36));
        const maxH = Math.min(820, Math.max(240, window.innerHeight - 110));
        latestWidth = Math.round(clamp(startWidth + dx, 270, maxW));
        latestHeight = Math.round(clamp(startHeight + dy, 220, maxH));
        setPrefs((current) => ({
          ...current,
          panelWidth: latestWidth,
          panelHeight: latestHeight,
        }));
      };

      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        persistPrefs({
          ...prefsRef.current,
          panelWidth: latestWidth,
          panelHeight: latestHeight,
        });
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [persistPrefs, viewMode],
  );

  const triggerReaction = useCallback(() => {
    setReacting(true);
    if (reactTimerRef.current !== null) {
      window.clearTimeout(reactTimerRef.current);
    }
    reactTimerRef.current = window.setTimeout(() => {
      setReacting(false);
      reactTimerRef.current = null;
    }, 480);
  }, []);

  const triggerBurst = useCallback((label: string) => {
    setFeedBurst({ id: Date.now() + Math.random(), label });
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      setFeedBurst(null);
      burstTimerRef.current = null;
    }, 1150);
  }, []);

  const showNotice = useCallback(
    (text: string, tone: BubbleNotice['tone'] = 'info', sticky = false) => {
      const id = Date.now() + Math.random();
      setNotice({ id, text, tone, sticky });
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
        noticeTimerRef.current = null;
      }
      if (!sticky) {
        noticeTimerRef.current = window.setTimeout(() => {
          setNotice((current) => (current?.id === id ? null : current));
          noticeTimerRef.current = null;
        }, 4200);
      }
    },
    [],
  );

  // Keep PiP widget inside the viewport when the browser window resizes
  useEffect(() => {
    const handleViewportResize = () => {
      const current = prefsRef.current;
      const rect = containerRef.current?.getBoundingClientRect();
      const clamped = clampPositionToViewport(
        current.posRight,
        current.posBottom,
        rect?.width ?? current.petSize,
        rect?.height ?? current.petSize,
      );
      if (clamped.posRight !== current.posRight || clamped.posBottom !== current.posBottom) {
        setPrefs((prev) => ({ ...prev, ...clamped }));
      }
    };

    window.addEventListener('resize', handleViewportResize);
    return () => window.removeEventListener('resize', handleViewportResize);
  }, []);

  useEffect(() => {
    let active = true;

    const loadPrefs = async () => {
      try {
        if (!chrome?.storage?.local) return;
        const result = await chrome.storage.local.get(WIDGET_PREFS_KEY);
        const raw = result?.[WIDGET_PREFS_KEY] as Partial<WidgetPrefs> | undefined;
        if (!active || !raw || typeof raw !== 'object') return;
        const petSize =
          typeof raw.petSize === 'number' && Number.isFinite(raw.petSize)
            ? clamp(raw.petSize, 56, 136)
            : DEFAULT_PREFS.petSize;
        const clampedPos = clampPositionToViewport(
          typeof raw.posRight === 'number' && Number.isFinite(raw.posRight)
            ? raw.posRight
            : DEFAULT_PREFS.posRight,
          typeof raw.posBottom === 'number' && Number.isFinite(raw.posBottom)
            ? raw.posBottom
            : DEFAULT_PREFS.posBottom,
          petSize,
          petSize,
        );
        setPrefs({
          petSize,
          panelWidth:
            typeof raw.panelWidth === 'number' && Number.isFinite(raw.panelWidth)
              ? clamp(raw.panelWidth, 270, 720)
              : DEFAULT_PREFS.panelWidth,
          panelHeight:
            typeof raw.panelHeight === 'number' && Number.isFinite(raw.panelHeight)
              ? clamp(raw.panelHeight, 0, 820)
              : DEFAULT_PREFS.panelHeight,
          ...clampedPos,
        });
      } catch {
        // Ignore if context is unavailable
      }
    };

    const syncFromStorage = async () => {
      try {
        if (!chrome?.storage?.local) return;
        const next = await loadPetState();
        if (!active) return;

        const prev = prevStateRef.current;
        prevStateRef.current = next;
        setPetState(next);
        setNameDraft(next.name);

        if (!prev) {
          if (next.hp < OVERLAY_HP_THRESHOLD) {
            showNotice(
              `SOS! HP ${next.hp}/100 (${next.lastKnownTabCount} tabs). Close some tabs!`,
              'warn',
              true,
            );
          } else if (!greetedSiteRef.current && !isPetSleeping(next)) {
            const siteReaction = getSiteReaction(window.location?.href, {
              isFocusing: Boolean(next.focusSession),
            });
            if (siteReaction) {
              greetedSiteRef.current = true;
              window.setTimeout(() => {
                if (!active) return;
                triggerReaction();
                showNotice(siteReaction.line, siteReaction.tone);
              }, 900);
            }
          }
          return;
        }

        const prevStage = computeEvolutionStage(prev.xp);
        const nextStage = computeEvolutionStage(next.xp);
        const prevLevel = computeLevelInfo(prev.xp).level;
        const nextLevel = computeLevelInfo(next.xp).level;
        const xpDelta = next.xp - prev.xp;
        const hpDelta = next.hp - prev.hp;
        const tabDelta = next.lastKnownTabCount - prev.lastKnownTabCount;

        if (next.bossesDefeatedCount > prev.bossesDefeatedCount) {
          triggerReaction();
          triggerBurst('🏆 BOSS KO!');
          showNotice(
            `🏆 Boss defeated! Claimed the Boss Chest (+🪙, +XP, +🧪)!`,
            'happy',
          );
        } else if (!prev.activeBoss && next.activeBoss) {
          triggerReaction();
          showNotice(
            `👾 ${next.activeBoss.name} appeared (${next.activeBoss.maxHp} HP)! Close/Zap/Purge tabs to defeat it!`,
            'warn',
          );
        } else if (
          prev.activeBoss &&
          next.activeBoss &&
          next.activeBoss.hp < prev.activeBoss.hp
        ) {
          const dmg = prev.activeBoss.hp - next.activeBoss.hp;
          triggerReaction();
          triggerBurst(`⚔ -${dmg}`);
          showNotice(
            `⚔ Dealt ${dmg} DMG to ${next.activeBoss.name}! (${next.activeBoss.hp}/${next.activeBoss.maxHp} HP left)`,
            'happy',
          );
        } else if (next.focusCompletedCount > prev.focusCompletedCount) {
          triggerReaction();
          triggerBurst('🍅 DONE!');
          showNotice(`🍅 Focus Sprint complete! Nice deep work!`, 'happy');
        } else if (nextStage !== prevStage) {
          triggerReaction();
          triggerBurst('EVOLVED!');
          showNotice(`I evolved into ${nextStage}! ✨ (Lv.${nextLevel})`, 'happy');
        } else if (nextLevel > prevLevel) {
          triggerReaction();
          triggerBurst(`LV.${nextLevel}!`);
          showNotice(`Level Up! Now Lv.${nextLevel} — check 🎨 for new unlocks!`, 'happy');
        } else if (xpDelta > 0 || hpDelta > 0) {
          triggerReaction();
          triggerBurst(hpDelta > 0 ? `+${hpDelta} HP` : `+${xpDelta} XP`);
          const gainParts = [
            hpDelta > 0 ? `+${hpDelta} HP` : null,
            xpDelta > 0 ? `+${xpDelta} XP` : null,
          ]
            .filter(Boolean)
            .join(', ');
          showNotice(`Yum! ${gainParts}!`, 'happy');
        } else if (next.hp < OVERLAY_HP_THRESHOLD && prev.hp >= OVERLAY_HP_THRESHOLD) {
          triggerReaction();
          showNotice(
            `SOS! HP dropped to ${next.hp}/100! Close some tabs!`,
            'warn',
            true,
          );
        } else if (next.duplicateCount > prev.duplicateCount && next.duplicateCount > 0) {
          triggerReaction();
          showNotice(
            `${next.duplicateCount} duplicate ${next.duplicateCount === 1 ? 'tab' : 'tabs'} spotted! Click me to zap ⚡`,
            'warn',
          );
        } else if (tabDelta > 0) {
          if (isPetSleeping(next)) {
            // Stay quiet while sleeping unless critical
          } else {
            triggerReaction();
            const count = next.lastKnownTabCount;
            if (next.focusSession) {
              showNotice(
                `🍅 Stay focused! (${next.focusSession.tabsOpenedDuring} new tabs opened)`,
                'warn',
              );
            } else if (count > 40) {
              showNotice(`SOS! ${count} tabs open! My RAM lungs!`, 'warn');
            } else if (count >= 26) {
              showNotice(`Oof… ${count} tabs open. Feeling feverish!`, 'warn');
            } else if (count >= 16) {
              showNotice(`Another tab? (${count} open) Getting warm…`, 'info');
            } else {
              showNotice(`Ooh, new tab! (${count} open)`, 'info');
            }
          }
        } else if (tabDelta < 0) {
          if (!isPetSleeping(next)) {
            triggerReaction();
            const closed = Math.abs(tabDelta);
            showNotice(
              `Nice! Closed ${closed} ${closed === 1 ? 'tab' : 'tabs'} (${next.lastKnownTabCount} left)`,
              'happy',
            );
          }
        }

        if (next.hp >= OVERLAY_HP_THRESHOLD && prev.hp < OVERLAY_HP_THRESHOLD) {
          setNotice((current) => (current?.sticky ? null : current));
        }
      } catch {
        // Ignore if extension context was invalidated after reload/update
      }
    };

    void loadPrefs();
    void syncFromStorage();

    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName !== 'local') return;
      if (changes[STORAGE_KEY]) {
        void syncFromStorage();
      }
      if (changes[WIDGET_PREFS_KEY]) {
        void loadPrefs();
      }
    };

    try {
      chrome.storage?.onChanged?.addListener(handleStorageChange);
    } catch {
      // Ignore if extension context is unavailable
    }

    return () => {
      active = false;
      try {
        chrome.storage?.onChanged?.removeListener(handleStorageChange);
      } catch {
        // Ignore cleanup errors on invalidated context
      }
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
      if (reactTimerRef.current !== null) window.clearTimeout(reactTimerRef.current);
    };
  }, [showNotice, triggerBurst, triggerReaction]);

  const handleQuickAction = async (action: 'zap' | 'purge' | 'tidy') => {
    if (busyAction) return;
    setBusyAction(action);
    try {
      if (action === 'zap') {
        const res = await sendRuntimeMessage<{ ok: boolean; result?: ZapResult }>({
          type: 'ZAP_DUPLICATES',
        });
        const count = res?.result?.zappedCount ?? 0;
        if (count === 0) {
          showNotice('No duplicate tabs to zap right now!', 'info');
        }
      } else if (action === 'purge') {
        const res = await sendRuntimeMessage<{ ok: boolean; result?: PurgeResult }>({
          type: 'PURGE_STALE_TABS',
        });
        const count = res?.result?.closedCount ?? 0;
        if (count === 0) {
          showNotice('No 48h+ stale tabs to purge right now!', 'info');
        }
      } else if (action === 'tidy') {
        const res = await sendRuntimeMessage<{ ok: boolean; result?: GroupByDomainResult }>({
          type: 'GROUP_TABS_BY_DOMAIN',
        });
        const groups = res?.result?.groupsCreated ?? 0;
        if (groups === 0) {
          showNotice('No domains with 2+ unpinned tabs to group.', 'info');
        }
      }
    } catch {
      showNotice('Action failed — try opening the toolbar popup.', 'warn');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRevive = async (entry: CryoVaultEntry) => {
    if (busyAction) return;
    setBusyAction(entry.id);
    try {
      const res = await sendRuntimeMessage<{ ok: boolean; result?: ReviveResult }>({
        type: 'REVIVE_VAULT_TAB',
        id: entry.id,
        url: entry.url,
      });
      if (res?.ok && res.result?.revived) {
        showNotice(`Revived "${(entry.title || entry.url).slice(0, 22)}"!`, 'happy');
      } else {
        showNotice('Could not reopen that archived tab.', 'warn');
      }
    } catch {
      showNotice('Could not revive tab right now.', 'warn');
    } finally {
      setBusyAction(null);
    }
  };

  const handleWidgetFreezeWorkspace = async () => {
    if (busyAction) return;
    setBusyAction('freeze');
    try {
      const res = await sendRuntimeMessage<{ ok: boolean; result?: FreezeWorkspaceResult }>({
        type: 'FREEZE_WORKSPACE',
        name: wsNameDraft.trim() || undefined,
        closeTabs: true,
      });
      const result = res?.result;
      if (res?.ok && result?.frozen) {
        setWsNameDraft('');
        triggerReaction();
        triggerBurst(`+${result.coinsGained}🪙`);
        showNotice(
          `🧊 Froze "${result.workspace?.name}" (${result.closedCount} tabs)!`,
          'happy',
        );
      } else {
        showNotice('No unpinned web tabs to freeze right now.', 'info');
      }
    } catch {
      showNotice('Could not freeze workspace.', 'warn');
    } finally {
      setBusyAction(null);
    }
  };

  const handleWidgetRestoreWorkspace = async (ws: TabWorkspace) => {
    if (busyAction) return;
    setBusyAction(ws.id);
    try {
      const res = await sendRuntimeMessage<{ ok: boolean; result?: RestoreWorkspaceResult }>({
        type: 'RESTORE_WORKSPACE',
        id: ws.id,
      });
      if (res?.ok && res.result?.restored) {
        triggerReaction();
        showNotice(`🧊 Restored "${ws.name}" (${res.result.openedCount} tabs)!`, 'happy');
      } else {
        showNotice('Could not restore workspace tabs.', 'warn');
      }
    } catch {
      showNotice('Could not restore workspace.', 'warn');
    } finally {
      setBusyAction(null);
    }
  };

  const handleQuickCustomize = async (patch: {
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
      triggerReaction();
      if (patch.name !== undefined) {
        showNotice(`Renamed to "${updated.name}"!`, 'happy');
      }
    } catch {
      showNotice('Could not update customization.', 'warn');
    }
  };

  const handleSaveCustomDesign = async (cells: string[]) => {
    try {
      const updated = await saveCustomSprite(cells, true);
      setPetState(updated);
      setSubView('main');
      triggerReaction();
      triggerBurst('CUSTOM!');
      showNotice('Custom Tamagotchi saved & equipped! ✏️', 'happy');
    } catch {
      showNotice('Could not save custom design.', 'warn');
    }
  };

  const handleWidgetHeadpat = () => {
    triggerReaction();
    triggerBurst('♥ PAT!');
    showNotice(`${petState?.name ?? 'Tabby'} loves the headpats! ♥`, 'happy');
  };

  const handleWidgetClaimDaily = async () => {
    try {
      const res = await claimDailyReward();
      setPetState(res.state);
      if (res.claimed && res.tier) {
        triggerReaction();
        triggerBurst(`+${res.tier.coins}🪙`);
        showNotice(`Day ${res.tier.day} Prize: ${res.tier.label}! 🎁`, 'happy');
      } else {
        showNotice('Already claimed today — come back tomorrow!', 'info');
      }
    } catch {
      showNotice('Could not claim Daily Prize.', 'warn');
    }
  };

  const handleWidgetClaimQuest = async (questId: string) => {
    try {
      const res = await claimDailyQuest(questId);
      setPetState(res.state);
      if (res.claimed && res.quest) {
        triggerReaction();
        triggerBurst(`+${res.quest.rewardCoins}🪙`);
        showNotice(
          `📜 Quest Claimed! +${res.quest.rewardCoins} 🪙, +${res.quest.rewardXp} XP!`,
          'happy',
        );
      }
    } catch {
      showNotice('Could not claim quest.', 'warn');
    }
  };

  const handleWidgetClaimAchievement = async (badge: EvaluatedAchievement) => {
    try {
      const res = await claimAchievementReward(badge.id, badge.rewardCoins, badge.rewardXp);
      setPetState(res.state);
      if (res.claimed) {
        triggerReaction();
        triggerBurst(`🏆 +${badge.rewardCoins}🪙`);
        showNotice(`🏆 Trophy Claimed: ${badge.title}!`, 'happy');
      }
    } catch {
      showNotice('Could not claim trophy.', 'warn');
    }
  };

  const handleWidgetBuy = async (itemId: ShopItemId) => {
    try {
      const res = await buyShopItem(itemId);
      setPetState(res.state);
      if (!res.purchased) {
        showNotice(res.reason ?? 'Not enough coins!', 'warn');
        return;
      }
      triggerReaction();
      showNotice(`Bought ${res.item?.emoji} ${res.item?.name}!`, 'happy');
    } catch {
      showNotice('Purchase failed.', 'warn');
    }
  };

  const handleWidgetAura = async (auraId: PetAuraId) => {
    try {
      const res = await buyOrEquipAura(auraId);
      setPetState(res.state);
      if (!res.ok) {
        showNotice('Not enough coins for that aura!', 'warn');
        return;
      }
      triggerReaction();
      showNotice(
        res.action === 'bought'
          ? `✨ Unlocked & equipped ${res.aura?.emoji} ${res.aura?.label}!`
          : `Equipped ${res.aura?.emoji} ${res.aura?.label}!`,
        'happy',
      );
    } catch {
      showNotice('Could not update aura.', 'warn');
    }
  };

  useEffect(() => {
    if (!petState?.focusSession) return;
    const tick = () => {
      const current = Date.now();
      setNowTs(current);
      if (petState.focusSession && current >= petState.focusSession.endsAt) {
        void completeFocusSession(current).then((res) => {
          if (res.completed) {
            setPetState(res.state);
            triggerReaction();
            triggerBurst(`+${res.coinsGained}🪙`);
            showNotice(
              `🍅 Focus Complete! +${res.coinsGained} 🪙, +${res.xpGained} XP${res.cleanBonus ? ' (Clean +25%!)' : ''}`,
              'happy',
            );
          }
        });
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [petState?.focusSession, showNotice, triggerBurst, triggerReaction]);

  const handleWidgetStartFocus = async (minutes: number) => {
    try {
      const updated = await startFocusSession(minutes);
      setPetState(updated);
      setNowTs(Date.now());
      triggerReaction();
      showNotice(`🍅 ${minutes}m Focus Sprint started! Keep tabs steady!`, 'info');
    } catch {
      showNotice('Could not start Focus Sprint.', 'warn');
    }
  };

  const handleWidgetCancelFocus = async () => {
    try {
      const updated = await cancelFocusSession();
      setPetState(updated);
      showNotice('Focus Sprint stopped.', 'info');
    } catch {
      showNotice('Could not stop Focus Sprint.', 'warn');
    }
  };

  const handleWidgetSummonBoss = async () => {
    try {
      const updated = await summonBossBattle();
      setPetState(updated);
      if (updated.activeBoss) {
        triggerReaction();
        showNotice(
          `👾 ${updated.activeBoss.name} appeared! Close/Zap/Purge/Tidy to attack!`,
          'warn',
        );
      }
    } catch {
      showNotice('Could not summon boss right now.', 'warn');
    }
  };

  const handleWidgetToggleSleep = async () => {
    if (!petState) return;
    try {
      const currentlySleeping = isPetSleeping(petState);
      const updated = await setSleepMode(currentlySleeping ? 'awake' : 'sleeping');
      setPetState(updated);
      triggerReaction();
      showNotice(
        currentlySleeping
          ? `☀️ Good morning! ${updated.name} woke up!`
          : `💤 Zzz… ${updated.name} is resting (50% less HP drain).`,
        'info',
      );
    } catch {
      showNotice('Could not update sleep mode.', 'warn');
    }
  };

  const handleWidgetToggleAutoRule = async (rule: 'autoZapDuplicates' | 'autoSnooze72h') => {
    if (!petState) return;
    try {
      const nextVal = !petState[rule];
      const updated = await setAutomationRules({ [rule]: nextVal });
      setPetState(updated);
      showNotice(
        rule === 'autoZapDuplicates'
          ? nextVal
            ? '⚡ Auto-Zap Duplicates ON!'
            : 'Auto-Zap Duplicates OFF.'
          : nextVal
            ? '💤 Auto-Snooze 72h+ ON!'
            : 'Auto-Snooze 72h+ OFF.',
        'info',
      );
    } catch {
      showNotice('Could not update auto rule.', 'warn');
    }
  };

  const handleWidgetTabLimitChange = async (nextLimit: number) => {
    try {
      const updated = await setHealthyTabLimit(nextLimit);
      setPetState(updated);
    } catch {
      showNotice('Could not update tab goal.', 'warn');
    }
  };

  const handleWidgetUsePowerUp = async (kind: 'potion' | 'elixir') => {
    try {
      const res = await useHpPowerUp(kind);
      setPetState(res.state);
      if (!res.used) {
        showNotice(res.reason ?? 'Cannot use right now.', 'info');
        return;
      }
      triggerReaction();
      triggerBurst(`+${res.hpGained} HP`);
      showNotice(
        kind === 'elixir'
          ? `Full Elixir! Restored +${res.hpGained} HP! 💖`
          : `HP Potion! Restored +${res.hpGained} HP! 🧪`,
        'happy',
      );
    } catch {
      showNotice('Could not use power-up.', 'warn');
    }
  };

  if (!petState || !petState.cornerOverlayEnabled || dismissed) {
    return null;
  }

  const tabCount = petState.lastKnownTabCount;
  const mood = computeMood(petState.hp, tabCount, petState.healthyTabLimit);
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
  const stage = evolution.stage;
  const sleeping = isPetSleeping(petState);
  const accentColor = sleeping ? '#818cf8' : MOOD_COLORS[mood];
  const isFocusing = Boolean(petState.focusSession);
  const siteReaction = getSiteReaction(window.location?.href, { isFocusing });
  const focusRemainingMs = petState.focusSession
    ? Math.max(0, petState.focusSession.endsAt - nowTs)
    : 0;
  const activeTheme =
    PET_THEMES.find((t) => t.id === petState.customization.theme) ?? PET_THEMES[0]!;
  const noticeBorder =
    notice?.tone === 'warn'
      ? '#ef4444'
      : notice?.tone === 'happy'
        ? '#22c55e'
        : accentColor;

  const isPanelOpen = viewMode === 'compact' || viewMode === 'full';
  const isFull = viewMode === 'full';
  const effectivePanelWidth = clamp(
    prefs.panelWidth,
    270,
    Math.min(720, Math.max(280, window.innerWidth - 36)),
  );
  const fullStageSpriteSize = Math.round(clamp(effectivePanelWidth * 0.28, 92, 160));
  const spriteInsideFab = Math.round(prefs.petSize * 0.72);
  const xpLabelText =
    evolution.nextStageXp !== null
      ? `${evolution.currentXp} / ${evolution.nextStageXp} XP`
      : `${evolution.currentXp} XP (MAX)`;

  // Viewport-safe orientation & bounds so the panel NEVER clips off the top, bottom, left, or right
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 720;
  const bubbleTop = viewportH - prefs.posBottom - prefs.petSize;
  const spaceAbove = bubbleTop - 16;
  const spaceBelow = prefs.posBottom - 16;
  const isInTopHalf = spaceBelow > spaceAbove;
  const isInLeftHalf = prefs.posRight > viewportW * 0.55;

  const availablePanelMaxHeight = Math.max(
    180,
    Math.min(viewportH - 24, (isInTopHalf ? spaceBelow : spaceAbove) - 10),
  );
  const clampedPanelHeight =
    prefs.panelHeight > 0 ? Math.min(prefs.panelHeight, availablePanelMaxHeight) : 0;
  const panelRight = Math.round(
    clamp(
      isInLeftHalf ? prefs.posRight - (effectivePanelWidth - prefs.petSize) : prefs.posRight,
      12,
      Math.max(12, viewportW - effectivePanelWidth - 12),
    ),
  );
  const panelVerticalStyle: React.CSSProperties = isInTopHalf
    ? {
        top: `${Math.round(clamp(bubbleTop + prefs.petSize + 10, 12, Math.max(12, viewportH - 200)))}px`,
      }
    : {
        bottom: `${Math.round(clamp(prefs.posBottom + prefs.petSize + 10, 12, Math.max(12, viewportH - 200)))}px`,
      };
  const noticeVerticalStyle: React.CSSProperties =
    spaceAbove < 90
      ? { top: `${Math.round(clamp(bubbleTop + prefs.petSize + 10, 12, viewportH - 80))}px` }
      : { bottom: `${Math.round(clamp(prefs.posBottom + prefs.petSize + 10, 12, viewportH - 80))}px` };
  const noticeRight = Math.round(
    clamp(prefs.posRight, 12, Math.max(12, viewportW - 272)),
  );

  // Minimized dock pill mode (also freely draggable like PiP)
  if (viewMode === 'minimized') {
    return (
      <div
        ref={containerRef}
        style={{
          position: 'fixed',
          right: `${prefs.posRight}px`,
          bottom: `${prefs.posBottom}px`,
          zIndex: 2147483647,
          fontFamily: '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
          pointerEvents: 'none',
        }}
      >
        <style>{WIDGET_STYLES}</style>
        <button
          type="button"
          className="tht-pop-in tht-mini-btn"
          onMouseDown={(e) => startWidgetDrag(e)}
          onClick={() => {
            if (suppressClickRef.current) return;
            setViewMode('bubble');
          }}
          title={`Drag to move · Click to restore ${petState.name} (${MOOD_LABELS[mood]}, ${tabCount} tabs)`}
          aria-label={`Restore ${petState.name} corner pet`}
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 10px 5px 7px',
            borderRadius: '999px',
            background: '#0b0f1a',
            border: `2px solid ${accentColor}`,
            color: '#f1f5f9',
            fontFamily: 'inherit',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: 'none',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.5)',
          }}
        >
          <PetSprite
            stage={stage}
            mood={mood}
            tabCount={tabCount}
            hp={petState.hp}
            size={22}
            showSpeechBubble={false}
            customization={petState.customization}
            customSprite={petState.customSprite}
            isFocusing={isFocusing}
            isSleeping={sleeping}
          />
          {isFocusing && (
            <span style={{ color: '#fda4af', fontVariantNumeric: 'tabular-nums' }}>
              🍅 {formatCountdown(focusRemainingMs)}
            </span>
          )}
          <span style={{ color: accentColor }}>{tabCount}</span>
          <span style={{ color: '#94a3b8', fontSize: '10px' }}>▲</span>
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        right: `${prefs.posRight}px`,
        bottom: `${prefs.posBottom}px`,
        zIndex: 2147483647,
        display: 'flex',
        flexDirection: isInTopHalf ? 'column-reverse' : 'column',
        alignItems: isInLeftHalf ? 'flex-start' : 'flex-end',
        gap: '10px',
        fontFamily: '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
        pointerEvents: 'none',
      }}
    >
      <style>{WIDGET_STYLES}</style>

      {/* Reactive speech bubble notification (when in floating bubble mode) */}
      {viewMode === 'bubble' && notice && (
        <div
          key={notice.id}
          role="status"
          className="tht-pop-in"
          style={{
            pointerEvents: 'auto',
            position: 'fixed',
            right: `${noticeRight}px`,
            ...noticeVerticalStyle,
            zIndex: 2147483647,
            maxWidth: '260px',
            background: '#0b0f1a',
            border: `2px solid ${noticeBorder}`,
            borderRadius: '10px',
            padding: '8px 26px 8px 11px',
            color: '#f1f5f9',
            fontSize: '13px',
            lineHeight: 1.45,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.52)',
          }}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            style={{
              position: 'absolute',
              top: '4px',
              right: '5px',
              width: '18px',
              height: '18px',
              border: 'none',
              background: 'transparent',
              color: '#94a3b8',
              fontSize: '14px',
              lineHeight: 1,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            ×
          </button>
          <div
            style={{
              position: 'absolute',
              ...(spaceAbove < 90 ? { top: '-6px' } : { bottom: '-6px' }),
              ...(isInLeftHalf
                ? { left: `${Math.round(prefs.petSize / 2) - 5}px` }
                : { right: `${Math.round(prefs.petSize / 2) - 5}px` }),
              width: '9px',
              height: '9px',
              background: '#0b0f1a',
              ...(spaceAbove < 90
                ? {
                    borderLeft: `2px solid ${noticeBorder}`,
                    borderTop: `2px solid ${noticeBorder}`,
                  }
                : {
                    borderRight: `2px solid ${noticeBorder}`,
                    borderBottom: `2px solid ${noticeBorder}`,
                  }),
              transform: 'rotate(45deg)',
            }}
          />
        </div>
      )}

      {/* Expandable, Resizable & Draggable PiP Panel (Compact or Full Mode) */}
      {isPanelOpen && (
        <div
          ref={panelRef}
          className="tht-pop-in"
          role="dialog"
          aria-label={`${petState.name} ${isFull ? 'full' : 'quick'} panel`}
          style={{
            pointerEvents: 'auto',
            position: 'fixed',
            right: `${panelRight}px`,
            ...panelVerticalStyle,
            zIndex: 2147483647,
            width: `${effectivePanelWidth}px`,
            height: clampedPanelHeight > 0 ? `${clampedPanelHeight}px` : 'auto',
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: `${availablePanelMaxHeight}px`,
            background: '#0b0f1a',
            border: `2px solid ${accentColor}`,
            borderRadius: '12px',
            padding: '12px 12px 12px 14px',
            color: '#f1f5f9',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.65)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {/* Corner drag-to-resize grip (adapts to left/right & top/bottom half) */}
          <div
            className="tht-resize-grip"
            onMouseDown={(e) =>
              startPanelResize(e, isInLeftHalf ? 1 : -1, isInTopHalf ? 1 : -1)
            }
            title="Drag corner to resize panel"
            aria-label="Drag to resize panel"
            style={{
              ...(isInTopHalf ? { bottom: '4px' } : { top: '4px' }),
              ...(isInLeftHalf ? { right: '4px' } : { left: '4px' }),
              cursor:
                isInLeftHalf === isInTopHalf ? 'nwse-resize' : 'nesw-resize',
            }}
          >
            {isInLeftHalf ? (isInTopHalf ? '↘' : '↗') : isInTopHalf ? '↙' : '↖'}
          </div>

          {/* Draggable header bar (pinned at top, wraps cleanly when narrow) */}
          <div
            className="tht-drag-header"
            onMouseDown={(e) => startWidgetDrag(e, { ignoreButtons: true })}
            title="Drag header to move anywhere on screen"
            style={{
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '6px',
              paddingLeft: isInLeftHalf || isInTopHalf ? '0px' : '14px',
              paddingRight: isInLeftHalf && !isInTopHalf ? '14px' : '0px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
              <span
                aria-hidden="true"
                style={{ color: '#64748b', fontSize: '12px', letterSpacing: '-1px' }}
              >
                ⋮⋮
              </span>
              <span style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                {petState.name}
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  background: 'rgba(250, 204, 21, 0.16)',
                  border: '1px solid #facc15',
                  color: '#fef08a',
                  whiteSpace: 'nowrap',
                }}
              >
                LV.{levelInfo.level}
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: '4px',
                  background: '#1e1b4b',
                  border: '1px solid #6366f1',
                  color: '#e0e7ff',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                }}
              >
                {stage}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => void handleWidgetToggleSleep()}
                title={
                  sleeping
                    ? 'Sleeping (50% less HP drain) — click to wake up ☀️'
                    : 'Tuck in for Sleep / Night Mode 🌙'
                }
                aria-label={sleeping ? 'Wake up pet' : 'Put pet to sleep'}
                style={{
                  borderColor: sleeping ? '#818cf8' : '#334155',
                  background: sleeping ? 'rgba(99, 102, 241, 0.25)' : '#131c2e',
                }}
              >
                {sleeping ? '☀️' : '🌙'}
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => setSubView((prev) => (prev === 'shop' ? 'main' : 'shop'))}
                title={
                  hasShopAlert
                    ? 'Daily Prize / Quest Ready! + Shop & HP Potions'
                    : 'Shop, Daily Quests & HP Potions'
                }
                aria-label="Open Shop, Quests and Daily Prizes"
                style={{
                  borderColor: subView === 'shop' || hasShopAlert ? '#facc15' : '#334155',
                  background:
                    subView === 'shop' || hasShopAlert
                      ? 'rgba(250, 204, 21, 0.2)'
                      : '#131c2e',
                }}
              >
                {hasShopAlert ? '🎁' : '🛒'}
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => setSubView((prev) => (prev === 'stats' ? 'main' : 'stats'))}
                title={
                  claimableAchievements.length > 0
                    ? `${claimableAchievements.length} Trophy Ready! + Stats & RAM Saved`
                    : 'Tab Hygiene Analytics & Trophy Case'
                }
                aria-label="Open Tab Hygiene Stats and Trophy Case"
                style={{
                  borderColor:
                    subView === 'stats' || claimableAchievements.length > 0
                      ? '#facc15'
                      : '#334155',
                  background:
                    subView === 'stats' || claimableAchievements.length > 0
                      ? 'rgba(250, 204, 21, 0.2)'
                      : '#131c2e',
                }}
              >
                {claimableAchievements.length > 0 ? '🏆' : '📊'}
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() =>
                  setSubView((prev) => (prev === 'customize' ? 'main' : 'customize'))
                }
                title={subView === 'customize' ? 'Back to Tabby' : 'Customize Avatar, Hats & Skins'}
                aria-label="Customize pet"
                style={{
                  borderColor: subView === 'customize' ? '#facc15' : '#334155',
                  background: subView === 'customize' ? 'rgba(250, 204, 21, 0.18)' : '#131c2e',
                }}
              >
                🎨
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => setSubView((prev) => (prev === 'guide' ? 'main' : 'guide'))}
                title={subView === 'guide' ? 'Back to Tabby' : 'How Tabby Works (Care Guide)'}
                aria-label={subView === 'guide' ? 'Close Care Guide' : 'Open Care Guide'}
                style={{
                  borderColor: subView === 'guide' ? '#facc15' : '#334155',
                  color: '#fde047',
                  background: subView === 'guide' ? 'rgba(250, 204, 21, 0.18)' : '#131c2e',
                }}
              >
                ?
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => stepPetSize(-1)}
                title="Shrink floating pet"
                aria-label="Shrink floating pet"
              >
                −
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => stepPetSize(1)}
                title="Enlarge floating pet"
                aria-label="Enlarge floating pet"
              >
                +
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => {
                  const nextFull = !isFull;
                  persistPrefs({
                    ...prefsRef.current,
                    panelWidth: nextFull
                      ? Math.max(390, prefsRef.current.panelWidth)
                      : Math.min(320, prefsRef.current.panelWidth),
                    panelHeight: 0,
                  });
                  setViewMode(nextFull ? 'full' : 'compact');
                }}
                title={isFull ? 'Switch to compact card' : 'Expand full arcade view'}
                aria-label={isFull ? 'Switch to compact card' : 'Expand full arcade view'}
              >
                {isFull ? '⤡' : '⤢'}
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => setViewMode('minimized')}
                title="Minimize to pill"
                aria-label="Minimize to pill"
              >
                —
              </button>
              <button
                type="button"
                className="tht-icon-btn"
                onClick={() => setDismissed(true)}
                title="Hide on this page"
                aria-label="Hide on this page"
                style={{
                  borderColor: 'rgba(239, 68, 68, 0.45)',
                  color: '#fca5a5',
                  background: 'rgba(239, 68, 68, 0.14)',
                }}
              >
                ×
              </button>
            </div>
          </div>

          {/* Scrollable flex-fill panel body (adapts seamlessly to any resized height/width) */}
          <div
            className="tht-vault-scroll"
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '9px',
              paddingRight: '2px',
            }}
          >
          {/* Stats / Shop / Designer / Customize / Care Guide / Normal panel body */}
          {subView === 'stats' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <div
                style={{
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1.5px solid #22c55e',
                  background:
                    'linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(56, 189, 248, 0.16))',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#bbf7d0' }}>
                  🧠 ESTIMATED RAM SAVED
                </div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff' }}>
                  {formatRamSaved(ramSavedMb)}
                </div>
                <div style={{ fontSize: '11px', color: '#cbd5e1' }}>
                  {totalClearedTabs} {totalClearedTabs === 1 ? 'tab' : 'tabs'} cleared (~65 MB/tab)
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))',
                  gap: '6px',
                }}
              >
                {[
                  { label: '⚰ Purged', val: String(petState.stats.totalTabsPurged) },
                  { label: '⚡ Zapped', val: String(petState.stats.totalDuplicatesZapped) },
                  { label: '🗂 Tidied', val: String(petState.stats.totalDomainsTidied) },
                  { label: '🧊 Frozen', val: String(petState.stats.totalWorkspacesFrozen) },
                  {
                    label: '🔥 Best Streak',
                    val: `${Math.max(petState.stats.longestStreakDays, petState.streakDays)}d`,
                  },
                  {
                    label: '📈 Peak Tabs',
                    val: String(Math.max(petState.stats.peakTabCount, tabCount)),
                  },
                  { label: '🍅 Focus Done', val: String(petState.focusCompletedCount) },
                  { label: '🏆 Bosses Slain', val: String(petState.bossesDefeatedCount) },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      padding: '8px 6px',
                      borderRadius: '6px',
                      background: '#0f172a',
                      border: '1px solid #1e293b',
                      textAlign: 'center',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    <span style={{ fontSize: '16px', fontWeight: 900, color: '#f8fafc' }}>
                      {stat.val}
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Trophy Case inside PiP Stats View */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#fde047',
                  marginTop: '4px',
                }}
              >
                <span>🏆 TROPHY CASE</span>
                <span>
                  {unlockedAchievementsCount}/{achievements.length}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {achievements.map((badge) => (
                  <div
                    key={badge.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 9px',
                      borderRadius: '6px',
                      background: badge.canClaim ? 'rgba(250, 204, 21, 0.12)' : '#0f172a',
                      border: `1px solid ${badge.canClaim ? '#facc15' : '#1e293b'}`,
                      opacity: badge.unlocked ? 1 : 0.55,
                    }}
                  >
                    <span style={{ fontSize: '16px', flexShrink: 0 }}>
                      {badge.unlocked ? badge.emoji : '🔒'}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 800, color: '#f8fafc' }}>
                        {badge.title}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>{badge.description}</div>
                    </div>
                    {badge.canClaim ? (
                      <button
                        type="button"
                        className="tht-mini-btn"
                        onClick={() => void handleWidgetClaimAchievement(badge)}
                        style={{
                          flexShrink: 0,
                          padding: '4px 8px',
                          borderRadius: '4px',
                          border: '1px solid #fde047',
                          background: '#eab308',
                          color: '#422006',
                          fontFamily: 'inherit',
                          fontSize: '11px',
                          fontWeight: 900,
                          cursor: 'pointer',
                        }}
                      >
                        +{badge.rewardCoins}🪙
                      </button>
                    ) : badge.claimed ? (
                      <span style={{ color: '#4ade80', fontWeight: 800, fontSize: '12px' }}>✓</span>
                    ) : (
                      <span style={{ color: '#64748b', fontSize: '10.5px' }}>
                        +{badge.rewardCoins}🪙
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="tht-mini-btn"
                onClick={() => setSubView('main')}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  border: '1px solid #38bdf8',
                  background: 'rgba(56, 189, 248, 0.16)',
                  color: '#e0f2fe',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Back to {petState.name}
              </button>
            </div>
          ) : subView === 'shop' ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  padding: '7px 8px',
                  borderRadius: '6px',
                  border: '1px solid #facc15',
                  background: 'rgba(250, 204, 21, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    fontWeight: 800,
                    color: '#fef08a',
                  }}
                >
                  <span>🎁 DAILY PRIZE (Day {dailyStatus.nextDay}/7)</span>
                  <span>🪙 {petState.coins}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px' }}>
                  {DAILY_REWARD_TIERS.map((tier) => {
                    const active = dailyStatus.canClaim && tier.day === dailyStatus.nextDay;
                    return (
                      <div
                        key={tier.day}
                        title={`Day ${tier.day}: ${tier.label}`}
                        style={{
                          padding: '5px 2px',
                          borderRadius: '4px',
                          textAlign: 'center',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: active ? 'rgba(250, 204, 21, 0.25)' : '#0f172a',
                          border: `1px solid ${active ? '#facc15' : '#1e293b'}`,
                          color: active ? '#fef08a' : '#cbd5e1',
                        }}
                      >
                        <div>D{tier.day}</div>
                        <div style={{ color: '#facc15' }}>{tier.coins}</div>
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={!dailyStatus.canClaim}
                  className="tht-mini-btn"
                  onClick={() => void handleWidgetClaimDaily()}
                  style={{
                    width: '100%',
                    padding: '7px 8px',
                    borderRadius: '6px',
                    border: '1px solid #fde047',
                    background: dailyStatus.canClaim ? '#eab308' : '#1e293b',
                    color: dailyStatus.canClaim ? '#422006' : '#94a3b8',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: dailyStatus.canClaim ? 'pointer' : 'default',
                  }}
                >
                  {dailyStatus.canClaim
                    ? `🎁 Claim ${dailyStatus.nextTier.label}`
                    : '✓ Claimed Today!'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="tht-mini-btn"
                  disabled={petState.hpPotions <= 0 || petState.hp >= 100}
                  onClick={() => void handleWidgetUsePowerUp('potion')}
                  style={{
                    flex: 1,
                    padding: '7px 8px',
                    borderRadius: '6px',
                    border: '1px solid #22c55e',
                    background: 'rgba(34, 197, 94, 0.16)',
                    color: '#bbf7d0',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  🧪 Potion ({petState.hpPotions})
                </button>
                <button
                  type="button"
                  className="tht-mini-btn"
                  disabled={petState.fullElixirs <= 0 || petState.hp >= 100}
                  onClick={() => void handleWidgetUsePowerUp('elixir')}
                  style={{
                    flex: 1,
                    padding: '7px 8px',
                    borderRadius: '6px',
                    border: '1px solid #f472b6',
                    background: 'rgba(244, 114, 182, 0.16)',
                    color: '#fbcfe8',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  💖 Elixir ({petState.fullElixirs})
                </button>
              </div>

              {/* Daily Quests inside PiP Shop View */}
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#38bdf8' }}>
                📜 DAILY QUESTS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {activeQuests.quests.map((q) => {
                  const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                  const ready = !q.claimed && q.progress >= q.target;
                  return (
                    <div
                      key={q.id}
                      style={{
                        padding: '7px 9px',
                        borderRadius: '6px',
                        background: ready ? 'rgba(250, 204, 21, 0.1)' : '#0f172a',
                        border: `1px solid ${ready ? '#facc15' : '#1e293b'}`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#f1f5f9',
                        }}
                      >
                        <span>{q.title}</span>
                        <span style={{ color: '#38bdf8' }}>
                          {q.progress}/{q.target}
                        </span>
                      </div>
                      <div
                        style={{
                          height: '5px',
                          background: '#1e293b',
                          borderRadius: '999px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #38bdf8, #22c55e)',
                          }}
                        />
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '11px',
                        }}
                      >
                        <span style={{ color: '#facc15', fontWeight: 700 }}>
                          +{q.rewardCoins}🪙 · +{q.rewardXp}XP
                        </span>
                        {q.claimed ? (
                          <span style={{ color: '#4ade80', fontWeight: 800 }}>✓ Claimed</span>
                        ) : ready ? (
                          <button
                            type="button"
                            className="tht-mini-btn"
                            onClick={() => void handleWidgetClaimQuest(q.id)}
                            style={{
                              padding: '3px 9px',
                              borderRadius: '4px',
                              border: '1px solid #fde047',
                              background: '#eab308',
                              color: '#422006',
                              fontFamily: 'inherit',
                              fontSize: '11px',
                              fontWeight: 900,
                              cursor: 'pointer',
                            }}
                          >
                            Claim!
                          </button>
                        ) : (
                          <span style={{ color: '#64748b' }}>In Progress</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ fontSize: '12px', fontWeight: 800, color: '#38bdf8' }}>
                🛒 COIN SHOP
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: '7px',
                }}
              >
              {SHOP_ITEMS.map((item) => {
                const canAfford = petState.coins >= item.cost;
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '8px 10px',
                      borderRadius: '7px',
                      background: '#0f172a',
                      border: '1px solid #1e293b',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                        {item.emoji} {item.name}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#cbd5e1', lineHeight: 1.35 }}>
                        {item.description}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      className="tht-mini-btn"
                      onClick={() => void handleWidgetBuy(item.id)}
                      style={{
                        flexShrink: 0,
                        padding: '6px 10px',
                        borderRadius: '5px',
                        border: '1px solid #facc15',
                        background: 'rgba(250, 204, 21, 0.16)',
                        color: '#fef08a',
                        fontFamily: 'inherit',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: canAfford ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {item.cost}🪙
                    </button>
                  </div>
                );
              })}
              </div>

              <div style={{ fontSize: '12px', fontWeight: 800, color: '#c084fc' }}>
                ✨ PARTICLE AURAS
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: '7px',
                }}
              >
                {PET_AURAS.map((aura) => {
                  const owned = petState.ownedAuras.includes(aura.id) || aura.cost === 0;
                  const equipped = petState.activeAura === aura.id;
                  const canAfford = petState.coins >= aura.cost;
                  return (
                    <div
                      key={aura.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '8px 10px',
                        borderRadius: '7px',
                        background: equipped ? 'rgba(168, 85, 247, 0.16)' : '#0f172a',
                        border: `1px solid ${equipped ? '#c084fc' : '#1e293b'}`,
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                          {aura.emoji} {aura.label}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#cbd5e1' }}>
                          {aura.description}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!owned && !canAfford}
                        className="tht-mini-btn"
                        onClick={() => void handleWidgetAura(aura.id)}
                        style={{
                          flexShrink: 0,
                          padding: '6px 10px',
                          borderRadius: '5px',
                          border: `1px solid ${equipped ? '#4ade80' : '#facc15'}`,
                          background: equipped
                            ? 'rgba(34, 197, 94, 0.2)'
                            : 'rgba(250, 204, 21, 0.16)',
                          color: equipped ? '#bbf7d0' : '#fef08a',
                          fontFamily: 'inherit',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: owned || canAfford ? 'pointer' : 'not-allowed',
                        }}
                      >
                        {equipped ? '✓ Active' : owned ? 'Equip' : `${aura.cost}🪙`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="tht-mini-btn"
                onClick={() => setSubView('main')}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  border: '1px solid #38bdf8',
                  background: 'rgba(56, 189, 248, 0.16)',
                  color: '#e0f2fe',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Back to {petState.name}
              </button>
            </div>
          ) : subView === 'designer' ? (
            <CustomPetDesigner
              initialCells={petState.customSprite}
              stage={stage}
              mood={mood}
              tabCount={tabCount}
              hp={petState.hp}
              customization={petState.customization}
              themeBackground={activeTheme.background}
              onSave={handleSaveCustomDesign}
              onBack={() => setSubView('customize')}
            />
          ) : subView === 'customize' ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {/* Custom Pet Name */}
              <div style={{ display: 'flex', gap: '4px' }}>
                <input
                  type="text"
                  maxLength={16}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      void handleQuickCustomize({ name: nameDraft });
                    }
                  }}
                  placeholder="Pet name..."
                  aria-label="Custom pet name"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '7px 10px',
                    borderRadius: '6px',
                    border: '1px solid #334155',
                    background: '#0f172a',
                    color: '#f8fafc',
                    fontFamily: 'inherit',
                    fontSize: '13px',
                    fontWeight: 600,
                  }}
                />
                <button
                  type="button"
                  className="tht-mini-btn"
                  onClick={() => void handleQuickCustomize({ name: nameDraft })}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '6px',
                    border: '1px solid #22c55e',
                    background: 'rgba(34, 197, 94, 0.18)',
                    color: '#bbf7d0',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Rename
                </button>
              </div>

              {/* Design Your Own Tamagotchi Button (Unlocks Lv. 5) */}
              <button
                type="button"
                disabled={levelInfo.level < CUSTOM_DESIGNER_MIN_LEVEL}
                className="tht-mini-btn"
                onClick={() => setSubView('designer')}
                title={
                  levelInfo.level >= CUSTOM_DESIGNER_MIN_LEVEL
                    ? 'Draw your own 12×12 pixel Tamagotchi!'
                    : `Unlocks at Level ${CUSTOM_DESIGNER_MIN_LEVEL}`
                }
                style={{
                  width: '100%',
                  padding: '9px 10px',
                  borderRadius: '7px',
                  border: `1.5px ${levelInfo.level >= CUSTOM_DESIGNER_MIN_LEVEL ? 'solid #c084fc' : 'dashed #334155'}`,
                  background:
                    levelInfo.level >= CUSTOM_DESIGNER_MIN_LEVEL
                      ? 'rgba(168, 85, 247, 0.22)'
                      : '#0f172a',
                  color:
                    levelInfo.level >= CUSTOM_DESIGNER_MIN_LEVEL ? '#f3e8ff' : '#94a3b8',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor:
                    levelInfo.level >= CUSTOM_DESIGNER_MIN_LEVEL ? 'pointer' : 'not-allowed',
                }}
              >
                {levelInfo.level >= CUSTOM_DESIGNER_MIN_LEVEL
                  ? '✏️ Design Your Own Tamagotchi'
                  : `🔒 Design Your Own (Lv.${CUSTOM_DESIGNER_MIN_LEVEL})`}
              </button>
              <div
                style={{
                  padding: '8px 10px',
                  borderRadius: '6px',
                  background: 'rgba(250, 204, 21, 0.1)',
                  border: '1px solid #facc15',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#fef08a',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '4px',
                }}
              >
                <span>
                  ⭐ LV.{levelInfo.level} ({levelInfo.currentXp}/{levelInfo.nextLevelXp} XP)
                </span>
                <span style={{ color: '#bae6fd', fontSize: '11px' }}>Per-species gear</span>
              </div>

              <div style={{ fontSize: '12px', fontWeight: 800, color: '#38bdf8' }}>
                AVATAR SPECIES
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))',
                  gap: '6px',
                }}
              >
                {PET_AVATARS.map((item) => {
                  const unlocked = levelInfo.level >= item.minLevel;
                  const active = petState.customization.avatar === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!unlocked}
                      className="tht-mini-btn"
                      onClick={() => void handleQuickCustomize({ avatar: item.id })}
                      title={unlocked ? item.label : `Unlocks at Level ${item.minLevel}`}
                      style={{
                        padding: '7px 6px',
                        borderRadius: '6px',
                        border: `1px ${unlocked ? 'solid' : 'dashed'} ${active ? '#facc15' : '#334155'}`,
                        background: active ? 'rgba(250, 204, 21, 0.16)' : '#0f172a',
                        color: active ? '#fef08a' : unlocked ? '#e2e8f0' : '#94a3b8',
                        fontFamily: 'inherit',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: unlocked ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {unlocked ? `${item.emoji} ${item.label}` : `🔒 Lv.${item.minLevel}`}
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: '12px', fontWeight: 800, color: '#38bdf8' }}>
                HATS &amp; ACCESSORIES
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))',
                  gap: '6px',
                }}
              >
                {PET_ACCESSORIES.map((item) => {
                  const unlocked = levelInfo.level >= item.minLevel;
                  const active = petState.customization.accessory === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!unlocked}
                      className="tht-mini-btn"
                      onClick={() => void handleQuickCustomize({ accessory: item.id })}
                      title={unlocked ? item.label : `Unlocks at Level ${item.minLevel}`}
                      style={{
                        padding: '7px 6px',
                        borderRadius: '6px',
                        border: `1px ${unlocked ? 'solid' : 'dashed'} ${active ? '#facc15' : '#334155'}`,
                        background: active ? 'rgba(250, 204, 21, 0.16)' : '#0f172a',
                        color: active ? '#fef08a' : unlocked ? '#e2e8f0' : '#94a3b8',
                        fontFamily: 'inherit',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: unlocked ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {unlocked ? `${item.emoji} ${item.label}` : `🔒 Lv.${item.minLevel}`}
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: '12px', fontWeight: 800, color: '#38bdf8' }}>COLOR SKIN</div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))',
                  gap: '6px',
                }}
              >
                {PET_PALETTES.map((item) => {
                  const unlocked = levelInfo.level >= item.minLevel;
                  const active = petState.customization.palette === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!unlocked}
                      className="tht-mini-btn"
                      onClick={() => void handleQuickCustomize({ palette: item.id })}
                      title={unlocked ? item.label : `Unlocks at Level ${item.minLevel}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        padding: '7px 6px',
                        borderRadius: '6px',
                        border: `1px ${unlocked ? 'solid' : 'dashed'} ${active ? '#facc15' : '#334155'}`,
                        background: active ? 'rgba(250, 204, 21, 0.16)' : '#0f172a',
                        color: active ? '#fef08a' : unlocked ? '#e2e8f0' : '#94a3b8',
                        fontFamily: 'inherit',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: unlocked ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {unlocked ? (
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '999px',
                            background: item.swatch,
                            display: 'inline-block',
                          }}
                        />
                      ) : (
                        <span>🔒</span>
                      )}
                      {unlocked ? item.label : `Lv.${item.minLevel}`}
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: '12px', fontWeight: 800, color: '#38bdf8' }}>STAGE THEME</div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))',
                  gap: '6px',
                }}
              >
                {PET_THEMES.map((item) => {
                  const unlocked = levelInfo.level >= item.minLevel;
                  const active = petState.customization.theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!unlocked}
                      className="tht-mini-btn"
                      onClick={() => void handleQuickCustomize({ theme: item.id })}
                      title={unlocked ? item.label : `Unlocks at Level ${item.minLevel}`}
                      style={{
                        padding: '7px 6px',
                        borderRadius: '6px',
                        border: `1px ${unlocked ? 'solid' : 'dashed'} ${active ? '#facc15' : '#334155'}`,
                        background: active ? 'rgba(250, 204, 21, 0.16)' : '#0f172a',
                        color: active ? '#fef08a' : unlocked ? '#e2e8f0' : '#94a3b8',
                        fontFamily: 'inherit',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: unlocked ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {unlocked ? item.label : `🔒 Lv.${item.minLevel}`}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="tht-mini-btn"
                onClick={() => setSubView('main')}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  border: '1px solid #38bdf8',
                  background: 'rgba(56, 189, 248, 0.16)',
                  color: '#e0f2fe',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Back to {petState.name}
              </button>
            </div>
          ) : subView === 'guide' ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  padding: '9px 10px',
                  borderRadius: '6px',
                  background: 'rgba(250, 204, 21, 0.1)',
                  border: '1px solid #facc15',
                  fontSize: '12.5px',
                  color: '#fef08a',
                  lineHeight: 1.4,
                }}
              >
                <strong>📖 Care Guide:</strong> Keep tabs tidy to heal HP, earn XP, and evolve!
              </div>

              {[
                { heading: '1. Instant Heal & XP', items: HEAL_ACTIONS },
                { heading: '2. 15-Min Auto Tick', items: TICK_RULES },
                { heading: '3. What To Do', items: SITUATION_PLAYBOOK },
              ].map((section) => (
                <div
                  key={section.heading}
                  style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}
                >
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: 800,
                      color: '#38bdf8',
                      textTransform: 'uppercase',
                    }}
                  >
                    {section.heading}
                  </div>
                  {section.items.map((item) => {
                    const color = TONE_HEX[item.tone];
                    return (
                      <div
                        key={item.badge}
                        style={{
                          padding: '8px 10px',
                          borderRadius: '6px',
                          background: '#0f172a',
                          border: '1px solid #1e293b',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 800,
                              padding: '2px 6px',
                              borderRadius: '4px',
                              color,
                              border: `1px solid ${color}`,
                            }}
                          >
                            {item.badge}
                          </span>
                          <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#f8fafc' }}>
                            {item.title}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: 1.45 }}>
                          {item.detail}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}

              <button
                type="button"
                className="tht-mini-btn"
                onClick={() => setSubView('main')}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  border: '1px solid #38bdf8',
                  background: 'rgba(56, 189, 248, 0.16)',
                  color: '#e0f2fe',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Back to {petState.name}
              </button>
            </div>
          ) : (
            <>
              {/* Daily Prize Banner inside PiP panel */}
              {dailyStatus.canClaim && (
                <button
                  type="button"
                  className="tht-mini-btn"
                  onClick={() => void handleWidgetClaimDaily()}
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: '1.5px solid #fde047',
                    background:
                      'linear-gradient(90deg, rgba(250, 204, 21, 0.22), rgba(168, 85, 247, 0.22))',
                    color: '#fef08a',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  🎁 Claim Day {dailyStatus.nextDay} Prize: {dailyStatus.nextTier.label}
                </button>
              )}

              {/* Claimable Quest Banner inside PiP panel */}
              {claimableQuests.length > 0 && (
                <button
                  type="button"
                  className="tht-mini-btn"
                  onClick={() => setSubView('shop')}
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: '1.5px solid #38bdf8',
                    background: 'rgba(56, 189, 248, 0.18)',
                    color: '#e0f2fe',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  📜 {claimableQuests.length} Daily{' '}
                  {claimableQuests.length === 1 ? 'Quest' : 'Quests'} Ready to Claim! →
                </button>
              )}

              {/* 0-HP Rescue Hint */}
              {petState.hp === 0 && (
                <div
                  role="alert"
                  style={{
                    padding: '9px 10px',
                    borderRadius: '6px',
                    background: 'rgba(239, 68, 68, 0.16)',
                    border: '1px solid #ef4444',
                    fontSize: '12px',
                    lineHeight: 1.4,
                    color: '#fecaca',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <span>
                    <strong>0 HP!</strong> Zap Dupes, Purge 48h+, or Tidy by Domain to heal now —
                    and close tabs to ≤10 to auto-heal (+4 HP / 15m).
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubView('guide')}
                    style={{
                      alignSelf: 'flex-start',
                      padding: '4px 8px',
                      borderRadius: '5px',
                      border: '1px solid #f87171',
                      background: 'rgba(239, 68, 68, 0.25)',
                      color: '#ffffff',
                      fontFamily: 'inherit',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Open Care Guide →
                  </button>
                </div>
              )}

              {/* Mood + Tab Count + XP + Streak bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12.5px',
                  color: '#e2e8f0',
                  flexWrap: 'wrap',
                  gap: '6px',
                }}
              >
            <span style={{ color: accentColor, fontWeight: 800 }}>
              {sleeping ? '💤 SLEEPING' : `● ${MOOD_LABELS[mood]}`}
            </span>
            <span>
              {tabCount}T · ★{petState.xp} · 🪙{petState.coins} · 🔥{petState.streakDays}d
            </span>
          </div>

          {/* Full Mode: Big interactive Pet Stage + speech bubble */}
          {isFull && (
            <div
              onClick={handleWidgetHeadpat}
              title={`Click to pet ${petState.name}!`}
              style={{
                background: activeTheme.background,
                border: '1px solid #1e293b',
                borderRadius: '10px',
                padding: '12px 10px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <PetSprite
                stage={stage}
                mood={mood}
                tabCount={tabCount}
                hp={petState.hp}
                size={fullStageSpriteSize}
                showSpeechBubble
                feedBurst={feedBurst}
                customization={petState.customization}
                customSprite={petState.customSprite}
                isFocusing={isFocusing}
                isSleeping={sleeping}
                siteReactionLine={siteReaction?.line ?? null}
                aura={petState.activeAura}
              />
            </div>
          )}

          {/* Segmented HP & XP Bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <SegmentedMiniBar
              label="HP"
              valueText={`${petState.hp} / 100`}
              percent={petState.hp}
              fillColor={accentColor}
            />
            {isFull && (
              <SegmentedMiniBar
                label={
                  evolution.nextStage
                    ? `XP → ${evolution.nextStage.toUpperCase()}`
                    : 'XP (EVOLVED)'
                }
                valueText={xpLabelText}
                percent={evolution.progressPercent}
                fillColor="#38bdf8"
              />
            )}
          </div>

          {/* Boss Battle Card inside PiP Panel */}
          {petState.activeBoss ? (
            <div
              style={{
                padding: '8px 10px',
                borderRadius: '8px',
                background: 'linear-gradient(180deg, rgba(127, 29, 29, 0.35) 0%, #0f172a 100%)',
                border: '1.5px solid #ef4444',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    flexShrink: 0,
                    width: '40px',
                    height: '40px',
                    borderRadius: '6px',
                    background: '#0b0f1a',
                    border: '1px solid rgba(239, 68, 68, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <BossSprite bossId={petState.activeBoss.id} size={34} />
                </div>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      fontWeight: 800,
                      color: '#fecaca',
                    }}
                  >
                    <span>👾 {petState.activeBoss.name}</span>
                    <span>
                      {petState.activeBoss.hp}/{petState.activeBoss.maxHp}
                    </span>
                  </div>
                  <div
                    style={{
                      height: '7px',
                      background: '#0b0f1a',
                      borderRadius: '999px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.round((petState.activeBoss.hp / petState.activeBoss.maxHp) * 100)}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #dc2626, #f97316)',
                        transition: 'width 200ms ease',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#fde047' }}>
                    🎁 +{petState.activeBoss.rewardCoins}🪙 +{petState.activeBoss.rewardXp}XP +
                    {petState.activeBoss.rewardPotions}🧪
                  </div>
                </div>
              </div>
              <div style={{ fontSize: '10.5px', color: '#cbd5e1' }}>
                ⚔ Close (-{BOSS_DMG_CLOSE_TAB}) · Zap (-{BOSS_DMG_ZAP_DUPE}) · Purge (-
                {BOSS_DMG_PURGE_STALE}) · Tidy (-{BOSS_DMG_TIDY_DOMAIN})
              </div>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 9px',
                borderRadius: '7px',
                background: '#0f172a',
                border: '1px solid #1e293b',
                fontSize: '12px',
                fontWeight: 700,
                color: '#cbd5e1',
              }}
            >
              <span>🏆 Bosses Slain: {petState.bossesDefeatedCount}</span>
              <button
                type="button"
                className="tht-mini-btn"
                onClick={() => void handleWidgetSummonBoss()}
                style={{
                  padding: '4px 9px',
                  borderRadius: '5px',
                  border: '1px solid #ef4444',
                  background: 'rgba(239, 68, 68, 0.16)',
                  color: '#fecaca',
                  fontFamily: 'inherit',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ⚔ Summon
              </button>
            </div>
          )}

          {/* Pomodoro Focus Sprint Widget Card */}
          <div
            style={{
              padding: '8px 9px',
              borderRadius: '7px',
              background: '#0f172a',
              border: `1px solid ${isFocusing ? '#f43f5e' : '#1e293b'}`,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12px',
                fontWeight: 800,
                color: '#fda4af',
              }}
            >
              <span>🍅 FOCUS SPRINT</span>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                {petState.focusCompletedCount} done
              </span>
            </div>
            {petState.focusSession ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '16px',
                    fontWeight: 900,
                    color: '#f8fafc',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatCountdown(focusRemainingMs)}
                </span>
                <button
                  type="button"
                  className="tht-mini-btn"
                  onClick={() => void handleWidgetCancelFocus()}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '5px',
                    border: '1px solid rgba(239, 68, 68, 0.45)',
                    background: 'rgba(239, 68, 68, 0.16)',
                    color: '#fca5a5',
                    fontFamily: 'inherit',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Stop
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' }}>
                {FOCUS_PRESETS.map((preset) => (
                  <button
                    key={preset.minutes}
                    type="button"
                    className="tht-mini-btn"
                    onClick={() => void handleWidgetStartFocus(preset.minutes)}
                    title={`Focus ${preset.minutes}m → +${preset.coins}🪙 +${preset.xp}XP`}
                    style={{
                      padding: '5px 4px',
                      borderRadius: '5px',
                      border: '1px solid #334155',
                      background: '#131c2e',
                      color: '#f1f5f9',
                      fontFamily: 'inherit',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {petState.hp < 100 && (petState.hpPotions > 0 || petState.fullElixirs > 0) && (
              <div style={{ display: 'flex', gap: '5px' }}>
                {petState.hpPotions > 0 && (
                  <button
                    type="button"
                    className="tht-mini-btn"
                    onClick={() => void handleWidgetUsePowerUp('potion')}
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      borderRadius: '6px',
                      border: '1px solid #22c55e',
                      background: 'rgba(34, 197, 94, 0.2)',
                      color: '#86efac',
                      fontFamily: 'inherit',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    🧪 Heal +{HP_POTION_HEAL} ({petState.hpPotions})
                  </button>
                )}
                {petState.fullElixirs > 0 && (
                  <button
                    type="button"
                    className="tht-mini-btn"
                    onClick={() => void handleWidgetUsePowerUp('elixir')}
                    style={{
                      flex: 1,
                      padding: '7px 8px',
                      borderRadius: '6px',
                      border: '1px solid #f472b6',
                      background: 'rgba(244, 114, 182, 0.2)',
                      color: '#fbcfe8',
                      fontFamily: 'inherit',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    💖 Full Heal ({petState.fullElixirs})
                  </button>
                )}
              </div>
            )}
            {petState.duplicateCount > 0 && (
              <button
                type="button"
                className="tht-mini-btn"
                disabled={busyAction !== null}
                onClick={() => void handleQuickAction('zap')}
                style={{
                  width: '100%',
                  padding: '9px 10px',
                  borderRadius: '7px',
                  border: '1px solid #f59e0b',
                  background: 'rgba(245, 158, 11, 0.2)',
                  color: '#fde68a',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                }}
              >
                {busyAction === 'zap'
                  ? 'Zapping...'
                  : `⚡ Zap ${petState.duplicateCount} Duplicate ${petState.duplicateCount === 1 ? 'Tab' : 'Tabs'} (+HP)`}
              </button>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <button
                type="button"
                className="tht-mini-btn"
                disabled={busyAction !== null}
                onClick={() => void handleQuickAction('purge')}
                style={{
                  padding: '9px 8px',
                  borderRadius: '7px',
                  border: '1px solid #22c55e',
                  background: 'rgba(34, 197, 94, 0.16)',
                  color: '#bbf7d0',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {busyAction === 'purge' ? 'Purging...' : 'Purge 48h+'}
              </button>
              <button
                type="button"
                className="tht-mini-btn"
                disabled={busyAction !== null}
                onClick={() => void handleQuickAction('tidy')}
                style={{
                  padding: '9px 8px',
                  borderRadius: '7px',
                  border: '1px solid #38bdf8',
                  background: 'rgba(56, 189, 248, 0.16)',
                  color: '#e0f2fe',
                  fontFamily: 'inherit',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {busyAction === 'tidy' ? 'Tidying...' : 'Tidy by Domain'}
              </button>
            </div>
          </div>

          {/* Full Mode: Healthy Tab Goal Slider + Auto Rules */}
          {isFull && (
            <div
              style={{
                padding: '7px 9px',
                borderRadius: '7px',
                background: '#0f172a',
                border: '1px solid #1e293b',
                display: 'flex',
                flexDirection: 'column',
                gap: '5px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  color: '#e2e8f0',
                }}
              >
                <span>🎯 Healthy Tab Goal</span>
                <span style={{ color: '#38bdf8', fontWeight: 800 }}>
                  ≤ {petState.healthyTabLimit} tabs
                </span>
              </div>
              <input
                type="range"
                min={MIN_HEALTHY_TAB_LIMIT}
                max={MAX_HEALTHY_TAB_LIMIT}
                step={1}
                value={petState.healthyTabLimit}
                onChange={(e) => void handleWidgetTabLimitChange(Number(e.target.value))}
                aria-label="Healthy tab limit goal"
                style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
              />
            </div>
          )}

          {/* Full Mode: Auto-Zap & Auto-Snooze Quick Toggles */}
          {isFull && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <button
                type="button"
                className="tht-mini-btn"
                onClick={() => void handleWidgetToggleAutoRule('autoZapDuplicates')}
                style={{
                  padding: '6px 8px',
                  borderRadius: '6px',
                  border: `1px solid ${petState.autoZapDuplicates ? '#f59e0b' : '#334155'}`,
                  background: petState.autoZapDuplicates
                    ? 'rgba(245, 158, 11, 0.2)'
                    : '#0f172a',
                  color: petState.autoZapDuplicates ? '#fde68a' : '#94a3b8',
                  fontFamily: 'inherit',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ⚡ Auto-Zap: {petState.autoZapDuplicates ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                className="tht-mini-btn"
                onClick={() => void handleWidgetToggleAutoRule('autoSnooze72h')}
                style={{
                  padding: '6px 8px',
                  borderRadius: '6px',
                  border: `1px solid ${petState.autoSnooze72h ? '#38bdf8' : '#334155'}`,
                  background: petState.autoSnooze72h ? 'rgba(56, 189, 248, 0.2)' : '#0f172a',
                  color: petState.autoSnooze72h ? '#e0f2fe' : '#94a3b8',
                  fontFamily: 'inherit',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                💤 Snooze 72h: {petState.autoSnooze72h ? 'ON' : 'OFF'}
              </button>
            </div>
          )}

          {/* Full Mode: Workspaces (Freeze Session) */}
          {isFull && (
            <div
              style={{
                borderTop: '1px solid #1e293b',
                paddingTop: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#38bdf8',
                  textTransform: 'uppercase',
                }}
              >
                <span>🧊 Workspaces</span>
                <span>{petState.workspaces.length} saved</span>
              </div>

              <div style={{ display: 'flex', gap: '5px' }}>
                <input
                  type="text"
                  maxLength={32}
                  value={wsNameDraft}
                  onChange={(e) => setWsNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      void handleWidgetFreezeWorkspace();
                    }
                  }}
                  placeholder="Session name..."
                  aria-label="Workspace snapshot name"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: '1px solid #334155',
                    background: '#0f172a',
                    color: '#f8fafc',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                  }}
                />
                <button
                  type="button"
                  className="tht-mini-btn"
                  disabled={busyAction !== null}
                  onClick={() => void handleWidgetFreezeWorkspace()}
                  style={{
                    flexShrink: 0,
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: '1px solid #38bdf8',
                    background: 'rgba(56, 189, 248, 0.18)',
                    color: '#e0f2fe',
                    fontFamily: 'inherit',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {busyAction === 'freeze' ? '...' : '🧊 Freeze'}
                </button>
              </div>

              {petState.workspaces.length > 0 && (
                <ul
                  style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '5px',
                  }}
                >
                  {petState.workspaces.slice(0, 6).map((ws) => (
                    <li
                      key={ws.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '6px 8px',
                        background: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '6px',
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            color: '#f1f5f9',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {ws.name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {ws.tabs.length} {ws.tabs.length === 1 ? 'tab' : 'tabs'}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="tht-mini-btn"
                        disabled={busyAction !== null}
                        onClick={() => void handleWidgetRestoreWorkspace(ws)}
                        style={{
                          flexShrink: 0,
                          padding: '5px 9px',
                          borderRadius: '5px',
                          border: '1px solid #22c55e',
                          background: 'rgba(34, 197, 94, 0.16)',
                          color: '#bbf7d0',
                          fontFamily: 'inherit',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Restore
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Full Mode: Cryo-Vault quick recovery list */}
          {isFull && (
            <div
              style={{
                borderTop: '1px solid #1e293b',
                paddingTop: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#93c5fd',
                  textTransform: 'uppercase',
                }}
              >
                <span>❄ Cryo-Vault</span>
                <span>{petState.cryoVault.length} saved</span>
              </div>

              {petState.cryoVault.length === 0 ? (
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Purged stale tabs are safely frozen here for 1-click recovery.
                </div>
              ) : (
                <ul
                  className="tht-vault-scroll"
                  style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  {petState.cryoVault.slice(0, 8).map((entry) => (
                    <li
                      key={entry.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '7px 9px',
                        background: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '6px',
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          title={entry.title}
                          style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            color: '#f1f5f9',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {entry.title}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {extractDomain(entry.url)}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="tht-mini-btn"
                        disabled={busyAction !== null}
                        onClick={() => void handleRevive(entry)}
                        style={{
                          flexShrink: 0,
                          padding: '5px 9px',
                          borderRadius: '5px',
                          border: '1px solid #38bdf8',
                          background: 'rgba(56, 189, 248, 0.15)',
                          color: '#e0f2fe',
                          fontFamily: 'inherit',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Revive
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Inline toast notice inside open panel */}
          {notice && (
            <div
              role="status"
              style={{
                padding: '8px 10px',
                borderRadius: '6px',
                border: `1px solid ${noticeBorder}`,
                background: 'rgba(15, 23, 42, 0.92)',
                fontSize: '12px',
                color: '#f1f5f9',
              }}
            >
              {notice.text}
            </div>
          )}
            </>
          )}
          </div>
        </div>
      )}

      {/* Draggable Floating Tamagotchi Bubble + hover quick-controls */}
      <div
        className="tht-fab-wrap"
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: isInLeftHalf ? 'row-reverse' : 'row',
          alignItems: 'center',
          gap: '6px',
          pointerEvents: 'auto',
        }}
      >
        {/* Hover mini-bar next to bubble: resize -, resize +, full expand, minimize */}
        <div
          className="tht-fab-controls"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 6px',
            borderRadius: '999px',
            background: 'rgba(11, 15, 26, 0.94)',
            border: '1px solid #334155',
            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.45)',
          }}
        >
          <button
            type="button"
            className="tht-icon-btn"
            onClick={() => stepPetSize(-1)}
            title="Smaller pet"
            aria-label="Make floating pet smaller"
          >
            −
          </button>
          <button
            type="button"
            className="tht-icon-btn"
            onClick={() => stepPetSize(1)}
            title="Larger pet"
            aria-label="Make floating pet larger"
          >
            +
          </button>
          <button
            type="button"
            className="tht-icon-btn"
            onClick={() => setViewMode(isFull ? 'bubble' : 'full')}
            title={isFull ? 'Collapse full view' : 'Expand full arcade view'}
            aria-label={isFull ? 'Collapse full view' : 'Expand full arcade view'}
          >
            {isFull ? '⤡' : '⤢'}
          </button>
          <button
            type="button"
            className="tht-icon-btn"
            onClick={() => setViewMode('minimized')}
            title="Minimize to pill"
            aria-label="Minimize to pill"
          >
            —
          </button>
        </div>

        <button
          type="button"
          className={`tht-fab ${reacting ? 'tht-fab-reacting' : ''} ${isDragging ? 'tht-fab-dragging' : ''}`}
          onMouseDown={(e) => startWidgetDrag(e)}
          onClick={() => {
            if (suppressClickRef.current) return;
            setViewMode((current) => (current === 'bubble' ? 'compact' : 'bubble'));
          }}
          aria-label={`${petState.name} (${MOOD_LABELS[mood]}, ${tabCount} tabs, HP ${petState.hp}/100). Drag to move or click to toggle panel.`}
          aria-expanded={isPanelOpen}
          title={`Drag to move · Click to toggle panel · ${petState.name} (${MOOD_LABELS[mood]}, ${tabCount} tabs)`}
          style={{
            position: 'relative',
            width: `${prefs.petSize}px`,
            height: `${prefs.petSize}px`,
            borderRadius: '50%',
            background: activeTheme.background,
            border: `2.5px solid ${accentColor}`,
            boxShadow: `0 8px 24px rgba(0, 0, 0, 0.55), 0 0 14px ${accentColor}44`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: 'none',
            padding: 0,
            flexShrink: 0,
          }}
        >
          <PetSprite
            stage={stage}
            mood={mood}
            tabCount={tabCount}
            hp={petState.hp}
            size={spriteInsideFab}
            showSpeechBubble={false}
            feedBurst={feedBurst}
            customization={petState.customization}
            customSprite={petState.customSprite}
            isFocusing={isFocusing}
            isSleeping={sleeping}
            aura={petState.activeAura}
          />

          {/* Live Pomodoro countdown chip on the floating bubble */}
          {isFocusing && (
            <span
              style={{
                position: 'absolute',
                bottom: '-8px',
                left: '50%',
                transform: 'translateX(-50%)',
                padding: '1px 6px',
                borderRadius: '999px',
                background: '#be123c',
                color: '#ffffff',
                fontSize: '10.5px',
                fontWeight: 800,
                lineHeight: '16px',
                whiteSpace: 'nowrap',
                border: '1.5px solid #0b0f1a',
                fontVariantNumeric: 'tabular-nums',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.5)',
              }}
            >
              🍅 {formatCountdown(focusRemainingMs)}
            </span>
          )}

          {/* Active Boss indicator badge on floating bubble */}
          {petState.activeBoss && (
            <span
              title={`Boss Active: ${petState.activeBoss.name} (${petState.activeBoss.hp}/${petState.activeBoss.maxHp} HP)`}
              style={{
                position: 'absolute',
                top: '-4px',
                left: '-4px',
                width: '22px',
                height: '22px',
                borderRadius: '999px',
                background: '#dc2626',
                color: '#ffffff',
                fontSize: '12px',
                lineHeight: '22px',
                textAlign: 'center',
                border: '1.5px solid #0b0f1a',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.5)',
              }}
            >
              👾
            </span>
          )}

          {/* Mini live tab-count badge */}
          <span
            style={{
              position: 'absolute',
              top: '-3px',
              right: '-3px',
              minWidth: '22px',
              height: '22px',
              padding: '0 5px',
              borderRadius: '999px',
              background: accentColor,
              color: '#0b0f1a',
              fontSize: '11px',
              fontWeight: 900,
              lineHeight: '22px',
              textAlign: 'center',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.5)',
              border: '1.5px solid #0b0f1a',
              boxSizing: 'border-box',
            }}
          >
            {tabCount > 99 ? '99+' : tabCount}
          </span>
        </button>
      </div>
    </div>
  );
};

export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',
  async main(ctx) {
    // Skip non-HTML documents (e.g. raw XML/SVG/PDF) or missing body
    if (!document?.body || ctx.isInvalid) {
      return;
    }

    try {
      const ui = await createShadowRootUi(ctx, {
        name: 'tab-hoarder-tamagotchi-overlay',
        position: 'overlay',
        anchor: 'body',
        onMount(container) {
          if (!container) return undefined;
          container.style.pointerEvents = 'none';
          const wrapper = document.createElement('div');
          container.appendChild(wrapper);
          const root = ReactDOM.createRoot(wrapper);
          root.render(<CornerOverlay />);
          return root;
        },
        onRemove(root) {
          root?.unmount();
        },
      });

      if (!ctx.isInvalid) {
        ui.mount();
      }
    } catch {
      // Fail silently on restricted or synthetic host documents so page layout is never affected
    }
  },
});
