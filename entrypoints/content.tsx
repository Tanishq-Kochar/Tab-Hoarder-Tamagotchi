import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { PetSprite } from '../components/PetSprite';
import {
  MOOD_COLORS,
  OVERLAY_HP_THRESHOLD,
  STORAGE_KEY,
  computeEvolutionStage,
  computeMood,
  loadPetState,
  type PetState,
} from '../utils/petEngine';

const CornerOverlay: React.FC = () => {
  const [petState, setPetState] = useState<PetState | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;

    const syncFromStorage = async () => {
      try {
        if (!chrome?.storage?.local) return;
        const state = await loadPetState();
        if (!active) return;
        setPetState(state);
        if (state.hp >= OVERLAY_HP_THRESHOLD) {
          setDismissed(false);
        }
      } catch {
        // Ignore if extension context was invalidated after reload/update
      }
    };

    void syncFromStorage();

    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName === 'local' && changes[STORAGE_KEY]) {
        void syncFromStorage();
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
    };
  }, []);

  if (
    !petState ||
    !petState.cornerOverlayEnabled ||
    petState.hp >= OVERLAY_HP_THRESHOLD ||
    dismissed
  ) {
    return null;
  }

  const tabCount = petState.lastKnownTabCount;
  const mood = computeMood(petState.hp, tabCount);
  const stage = computeEvolutionStage(petState.xp);
  const accentColor = MOOD_COLORS[mood];

  return (
    <div
      role="alert"
      style={{
        position: 'fixed',
        right: '16px',
        bottom: '16px',
        zIndex: 2147483647,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '8px 10px',
        background: '#0b0f1a',
        border: `2px solid ${accentColor}`,
        borderRadius: '8px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55)',
        color: '#f1f5f9',
        fontFamily: '"Courier New", Courier, monospace',
        maxWidth: '250px',
        pointerEvents: 'auto',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          background: '#09131c',
          border: '1px solid #2a3958',
          borderRadius: '6px',
          padding: '2px',
        }}
      >
        <PetSprite
          stage={stage}
          mood={mood}
          tabCount={tabCount}
          hp={petState.hp}
          size={44}
          showSpeechBubble={false}
        />
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          minWidth: 0,
        }}
      >
        <div
          style={{
            fontSize: '11px',
            fontWeight: 800,
            color: accentColor,
            letterSpacing: '0.4px',
            textTransform: 'uppercase',
          }}
        >
          {petState.name} HP: {petState.hp}/100
        </div>
        <div
          style={{
            fontSize: '10px',
            lineHeight: 1.35,
            color: '#cbd5e1',
          }}
        >
          Close some tabs! ({tabCount} open)
        </div>
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss Tabby low-HP warning"
        title="Dismiss on this page"
        style={{
          alignSelf: 'flex-start',
          flexShrink: 0,
          width: '20px',
          height: '20px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.45)',
          borderRadius: '4px',
          color: '#fca5a5',
          fontFamily: 'inherit',
          fontSize: '13px',
          fontWeight: 800,
          lineHeight: 1,
          cursor: 'pointer',
          padding: 0,
        }}
      >
        ×
      </button>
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
