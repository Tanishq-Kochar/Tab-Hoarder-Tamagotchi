import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PetSprite } from '../../components/PetSprite';
import {
  MOOD_COLORS,
  MOOD_LABELS,
  STORAGE_KEY,
  closeSingleStaleTab,
  computeEvolutionProgress,
  computeMood,
  createDefaultPetState,
  formatTabAge,
  getOldestUntouchedTab,
  getStaleTabs,
  loadPetState,
  purgeStaleTabs,
  setCornerOverlayEnabled,
  syncTabsAndBadge,
  type PetState,
  type StaleTabInfo,
} from '../../utils/petEngine';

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
      <div className="segmented-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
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

export default function App() {
  const [petState, setPetState] = useState<PetState>(() => createDefaultPetState());
  const [tabCount, setTabCount] = useState<number>(0);
  const [staleTabs, setStaleTabs] = useState<StaleTabInfo[]>([]);
  const [oldestTab, setOldestTab] = useState<StaleTabInfo | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isPurging, setIsPurging] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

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
    const now = Date.now();
    let state: PetState;
    let tabs: chrome.tabs.Tab[];

    if (shouldSync) {
      const synced = await syncTabsAndBadge();
      state = synced.state;
      tabs = synced.tabs;
    } else {
      [state, tabs] = await Promise.all([loadPetState(), chrome.tabs.query({})]);
    }

    setPetState(state);
    setTabCount(tabs.length);
    setStaleTabs(getStaleTabs(tabs, state.tabLastActive, now));
    setOldestTab(getOldestUntouchedTab(tabs, state.tabLastActive, now));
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

    chrome.storage.onChanged.addListener(handleStorageChange);
    chrome.tabs.onCreated.addListener(handleTabEvent);
    chrome.tabs.onRemoved.addListener(handleTabEvent);
    chrome.tabs.onActivated.addListener(handleTabEvent);

    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange);
      chrome.tabs.onCreated.removeListener(handleTabEvent);
      chrome.tabs.onRemoved.removeListener(handleTabEvent);
      chrome.tabs.onActivated.removeListener(handleTabEvent);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [refreshView]);

  const handlePurgeAll = async () => {
    if (isPurging) return;
    setIsPurging(true);
    try {
      const result = await purgeStaleTabs();
      await refreshView(false);
      if (result.closedCount === 0) {
        showToast('No 48h+ stale tabs to purge right now!');
      } else {
        showToast(
          `Purged ${result.closedCount} tab${result.closedCount === 1 ? '' : 's'}! +${result.hpGained} HP, +${result.xpGained} XP`,
        );
      }
    } finally {
      setIsPurging(false);
    }
  };

  const handleCloseSingle = async (tab: StaleTabInfo) => {
    const result = await closeSingleStaleTab(tab.id);
    await refreshView(false);
    if (result.xpGained > 0) {
      showToast(`Fed ${petState.name}! +${result.hpGained} HP, +${result.xpGained} XP`);
    }
  };

  const handleToggleOverlay = async () => {
    const nextEnabled = !petState.cornerOverlayEnabled;
    const updated = await setCornerOverlayEnabled(nextEnabled);
    setPetState(updated);
  };

  const mood = computeMood(petState.hp, tabCount);
  const moodColor = MOOD_COLORS[mood];
  const evolution = computeEvolutionProgress(petState.xp);
  const topGraveyard = staleTabs.slice(0, 5);

  const xpLabelText =
    evolution.nextStageXp !== null
      ? `${evolution.currentXp} / ${evolution.nextStageXp} XP`
      : `${evolution.currentXp} XP (MAX)`;

  return (
    <main className="hud-shell">
      <header className="hud-header">
        <div className="hud-header-top">
          <span className="pet-name">{petState.name}</span>
          <span className="stage-badge">{evolution.stage}</span>
        </div>
        <div className="hud-stats-row">
          <span className="stat-chip stat-chip-xp">★ {petState.xp} XP</span>
          <span
            className="stat-chip stat-chip-streak"
            title="Consecutive days keeping open tabs at 15 or fewer"
          >
            🔥 {petState.streakDays}d STREAK
          </span>
        </div>
      </header>

      <section className="pet-stage">
        <div className="stage-meta">
          <span className="mood-pill" style={{ color: moodColor }}>
            <span className="mood-dot" />
            {MOOD_LABELS[mood]}
          </span>
          <span className="tab-count-pill">
            {tabCount} {tabCount === 1 ? 'TAB' : 'TABS'}
          </span>
        </div>

        <PetSprite
          stage={evolution.stage}
          mood={mood}
          tabCount={tabCount}
          hp={petState.hp}
          oldestTabTitle={oldestTab?.title ?? null}
          oldestTabAge={oldestTab ? formatTabAge(oldestTab.ageMs) : null}
          size={104}
          showSpeechBubble
        />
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
                  title={`Close "${tab.title}" (+5 HP, +15 XP)`}
                  aria-label={`Close stale tab ${tab.title}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        className="purge-btn"
        onClick={() => void handlePurgeAll()}
        disabled={isPurging || staleTabs.length === 0}
      >
        {isPurging
          ? 'Purging...'
          : staleTabs.length > 0
            ? `Purge Stale Tabs & Feed (${staleTabs.length})`
            : 'Purge Stale Tabs & Feed (0)'}
      </button>

      <footer className="overlay-toggle-row">
        <div className="overlay-toggle-label">
          <span className="overlay-toggle-title">Low-HP Corner Overlay</span>
          <span className="overlay-toggle-sub">Warn on web pages when HP &lt; 40</span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={petState.cornerOverlayEnabled}
          aria-label="Toggle low-HP corner overlay"
          className="toggle-switch"
          onClick={() => void handleToggleOverlay()}
        >
          <span className="toggle-knob" />
        </button>
      </footer>
    </main>
  );
}
