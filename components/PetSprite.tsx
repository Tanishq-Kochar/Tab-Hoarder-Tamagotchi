import React from 'react';
import type {
  EvolutionStage,
  PetAccessoryId,
  PetAuraId,
  PetAvatarId,
  PetCustomization,
  PetMood,
  PetPaletteId,
} from '../utils/petEngine';

export interface FeedBurstEvent {
  id: number;
  label: string;
}

export interface PetSpriteProps {
  stage: EvolutionStage;
  mood: PetMood;
  tabCount: number;
  hp: number;
  oldestTabTitle?: string | null;
  oldestTabAge?: string | null;
  size?: number;
  showSpeechBubble?: boolean;
  feedBurst?: FeedBurstEvent | null;
  customization?: Partial<PetCustomization>;
  customSprite?: string[];
  isFocusing?: boolean;
  isSleeping?: boolean;
  siteReactionLine?: string | null;
  aura?: PetAuraId;
}

interface PaletteColors {
  main: string;
  shade: string;
  accent: string;
  belly: string;
}

const PALETTE_OVERRIDES: Record<Exclude<PetPaletteId, 'default'>, PaletteColors> = {
  sakura: {
    main: '#f472b6',
    shade: '#db2777',
    accent: '#fde047',
    belly: '#fce7f3',
  },
  cyber: {
    main: '#22d3ee',
    shade: '#0284c7',
    accent: '#e879f9',
    belly: '#cffafe',
  },
  golden: {
    main: '#facc15',
    shade: '#ca8a04',
    accent: '#fb923c',
    belly: '#fef9c3',
  },
  midnight: {
    main: '#a855f7',
    shade: '#6b21a8',
    accent: '#38bdf8',
    belly: '#e9d5ff',
  },
  matcha: {
    main: '#84cc16',
    shade: '#4d7c0f',
    accent: '#fbbf24',
    belly: '#ecfccb',
  },
  crimson: {
    main: '#ef4444',
    shade: '#991b1b',
    accent: '#fbbf24',
    belly: '#fee2e2',
  },
  frost: {
    main: '#38bdf8',
    shade: '#0369a1',
    accent: '#e0f2fe',
    belly: '#f0f9ff',
  },
  obsidian: {
    main: '#334155',
    shade: '#0f172a',
    accent: '#facc15',
    belly: '#cbd5e1',
  },
};

function resolveColors(
  mood: PetMood,
  palette: PetPaletteId,
  base: PaletteColors,
): PaletteColors {
  if (mood === 'critical') {
    return {
      main: '#f87171',
      shade: '#b91c1c',
      accent: '#fb923c',
      belly: '#fee2e2',
    };
  }
  if (mood === 'sick') {
    return {
      main: '#a3e635',
      shade: '#4d7c0f',
      accent: '#c084fc',
      belly: '#ecfccb',
    };
  }
  if (palette !== 'default') {
    return PALETTE_OVERRIDES[palette];
  }
  return base;
}

function truncateTitle(title: string, maxLen = 28): string {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

function buildSpeechLine(
  mood: PetMood,
  tabCount: number,
  oldestTabTitle?: string | null,
  oldestTabAge?: string | null,
  isFocusing = false,
  isSleeping = false,
  siteReactionLine?: string | null,
): string {
  if (isSleeping) {
    return `Zzz… dreaming of 3 tidy tabs… (click ☀️ to wake me!)`;
  }
  if (siteReactionLine && mood !== 'critical') {
    return siteReactionLine;
  }
  if (isFocusing) {
    return `🍅 Focus Mode ON! Deep work time — keep tabs steady for bonus 🪙 & XP!`;
  }

  const callout = oldestTabTitle
    ? `"${truncateTitle(oldestTabTitle)}"${oldestTabAge ? ` (${oldestTabAge})` : ''}`
    : null;

  if (mood === 'critical') {
    if (callout) {
      return `SOS! ${tabCount} tabs! Close ${callout} before I faint!`;
    }
    return `SOS! ${tabCount} tabs open! My RAM lungs are collapsing!`;
  }

  if (mood === 'sick') {
    if (callout) {
      return `Ugh… ${tabCount} tabs. Are you really reading ${callout}?`;
    }
    return `Ugh… ${tabCount} tabs is giving me a fever. Purge some!`;
  }

  if (mood === 'sweating') {
    if (callout) {
      return `${tabCount} tabs open… ${callout} is gathering dust!`;
    }
    return `Getting warm in here with ${tabCount} tabs open…`;
  }

  if (callout) {
    return `${tabCount} tidy tabs! Still keeping ${callout} around?`;
  }
  return `Ah, ${tabCount} clean tabs! Peak zen—feed me more XP!`;
}

const SPRITE_KEYFRAMES = `
  @keyframes tht-bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-5px); }
  }
  @keyframes tht-sweat-body {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-1px); }
    75% { transform: translateX(1px); }
  }
  @keyframes tht-wobble {
    0%, 100% { transform: rotate(0deg) translateY(0); }
    25% { transform: rotate(-4deg) translateY(1px); }
    75% { transform: rotate(4deg) translateY(1px); }
  }
  @keyframes tht-dizzy {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    20% { transform: translate(-2px, -1px) rotate(-6deg); }
    40% { transform: translate(2px, 1px) rotate(6deg); }
    60% { transform: translate(-2px, 1px) rotate(-5deg); }
    80% { transform: translate(2px, -1px) rotate(5deg); }
  }
  @keyframes tht-drop {
    0% { transform: translateY(0); opacity: 1; }
    80% { transform: translateY(3px); opacity: 0.9; }
    100% { transform: translateY(4px); opacity: 0; }
  }
  @keyframes tht-twinkle {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.35; transform: scale(0.9); }
  }
  @keyframes tht-orbit {
    0%, 100% { transform: translateX(-1px); }
    50% { transform: translateX(1px); }
  }
  @keyframes tht-burst-up {
    0% { opacity: 0; transform: translate(-50%, 6px) scale(0.8); }
    18% { opacity: 1; transform: translate(-50%, -4px) scale(1.08); }
    100% { opacity: 0; transform: translate(-50%, -32px) scale(1); }
  }
  @keyframes tht-heart-left {
    0% { opacity: 0; transform: translate(0, 6px) scale(0.7); }
    20% { opacity: 1; transform: translate(-12px, -4px) scale(1.1); }
    100% { opacity: 0; transform: translate(-24px, -28px) scale(0.9); }
  }
  @keyframes tht-heart-right {
    0% { opacity: 0; transform: translate(0, 6px) scale(0.7); }
    20% { opacity: 1; transform: translate(12px, -6px) scale(1.1); }
    100% { opacity: 0; transform: translate(24px, -30px) scale(0.9); }
  }
  @keyframes tht-heart-mid {
    0% { opacity: 0; transform: translate(0, 8px) scale(0.75); }
    22% { opacity: 1; transform: translate(2px, -8px) scale(1.15); }
    100% { opacity: 0; transform: translate(-3px, -36px) scale(0.9); }
  }
  @keyframes tht-sleep-breathe {
    0%, 100% { transform: scaleY(1) translateY(0); }
    50% { transform: scaleY(0.95) translateY(1px); }
  }
  @keyframes tht-zzz-float {
    0% { transform: translate(0, 1px); opacity: 0.35; }
    50% { transform: translate(1px, -2px); opacity: 1; }
    100% { transform: translate(2px, -4px); opacity: 0.2; }
  }
  @keyframes tht-aura-fall {
    0% { transform: translate(0, -10px) rotate(0deg); opacity: 0; }
    20% { opacity: 0.95; }
    80% { opacity: 0.85; }
    100% { transform: translate(8px, 18px) rotate(45deg); opacity: 0; }
  }
  @keyframes tht-aura-rise {
    0% { transform: translate(0, 12px) scale(0.7); opacity: 0; }
    35% { opacity: 1; }
    100% { transform: translate(-4px, -16px) scale(1.1); opacity: 0; }
  }
  @keyframes tht-aura-rain {
    0% { transform: translateY(-12px); opacity: 0; }
    25% { opacity: 1; }
    100% { transform: translateY(18px); opacity: 0; }
  }
  @keyframes tht-aura-orbit {
    0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.95; }
    50% { transform: translate(3px, -5px) scale(1.25); opacity: 0.45; }
  }
  .tht-aura-p { position: absolute; pointer-events: none; border-radius: 1px; }
  .tht-aura-sakura { animation: tht-aura-fall 2.6s linear infinite; }
  .tht-aura-firefly { animation: tht-aura-rise 2.4s ease-in-out infinite; border-radius: 999px; }
  .tht-aura-matrix { animation: tht-aura-rain 1.5s linear infinite; }
  .tht-aura-rainbow { animation: tht-aura-orbit 1.8s ease-in-out infinite; }
  .tht-anim-sleeping { animation: tht-sleep-breathe 2.6s ease-in-out infinite; transform-origin: center bottom; }
  .tht-zzz { animation: tht-zzz-float 2s steps(4, end) infinite; }
  .tht-anim-happy { animation: tht-bounce 1.2s steps(4, end) infinite; }
  .tht-anim-sweating { animation: tht-sweat-body 0.8s steps(2, end) infinite; }
  .tht-anim-sick { animation: tht-wobble 1.6s steps(4, end) infinite; transform-origin: center bottom; }
  .tht-anim-critical { animation: tht-dizzy 0.7s steps(4, end) infinite; transform-origin: center center; }
  .tht-sweat-drop { animation: tht-drop 1s steps(3, end) infinite; }
  .tht-sparkle { animation: tht-twinkle 1.1s steps(2, end) infinite; transform-origin: center; }
  .tht-dizzy-stars { animation: tht-orbit 0.6s steps(2, end) infinite; }
  .tht-burst-label { animation: tht-burst-up 1.05s ease-out forwards; }
  .tht-heart-1 { animation: tht-heart-left 0.95s ease-out forwards; }
  .tht-heart-2 { animation: tht-heart-mid 1.05s ease-out 0.06s forwards; opacity: 0; }
  .tht-heart-3 { animation: tht-heart-right 0.95s ease-out 0.12s forwards; opacity: 0; }
`;

function PixelHeartIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 9 8"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="0" width="2" height="1" fill="#f43f5e" />
      <rect x="6" y="0" width="2" height="1" fill="#f43f5e" />
      <rect x="0" y="1" width="4" height="2" fill="#f43f5e" />
      <rect x="5" y="1" width="4" height="2" fill="#f43f5e" />
      <rect x="1" y="1" width="1" height="1" fill="#fda4af" />
      <rect x="0" y="3" width="9" height="1" fill="#f43f5e" />
      <rect x="1" y="4" width="7" height="1" fill="#e11d48" />
      <rect x="2" y="5" width="5" height="1" fill="#e11d48" />
      <rect x="3" y="6" width="3" height="1" fill="#be123c" />
      <rect x="4" y="7" width="1" height="1" fill="#be123c" />
    </svg>
  );
}

function PixelEyes({ mood, y }: { mood: PetMood; y: number }) {
  if (mood === 'critical') {
    return (
      <g>
        <rect x="7" y={y} width="1" height="1" fill="#111827" />
        <rect x="9" y={y} width="1" height="1" fill="#111827" />
        <rect x="8" y={y + 1} width="1" height="1" fill="#111827" />
        <rect x="7" y={y + 2} width="1" height="1" fill="#111827" />
        <rect x="9" y={y + 2} width="1" height="1" fill="#111827" />
        <rect x="12" y={y} width="1" height="1" fill="#111827" />
        <rect x="14" y={y} width="1" height="1" fill="#111827" />
        <rect x="13" y={y + 1} width="1" height="1" fill="#111827" />
        <rect x="12" y={y + 2} width="1" height="1" fill="#111827" />
        <rect x="14" y={y + 2} width="1" height="1" fill="#111827" />
      </g>
    );
  }

  if (mood === 'sick') {
    return (
      <g>
        <rect x="7" y={y + 1} width="3" height="1" fill="#111827" />
        <rect x="8" y={y + 2} width="1" height="1" fill="#111827" />
        <rect x="12" y={y + 1} width="3" height="1" fill="#111827" />
        <rect x="13" y={y + 2} width="1" height="1" fill="#111827" />
      </g>
    );
  }

  if (mood === 'sweating') {
    return (
      <g>
        <rect x="7" y={y} width="2" height="2" fill="#111827" />
        <rect x="7" y={y} width="1" height="1" fill="#ffffff" />
        <rect x="13" y={y} width="2" height="2" fill="#111827" />
        <rect x="13" y={y} width="1" height="1" fill="#ffffff" />
        <rect x="10" y={y + 3} width="2" height="1" fill="#111827" />
      </g>
    );
  }

  return (
    <g>
      <rect x="7" y={y} width="2" height="2" fill="#111827" />
      <rect x="7" y={y} width="1" height="1" fill="#ffffff" />
      <rect x="13" y={y} width="2" height="2" fill="#111827" />
      <rect x="13" y={y} width="1" height="1" fill="#ffffff" />
      <rect x="6" y={y + 2} width="1" height="1" fill="#fb7185" />
      <rect x="15" y={y + 2} width="1" height="1" fill="#fb7185" />
      <rect x="9" y={y + 2} width="1" height="1" fill="#111827" />
      <rect x="10" y={y + 3} width="2" height="1" fill="#111827" />
      <rect x="12" y={y + 2} width="1" height="1" fill="#111827" />
    </g>
  );
}

function MoodOverlay({ mood }: { mood: PetMood }) {
  if (mood === 'happy') {
    return (
      <g className="tht-sparkle">
        <rect x="3" y="4" width="1" height="3" fill="#fde047" />
        <rect x="2" y="5" width="3" height="1" fill="#fde047" />
        <rect x="18" y="3" width="1" height="3" fill="#4ade80" />
        <rect x="17" y="4" width="3" height="1" fill="#4ade80" />
      </g>
    );
  }

  if (mood === 'sweating') {
    return (
      <g className="tht-sweat-drop">
        <rect x="17" y="5" width="1" height="1" fill="#38bdf8" />
        <rect x="16" y="6" width="3" height="2" fill="#38bdf8" />
        <rect x="17" y="6" width="1" height="1" fill="#e0f2fe" />
        <rect x="17" y="8" width="1" height="1" fill="#0284c7" />
      </g>
    );
  }

  if (mood === 'sick') {
    return (
      <g>
        <rect x="13" y="13" width="5" height="1" fill="#f8fafc" />
        <rect x="15" y="13" width="3" height="1" fill="#ef4444" />
        <rect x="18" y="12" width="2" height="3" fill="#ef4444" />
        <rect x="18" y="12" width="1" height="1" fill="#fca5a5" />
        <rect x="3" y="5" width="1" height="2" fill="#a855f7" />
        <rect x="4" y="4" width="1" height="1" fill="#c084fc" />
        <rect x="17" y="4" width="1" height="2" fill="#a855f7" />
      </g>
    );
  }

  return (
    <g className="tht-dizzy-stars">
      <rect x="4" y="2" width="2" height="2" fill="#facc15" />
      <rect x="10" y="1" width="2" height="2" fill="#ef4444" />
      <rect x="16" y="2" width="2" height="2" fill="#facc15" />
      <rect x="19" y="5" width="2" height="4" fill="#ef4444" />
      <rect x="19" y="10" width="2" height="2" fill="#ef4444" />
    </g>
  );
}

/**
 * Renders layerable pixel-art accessories (hats, glasses, headset, halo) over any avatar.
 */
function AccessoryOverlay({ accessory, eyeY }: { accessory: PetAccessoryId; eyeY: number }) {
  if (accessory === 'none') return null;

  if (accessory === 'crown') {
    return (
      <g>
        <rect x="7" y="3" width="1" height="3" fill="#facc15" />
        <rect x="10" y="2" width="2" height="4" fill="#facc15" />
        <rect x="14" y="3" width="1" height="3" fill="#facc15" />
        <rect x="7" y="4" width="8" height="2" fill="#eab308" />
        <rect x="8" y="4" width="1" height="1" fill="#ef4444" />
        <rect x="11" y="4" width="1" height="1" fill="#38bdf8" />
        <rect x="13" y="4" width="1" height="1" fill="#22c55e" />
      </g>
    );
  }

  if (accessory === 'wizard') {
    return (
      <g>
        <rect x="5" y="5" width="12" height="1" fill="#4c1d95" />
        <rect x="7" y="4" width="8" height="1" fill="#6d28d9" />
        <rect x="8" y="3" width="6" height="1" fill="#7c3aed" />
        <rect x="9" y="2" width="4" height="1" fill="#7c3aed" />
        <rect x="10" y="1" width="3" height="1" fill="#8b5cf6" />
        <rect x="10" y="4" width="2" height="1" fill="#facc15" />
      </g>
    );
  }

  if (accessory === 'sunglasses') {
    return (
      <g>
        <rect x="5" y={eyeY} width="12" height="1" fill="#0f172a" />
        <rect x="6" y={eyeY} width="4" height="2" fill="#020617" />
        <rect x="12" y={eyeY} width="4" height="2" fill="#020617" />
        <rect x="7" y={eyeY} width="1" height="1" fill="#ffffff" />
        <rect x="13" y={eyeY} width="1" height="1" fill="#ffffff" />
      </g>
    );
  }

  if (accessory === 'headphones') {
    return (
      <g>
        <rect x="6" y="4" width="10" height="1" fill="#38bdf8" />
        <rect x="5" y="5" width="1" height="5" fill="#0284c7" />
        <rect x="16" y="5" width="1" height="5" fill="#0284c7" />
        <rect x="4" y="8" width="2" height="4" fill="#0ea5e9" />
        <rect x="16" y="8" width="2" height="4" fill="#0ea5e9" />
        <rect x="4" y="9" width="1" height="2" fill="#e0f2fe" />
        <rect x="17" y="9" width="1" height="2" fill="#e0f2fe" />
      </g>
    );
  }

  if (accessory === 'beanie') {
    return (
      <g>
        <rect x="10" y="1" width="2" height="2" fill="#f8fafc" />
        <rect x="7" y="3" width="8" height="2" fill="#ef4444" />
        <rect x="6" y="5" width="10" height="1" fill="#b91c1c" />
        <rect x="8" y="3" width="2" height="2" fill="#fca5a5" />
        <rect x="12" y="3" width="2" height="2" fill="#fca5a5" />
      </g>
    );
  }

  if (accessory === 'halo') {
    return (
      <g className="tht-sparkle">
        <rect x="7" y="1" width="8" height="1" fill="#fde047" />
        <rect x="6" y="2" width="2" height="1" fill="#facc15" />
        <rect x="14" y="2" width="2" height="1" fill="#facc15" />
        <rect x="8" y="3" width="6" height="1" fill="#fef08a" />
      </g>
    );
  }

  if (accessory === 'bandana') {
    return (
      <g>
        <rect x="5" y="6" width="12" height="2" fill="#dc2626" />
        <rect x="9" y="6" width="4" height="2" fill="#cbd5e1" />
        <rect x="17" y="7" width="2" height="1" fill="#dc2626" />
        <rect x="18" y="8" width="2" height="1" fill="#ef4444" />
      </g>
    );
  }

  if (accessory === 'tophat') {
    return (
      <g>
        <rect x="6" y="5" width="10" height="1" fill="#0f172a" />
        <rect x="8" y="1" width="6" height="4" fill="#1e293b" />
        <rect x="8" y="4" width="6" height="1" fill="#facc15" />
      </g>
    );
  }

  if (accessory === 'visor') {
    return (
      <g>
        <rect x="5" y={eyeY} width="12" height="2" fill="#0284c7" />
        <rect x="6" y={eyeY} width="10" height="2" fill="#22d3ee" />
        <rect x="7" y={eyeY} width="3" height="1" fill="#e0f2fe" />
      </g>
    );
  }

  if (accessory === 'aura') {
    return (
      <g className="tht-sparkle">
        <rect x="7" y="1" width="8" height="1" fill="#facc15" />
        <rect x="6" y="2" width="10" height="2" fill="#a855f7" />
        <rect x="10" y="1" width="2" height="3" fill="#38bdf8" />
        <rect x="2" y="3" width="2" height="2" fill="#fde047" />
        <rect x="18" y="3" width="2" height="2" fill="#f472b6" />
      </g>
    );
  }

  // Party hat
  return (
    <g>
      <rect x="10" y="1" width="2" height="1" fill="#fde047" />
      <rect x="10" y="2" width="2" height="1" fill="#ec4899" />
      <rect x="9" y="3" width="4" height="1" fill="#38bdf8" />
      <rect x="8" y="4" width="6" height="1" fill="#a855f7" />
      <rect x="7" y="5" width="8" height="1" fill="#22c55e" />
    </g>
  );
}

/* ==================== CLASSIC EVOLVING AVATAR ==================== */

function PixelEggSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#fef3c7',
    shade: '#fde68a',
    accent: '#38bdf8',
    belly: '#ffffff',
  });
  return (
    <g>
      <rect x="7" y="19" width="8" height="1" fill="#0f172a" opacity="0.6" />
      <rect x="9" y="4" width="4" height="1" fill="#1e293b" />
      <rect x="7" y="5" width="2" height="1" fill="#1e293b" />
      <rect x="13" y="5" width="2" height="1" fill="#1e293b" />
      <rect x="6" y="6" width="1" height="2" fill="#1e293b" />
      <rect x="15" y="6" width="1" height="2" fill="#1e293b" />
      <rect x="5" y="8" width="1" height="7" fill="#1e293b" />
      <rect x="16" y="8" width="1" height="7" fill="#1e293b" />
      <rect x="6" y="15" width="1" height="2" fill="#1e293b" />
      <rect x="15" y="15" width="1" height="2" fill="#1e293b" />
      <rect x="7" y="17" width="8" height="1" fill="#1e293b" />
      <rect x="9" y="5" width="4" height="1" fill={c.main} />
      <rect x="7" y="6" width="8" height="2" fill={c.main} />
      <rect x="6" y="8" width="10" height="7" fill={c.main} />
      <rect x="7" y="15" width="8" height="2" fill={c.shade} />
      <rect x="14" y="8" width="2" height="7" fill={c.shade} />
      <rect x="7" y="7" width="2" height="2" fill="#ffffff" />
      <rect x="13" y="7" width="2" height="2" fill={c.accent} />
      <rect x="7" y="14" width="2" height="2" fill={c.accent} />
      <rect x="8" y="8" width="1" height="1" fill="#64748b" />
      <rect x="9" y="9" width="2" height="1" fill="#64748b" />
      <rect x="11" y="8" width="1" height="1" fill="#64748b" />
      <PixelEyes mood={mood} y={10} />
    </g>
  );
}

function SproutlingSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#4ade80',
    shade: '#16a34a',
    accent: '#22c55e',
    belly: '#dcfce7',
  });
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.6" />
      <rect x="10" y="4" width="2" height="3" fill="#15803d" />
      <rect x="7" y="3" width="3" height="2" fill={c.accent} />
      <rect x="12" y="2" width="3" height="2" fill={c.accent} />
      <rect x="8" y="3" width="1" height="1" fill="#bbf7d0" />
      <rect x="13" y="2" width="1" height="1" fill="#bbf7d0" />
      <rect x="7" y="7" width="8" height="1" fill="#0f172a" />
      <rect x="5" y="8" width="2" height="1" fill="#0f172a" />
      <rect x="15" y="8" width="2" height="1" fill="#0f172a" />
      <rect x="4" y="9" width="1" height="6" fill="#0f172a" />
      <rect x="17" y="9" width="1" height="6" fill="#0f172a" />
      <rect x="5" y="15" width="2" height="1" fill="#0f172a" />
      <rect x="15" y="15" width="2" height="1" fill="#0f172a" />
      <rect x="7" y="16" width="8" height="1" fill="#0f172a" />
      <rect x="7" y="8" width="8" height="1" fill={c.main} />
      <rect x="5" y="9" width="12" height="6" fill={c.main} />
      <rect x="7" y="15" width="8" height="1" fill={c.shade} />
      <rect x="15" y="9" width="2" height="6" fill={c.shade} />
      <rect x="8" y="13" width="6" height="2" fill={c.belly} />
      <rect x="6" y="17" width="3" height="2" fill={c.shade} />
      <rect x="13" y="17" width="3" height="2" fill={c.shade} />
      <PixelEyes mood={mood} y={10} />
    </g>
  );
}

function TabDragonSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#14b8a6',
    shade: '#0f766e',
    accent: '#6366f1',
    belly: '#fde047',
  });
  return (
    <g>
      <rect x="5" y="19" width="12" height="1" fill="#0f172a" opacity="0.6" />
      <rect x="2" y="8" width="3" height="4" fill={c.accent} />
      <rect x="1" y="7" width="2" height="2" fill={c.accent} />
      <rect x="17" y="8" width="3" height="4" fill={c.accent} />
      <rect x="19" y="7" width="2" height="2" fill={c.accent} />
      <rect x="6" y="4" width="2" height="2" fill="#facc15" />
      <rect x="14" y="4" width="2" height="2" fill="#facc15" />
      <rect x="6" y="6" width="10" height="1" fill="#0f172a" />
      <rect x="5" y="7" width="12" height="9" fill={c.main} />
      <rect x="15" y="7" width="2" height="9" fill={c.shade} />
      <rect x="5" y="16" width="12" height="1" fill="#0f172a" />
      <rect x="10" y="5" width="2" height="2" fill="#f59e0b" />
      <rect x="8" y="13" width="6" height="3" fill={c.belly} />
      <rect x="8" y="14" width="6" height="1" fill="#f59e0b" />
      <rect x="6" y="17" width="3" height="2" fill={c.shade} />
      <rect x="13" y="17" width="3" height="2" fill={c.shade} />
      <rect x="6" y="18" width="1" height="1" fill="#f8fafc" />
      <rect x="15" y="18" width="1" height="1" fill="#f8fafc" />
      <rect x="17" y="14" width="2" height="2" fill={c.shade} />
      <rect x="19" y="13" width="2" height="2" fill="#f97316" />
      <rect x="20" y="12" width="1" height="1" fill="#fde047" />
      <PixelEyes mood={mood} y={9} />
    </g>
  );
}

function CyberPhoenixSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#f97316',
    shade: '#c2410c',
    accent: '#22d3ee',
    belly: '#fef08a',
  });
  return (
    <g>
      <rect x="5" y="19" width="12" height="1" fill="#0f172a" opacity="0.6" />
      {/* Fiery neon wings */}
      <rect x="1" y="7" width="4" height="5" fill={c.accent} />
      <rect x="0" y="6" width="2" height="3" fill="#fde047" />
      <rect x="17" y="7" width="4" height="5" fill={c.accent} />
      <rect x="20" y="6" width="2" height="3" fill="#fde047" />
      {/* Flame crest */}
      <rect x="9" y="3" width="4" height="2" fill="#fde047" />
      <rect x="10" y="2" width="2" height="1" fill="#ef4444" />
      {/* Body */}
      <rect x="6" y="6" width="10" height="10" fill={c.main} />
      <rect x="14" y="6" width="2" height="10" fill={c.shade} />
      <rect x="8" y="13" width="6" height="3" fill={c.belly} />
      {/* Tail feathers */}
      <rect x="9" y="16" width="4" height="2" fill={c.accent} />
      <rect x="10" y="18" width="2" height="1" fill="#fde047" />
      <PixelEyes mood={mood} y={9} />
    </g>
  );
}

function CosmicLeviathanSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#6366f1',
    shade: '#3730a3',
    accent: '#38bdf8',
    belly: '#e0e7ff',
  });
  return (
    <g>
      <rect x="4" y="19" width="14" height="1" fill="#0f172a" opacity="0.6" />
      {/* Celestial fins */}
      <rect x="1" y="6" width="4" height="6" fill={c.accent} />
      <rect x="17" y="6" width="4" height="6" fill={c.accent} />
      <rect x="2" y="5" width="2" height="2" fill="#facc15" />
      <rect x="18" y="5" width="2" height="2" fill="#facc15" />
      {/* Starlight horns */}
      <rect x="6" y="3" width="2" height="3" fill="#fde047" />
      <rect x="14" y="3" width="2" height="3" fill="#fde047" />
      <rect x="10" y="4" width="2" height="2" fill="#f472b6" />
      {/* Cosmic body */}
      <rect x="5" y="6" width="12" height="10" fill={c.main} />
      <rect x="15" y="6" width="2" height="10" fill={c.shade} />
      <rect x="8" y="13" width="6" height="3" fill={c.belly} />
      {/* Orbiting star dust */}
      <rect x="3" y="14" width="1" height="1" fill="#fde047" />
      <rect x="19" y="14" width="1" height="1" fill="#f472b6" />
      <rect x="7" y="16" width="8" height="2" fill={c.shade} />
      <PixelEyes mood={mood} y={9} />
    </g>
  );
}

function AstralEmperorSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#9333ea',
    shade: '#4c1d95',
    accent: '#facc15',
    belly: '#fef08a',
  });
  return (
    <g>
      <rect x="4" y="19" width="14" height="1" fill="#0f172a" opacity="0.6" />
      {/* Sovereign golden wings */}
      <rect x="0" y="5" width="5" height="7" fill={c.accent} />
      <rect x="1" y="7" width="3" height="4" fill="#38bdf8" />
      <rect x="17" y="5" width="5" height="7" fill={c.accent} />
      <rect x="18" y="7" width="3" height="4" fill="#38bdf8" />
      {/* Imperial star crown */}
      <rect x="6" y="2" width="2" height="4" fill={c.accent} />
      <rect x="10" y="1" width="2" height="5" fill="#fde047" />
      <rect x="14" y="2" width="2" height="4" fill={c.accent} />
      {/* Body */}
      <rect x="5" y="6" width="12" height="10" fill={c.main} />
      <rect x="15" y="6" width="2" height="10" fill={c.shade} />
      <rect x="8" y="12" width="6" height="4" fill={c.belly} />
      <rect x="7" y="16" width="8" height="2" fill={c.accent} />
      <PixelEyes mood={mood} y={8} />
    </g>
  );
}

/* ==================== 9 STANDALONE AVATARS ==================== */

function NekoSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#fb923c',
    shade: '#ea580c',
    accent: '#fda4af',
    belly: '#ffedd5',
  });
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.6" />
      {/* Pointy cat ears */}
      <rect x="5" y="5" width="3" height="3" fill={c.main} />
      <rect x="6" y="6" width="1" height="1" fill={c.accent} />
      <rect x="14" y="5" width="3" height="3" fill={c.main} />
      <rect x="15" y="6" width="1" height="1" fill={c.accent} />
      {/* Head & body */}
      <rect x="5" y="7" width="12" height="9" fill={c.main} />
      <rect x="15" y="7" width="2" height="9" fill={c.shade} />
      {/* Forehead stripes */}
      <rect x="10" y="7" width="2" height="2" fill={c.shade} />
      {/* Belly & paws */}
      <rect x="8" y="13" width="6" height="3" fill={c.belly} />
      <rect x="6" y="16" width="3" height="2" fill={c.belly} />
      <rect x="13" y="16" width="3" height="2" fill={c.belly} />
      {/* Whiskers */}
      <rect x="3" y="11" width="2" height="1" fill="#cbd5e1" />
      <rect x="17" y="11" width="2" height="1" fill="#cbd5e1" />
      {/* Curled tail */}
      <rect x="17" y="14" width="2" height="2" fill={c.shade} />
      <rect x="18" y="12" width="2" height="2" fill={c.main} />
      <PixelEyes mood={mood} y={10} />
    </g>
  );
}

function CapybaraSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#a16207',
    shade: '#713f12',
    accent: '#fb923c',
    belly: '#d97706',
  });
  return (
    <g>
      <rect x="5" y="19" width="12" height="1" fill="#0f172a" opacity="0.6" />
      {/* Iconic yuzu orange on head */}
      <rect x="10" y="4" width="2" height="2" fill="#f97316" />
      <rect x="11" y="3" width="1" height="1" fill="#22c55e" />
      {/* Round ears */}
      <rect x="5" y="6" width="2" height="2" fill={c.shade} />
      <rect x="15" y="6" width="2" height="2" fill={c.shade} />
      {/* Chunky capybara body */}
      <rect x="4" y="7" width="14" height="9" fill={c.main} />
      <rect x="16" y="7" width="2" height="9" fill={c.shade} />
      {/* Snout */}
      <rect x="8" y="12" width="6" height="3" fill={c.belly} />
      <rect x="10" y="12" width="2" height="1" fill="#292524" />
      {/* Stubby legs */}
      <rect x="6" y="16" width="3" height="2" fill={c.shade} />
      <rect x="13" y="16" width="3" height="2" fill={c.shade} />
      <PixelEyes mood={mood} y={9} />
    </g>
  );
}

function ShibaSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#f59e0b',
    shade: '#b45309',
    accent: '#ef4444',
    belly: '#fef3c7',
  });
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.6" />
      {/* Shiba triangular ears */}
      <rect x="5" y="5" width="3" height="3" fill={c.main} />
      <rect x="14" y="5" width="3" height="3" fill={c.main} />
      {/* Face & cream cheeks */}
      <rect x="5" y="7" width="12" height="9" fill={c.main} />
      <rect x="6" y="12" width="10" height="4" fill={c.belly} />
      {/* Cute white eyebrows */}
      <rect x="7" y="8" width="2" height="1" fill={c.belly} />
      <rect x="13" y="8" width="2" height="1" fill={c.belly} />
      {/* Red bandana collar */}
      <rect x="6" y="15" width="10" height="1" fill={c.accent} />
      <rect x="10" y="16" width="2" height="1" fill={c.accent} />
      {/* Paws & curly tail */}
      <rect x="6" y="17" width="3" height="1" fill={c.belly} />
      <rect x="13" y="17" width="3" height="1" fill={c.belly} />
      <rect x="17" y="12" width="2" height="3" fill={c.main} />
      <PixelEyes mood={mood} y={10} />
    </g>
  );
}

function AxolotlSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#f9a8d4',
    shade: '#f472b6',
    accent: '#ec4899',
    belly: '#fdf2f8',
  });
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.6" />
      {/* Frilly side gills */}
      <rect x="2" y="7" width="3" height="1" fill={c.accent} />
      <rect x="1" y="9" width="4" height="1" fill={c.accent} />
      <rect x="2" y="11" width="3" height="1" fill={c.accent} />
      <rect x="17" y="7" width="3" height="1" fill={c.accent} />
      <rect x="17" y="9" width="4" height="1" fill={c.accent} />
      <rect x="17" y="11" width="3" height="1" fill={c.accent} />
      {/* Round axolotl head & body */}
      <rect x="5" y="6" width="12" height="10" fill={c.main} />
      <rect x="15" y="6" width="2" height="10" fill={c.shade} />
      <rect x="8" y="13" width="6" height="3" fill={c.belly} />
      {/* Tiny feet & fin tail */}
      <rect x="6" y="16" width="3" height="2" fill={c.shade} />
      <rect x="13" y="16" width="3" height="2" fill={c.shade} />
      <rect x="17" y="14" width="3" height="2" fill={c.main} />
      <PixelEyes mood={mood} y={9} />
    </g>
  );
}

function RoboBuddySprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#94a3b8',
    shade: '#475569',
    accent: '#38bdf8',
    belly: '#0f172a',
  });
  const ledColor =
    mood === 'critical'
      ? '#ef4444'
      : mood === 'sick'
        ? '#a3e635'
        : mood === 'sweating'
          ? '#facc15'
          : '#22d3ee';
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.6" />
      {/* Antenna */}
      <rect x="10" y="3" width="2" height="2" fill={c.accent} />
      <rect x="10" y="5" width="2" height="1" fill={c.shade} />
      {/* Metal chassis */}
      <rect x="5" y="6" width="12" height="10" fill={c.main} />
      <rect x="15" y="6" width="2" height="10" fill={c.shade} />
      {/* CRT Visor */}
      <rect x="6" y="8" width="10" height="5" fill="#0f172a" />
      {/* Glowing LED eyes */}
      <rect x="7" y="9" width="2" height="2" fill={ledColor} />
      <rect x="13" y="9" width="2" height="2" fill={ledColor} />
      <rect x="9" y="12" width="4" height="1" fill={ledColor} />
      {/* Chest lights & treads */}
      <rect x="8" y="14" width="2" height="1" fill="#22c55e" />
      <rect x="12" y="14" width="2" height="1" fill="#f59e0b" />
      <rect x="6" y="16" width="3" height="2" fill={c.shade} />
      <rect x="13" y="16" width="3" height="2" fill={c.shade} />
    </g>
  );
}

function CozyGhostSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#f8fafc',
    shade: '#cbd5e1',
    accent: '#a855f7',
    belly: '#e2e8f0',
  });
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.35" />
      {/* Rounded ghost dome */}
      <rect x="8" y="5" width="6" height="1" fill={c.main} />
      <rect x="6" y="6" width="10" height="2" fill={c.main} />
      <rect x="5" y="8" width="12" height="8" fill={c.main} />
      <rect x="15" y="8" width="2" height="8" fill={c.shade} />
      {/* Wavy bottom */}
      <rect x="5" y="16" width="3" height="2" fill={c.main} />
      <rect x="10" y="16" width="2" height="2" fill={c.main} />
      <rect x="14" y="16" width="3" height="2" fill={c.shade} />
      <PixelEyes mood={mood} y={10} />
    </g>
  );
}

function KitsuneSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#f97316',
    shade: '#c2410c',
    accent: '#ef4444',
    belly: '#fff7ed',
  });
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.6" />
      {/* Tall fox ears */}
      <rect x="5" y="4" width="3" height="4" fill={c.main} />
      <rect x="6" y="5" width="1" height="2" fill={c.belly} />
      <rect x="14" y="4" width="3" height="4" fill={c.main} />
      <rect x="15" y="5" width="1" height="2" fill={c.belly} />
      {/* Mystical red forehead mark */}
      <rect x="10" y="7" width="2" height="1" fill={c.accent} />
      {/* Body */}
      <rect x="5" y="7" width="12" height="9" fill={c.main} />
      <rect x="7" y="13" width="8" height="3" fill={c.belly} />
      {/* Fluffy white-tipped tail */}
      <rect x="17" y="11" width="3" height="5" fill={c.main} />
      <rect x="18" y="9" width="3" height="3" fill={c.belly} />
      {/* Paws */}
      <rect x="6" y="16" width="3" height="2" fill={c.shade} />
      <rect x="13" y="16" width="3" height="2" fill={c.shade} />
      <PixelEyes mood={mood} y={10} />
    </g>
  );
}

function CosmoAlienSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#4ade80',
    shade: '#15803d',
    accent: '#a855f7',
    belly: '#bbf7d0',
  });
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.5" />
      {/* Twin glowing antennae */}
      <rect x="7" y="3" width="1" height="3" fill={c.shade} />
      <rect x="6" y="2" width="2" height="2" fill="#facc15" />
      <rect x="14" y="3" width="1" height="3" fill={c.shade} />
      <rect x="14" y="2" width="2" height="2" fill="#facc15" />
      {/* Alien head & space suit */}
      <rect x="5" y="6" width="12" height="7" fill={c.main} />
      <rect x="6" y="13" width="10" height="4" fill={c.accent} />
      <rect x="9" y="14" width="4" height="2" fill="#38bdf8" />
      <rect x="7" y="17" width="3" height="1" fill={c.shade} />
      <rect x="12" y="17" width="3" height="1" fill={c.shade} />
      <PixelEyes mood={mood} y={8} />
    </g>
  );
}

function MechaKingSprite({ mood, palette }: { mood: PetMood; palette: PetPaletteId }) {
  const c = resolveColors(mood, palette, {
    main: '#e2e8f0',
    shade: '#475569',
    accent: '#ef4444',
    belly: '#38bdf8',
  });
  const eyeGlow = mood === 'critical' ? '#ef4444' : '#facc15';
  return (
    <g>
      <rect x="4" y="19" width="14" height="1" fill="#0f172a" opacity="0.65" />
      {/* V-fin mech crest */}
      <rect x="5" y="3" width="3" height="2" fill="#facc15" />
      <rect x="14" y="3" width="3" height="2" fill="#facc15" />
      <rect x="10" y="4" width="2" height="2" fill={c.accent} />
      {/* Jet shoulder pauldrons */}
      <rect x="2" y="7" width="3" height="5" fill={c.accent} />
      <rect x="17" y="7" width="3" height="5" fill={c.accent} />
      {/* Armored torso & helmet */}
      <rect x="5" y="6" width="12" height="10" fill={c.main} />
      <rect x="15" y="6" width="2" height="10" fill={c.shade} />
      {/* Visor slit */}
      <rect x="6" y="8" width="10" height="3" fill="#0f172a" />
      <rect x="7" y="9" width="3" height="1" fill={eyeGlow} />
      <rect x="12" y="9" width="3" height="1" fill={eyeGlow} />
      {/* Core reactor */}
      <rect x="9" y="13" width="4" height="2" fill={c.belly} />
      {/* Mech boots */}
      <rect x="5" y="16" width="4" height="2" fill={c.shade} />
      <rect x="13" y="16" width="4" height="2" fill={c.shade} />
    </g>
  );
}

function CustomDesignedSprite({ cells }: { cells?: string[] }) {
  const safeCells = Array.isArray(cells) && cells.length === 144 ? cells : [];
  return (
    <g>
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.55" />
      {safeCells.map((color, idx) => {
        if (!color) return null;
        const col = idx % 12;
        const row = Math.floor(idx / 12);
        return (
          <rect
            key={idx}
            x={5 + col}
            y={6 + row}
            width="1"
            height="1"
            fill={color}
          />
        );
      })}
    </g>
  );
}

function renderAvatarSprite(
  avatar: PetAvatarId,
  stage: EvolutionStage,
  mood: PetMood,
  palette: PetPaletteId,
  customSprite?: string[],
): { node: React.ReactNode; eyeY: number } {
  if (avatar === 'custom') {
    return { node: <CustomDesignedSprite cells={customSprite} />, eyeY: 9 };
  }
  if (avatar === 'neko') return { node: <NekoSprite mood={mood} palette={palette} />, eyeY: 10 };
  if (avatar === 'capybara')
    return { node: <CapybaraSprite mood={mood} palette={palette} />, eyeY: 9 };
  if (avatar === 'shiba') return { node: <ShibaSprite mood={mood} palette={palette} />, eyeY: 10 };
  if (avatar === 'axolotl')
    return { node: <AxolotlSprite mood={mood} palette={palette} />, eyeY: 9 };
  if (avatar === 'bot') return { node: <RoboBuddySprite mood={mood} palette={palette} />, eyeY: 9 };
  if (avatar === 'ghost')
    return { node: <CozyGhostSprite mood={mood} palette={palette} />, eyeY: 10 };
  if (avatar === 'fox') return { node: <KitsuneSprite mood={mood} palette={palette} />, eyeY: 10 };
  if (avatar === 'alien')
    return { node: <CosmoAlienSprite mood={mood} palette={palette} />, eyeY: 8 };
  if (avatar === 'mecha')
    return { node: <MechaKingSprite mood={mood} palette={palette} />, eyeY: 9 };

  // Classic evolving line
  if (stage === 'Astral Emperor') {
    return { node: <AstralEmperorSprite mood={mood} palette={palette} />, eyeY: 8 };
  }
  if (stage === 'Cosmic Leviathan') {
    return { node: <CosmicLeviathanSprite mood={mood} palette={palette} />, eyeY: 9 };
  }
  if (stage === 'Cyber Phoenix') {
    return { node: <CyberPhoenixSprite mood={mood} palette={palette} />, eyeY: 9 };
  }
  if (stage === 'Tab Dragon') {
    return { node: <TabDragonSprite mood={mood} palette={palette} />, eyeY: 9 };
  }
  if (stage === 'Sproutling') {
    return { node: <SproutlingSprite mood={mood} palette={palette} />, eyeY: 10 };
  }
  return { node: <PixelEggSprite mood={mood} palette={palette} />, eyeY: 10 };
}

function AuraParticleLayer({ aura }: { aura: PetAuraId }) {
  if (aura === 'none') return null;

  if (aura === 'sakura') {
    const petals = [
      { left: '10%', top: '14%', delay: '0s', color: '#f9a8d4' },
      { left: '34%', top: '8%', delay: '0.7s', color: '#fbcfe8' },
      { left: '66%', top: '10%', delay: '1.3s', color: '#f472b6' },
      { left: '84%', top: '20%', delay: '0.4s', color: '#f9a8d4' },
      { left: '22%', top: '34%', delay: '1.8s', color: '#fbcfe8' },
    ];
    return (
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
        {petals.map((p, idx) => (
          <span
            key={idx}
            className="tht-aura-p tht-aura-sakura"
            style={{
              left: p.left,
              top: p.top,
              width: '5px',
              height: '4px',
              background: p.color,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    );
  }

  if (aura === 'fireflies') {
    const flies = [
      { left: '12%', top: '65%', delay: '0s' },
      { left: '28%', top: '76%', delay: '0.8s' },
      { left: '72%', top: '68%', delay: '0.3s' },
      { left: '86%', top: '55%', delay: '1.4s' },
      { left: '50%', top: '80%', delay: '1.9s' },
    ];
    return (
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
        {flies.map((f, idx) => (
          <span
            key={idx}
            className="tht-aura-p tht-aura-firefly"
            style={{
              left: f.left,
              top: f.top,
              width: '4px',
              height: '4px',
              background: '#fef08a',
              boxShadow: '0 0 6px #facc15',
              animationDelay: f.delay,
            }}
          />
        ))}
      </div>
    );
  }

  if (aura === 'matrix') {
    const drops = [
      { left: '12%', top: '10%', delay: '0s' },
      { left: '28%', top: '4%', delay: '0.5s' },
      { left: '68%', top: '8%', delay: '0.2s' },
      { left: '84%', top: '12%', delay: '0.9s' },
      { left: '50%', top: '2%', delay: '1.1s' },
    ];
    return (
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
        {drops.map((d, idx) => (
          <span
            key={idx}
            className="tht-aura-p tht-aura-matrix"
            style={{
              left: d.left,
              top: d.top,
              width: '3px',
              height: '8px',
              background: 'linear-gradient(180deg, transparent, #4ade80)',
              animationDelay: d.delay,
            }}
          />
        ))}
      </div>
    );
  }

  // Rainbow sparkle aura
  const stars = [
    { left: '8%', top: '24%', delay: '0s', color: '#f43f5e' },
    { left: '18%', top: '68%', delay: '0.3s', color: '#fb923c' },
    { left: '48%', top: '8%', delay: '0.6s', color: '#facc15' },
    { left: '82%', top: '22%', delay: '0.9s', color: '#4ade80' },
    { left: '84%', top: '66%', delay: '1.2s', color: '#38bdf8' },
    { left: '48%', top: '84%', delay: '1.5s', color: '#c084fc' },
  ];
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
      {stars.map((s, idx) => (
        <span
          key={idx}
          className="tht-aura-p tht-aura-rainbow"
          style={{
            left: s.left,
            top: s.top,
            width: '5px',
            height: '5px',
            background: s.color,
            boxShadow: `0 0 6px ${s.color}`,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}

export const PetSprite: React.FC<PetSpriteProps> = ({
  stage,
  mood,
  tabCount,
  hp,
  oldestTabTitle,
  oldestTabAge,
  size = 112,
  showSpeechBubble = true,
  feedBurst = null,
  customization,
  customSprite,
  isFocusing = false,
  isSleeping = false,
  siteReactionLine = null,
  aura = 'none',
}) => {
  const avatar: PetAvatarId = customization?.avatar ?? 'classic';
  const accessory: PetAccessoryId = customization?.accessory ?? 'none';
  const palette: PetPaletteId = customization?.palette ?? 'default';

  const animClass = isSleeping ? 'tht-anim-sleeping' : `tht-anim-${mood}`;
  const speech = buildSpeechLine(
    mood,
    tabCount,
    oldestTabTitle,
    oldestTabAge,
    isFocusing,
    isSleeping,
    siteReactionLine,
  );
  const { node: avatarNode, eyeY } = renderAvatarSprite(
    avatar,
    stage,
    mood,
    palette,
    customSprite,
  );

  const moodHex =
    mood === 'critical'
      ? '#ef4444'
      : mood === 'sick'
        ? '#f97316'
        : mood === 'sweating'
          ? '#f59e0b'
          : '#22c55e';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: showSpeechBubble ? '8px' : '0',
      }}
    >
      <style>{SPRITE_KEYFRAMES}</style>

      {showSpeechBubble && (
        <div
          style={{
            position: 'relative',
            width: '100%',
            background: '#0f172a',
            border: `2px solid ${moodHex}`,
            borderRadius: '8px',
            padding: '8px 11px',
            fontSize: '12.5px',
            lineHeight: 1.45,
            color: '#f1f5f9',
            fontFamily: '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
            boxShadow: '0 3px 0 rgba(0, 0, 0, 0.45)',
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
          title={oldestTabTitle ? `Oldest untouched tab: ${oldestTabTitle}` : undefined}
        >
          <span>{speech}</span>
          <div
            style={{
              position: 'absolute',
              bottom: '-6px',
              left: '50%',
              transform: 'translateX(-50%) rotate(45deg)',
              width: '8px',
              height: '8px',
              background: '#0f172a',
              borderRight: `2px solid ${moodHex}`,
              borderBottom: `2px solid ${moodHex}`,
            }}
          />
        </div>
      )}

      <div
        style={{
          position: 'relative',
          width: `${size}px`,
          height: `${size}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AuraParticleLayer aura={aura} />
        {feedBurst && (
          <div
            key={feedBurst.id}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 4,
              overflow: 'visible',
            }}
          >
            <span
              className="tht-burst-label"
              style={{
                position: 'absolute',
                top: '4px',
                left: '50%',
                whiteSpace: 'nowrap',
                fontSize: '12px',
                fontWeight: 900,
                fontFamily: '"Courier New", Courier, monospace',
                color: '#4ade80',
                textShadow: '0 2px 0 #052e16, 0 0 8px rgba(74, 222, 128, 0.75)',
              }}
            >
              {feedBurst.label}
            </span>
            <span
              className="tht-heart-1"
              style={{ position: 'absolute', top: '16px', left: '26%' }}
            >
              <PixelHeartIcon size={13} />
            </span>
            <span
              className="tht-heart-2"
              style={{ position: 'absolute', top: '10px', left: '46%' }}
            >
              <PixelHeartIcon size={15} />
            </span>
            <span
              className="tht-heart-3"
              style={{ position: 'absolute', top: '16px', right: '24%' }}
            >
              <PixelHeartIcon size={13} />
            </span>
          </div>
        )}

        <div
          className={animClass}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          role="img"
          aria-label={`${stage} pet feeling ${mood} with ${hp} HP`}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 22 22"
            shapeRendering="crispEdges"
            xmlns="http://www.w3.org/2000/svg"
          >
            {avatarNode}
            <AccessoryOverlay accessory={accessory} eyeY={eyeY} />
            {isSleeping ? (
              <g>
                {/* Cozy blue & gold nightcap */}
                <rect x="6" y="4" width="10" height="2" fill="#312e81" />
                <rect x="7" y="3" width="8" height="1" fill="#4f46e5" />
                <rect x="9" y="2" width="6" height="1" fill="#6366f1" />
                <rect x="13" y="1" width="3" height="1" fill="#4f46e5" />
                <rect x="16" y="2" width="2" height="2" fill="#f8fafc" />
                <rect x="9" y="4" width="1" height="1" fill="#fde047" />
                <rect x="12" y="3" width="1" height="1" fill="#fde047" />
                {/* Animated floating Zzz pixels */}
                <g className="tht-zzz">
                  <rect x="17" y="5" width="3" height="1" fill="#93c5fd" />
                  <rect x="18" y="6" width="1" height="1" fill="#93c5fd" />
                  <rect x="17" y="7" width="3" height="1" fill="#93c5fd" />
                  <rect x="19" y="1" width="2" height="1" fill="#c7d2fe" />
                  <rect x="19" y="2" width="2" height="1" fill="#c7d2fe" />
                </g>
              </g>
            ) : (
              <>
                {isFocusing && accessory !== 'sunglasses' && accessory !== 'visor' && (
                  <g>
                    {/* Pixel study glasses + glowing focus spark */}
                    <rect x="6" y={eyeY} width="4" height="2" fill="none" stroke="#38bdf8" strokeWidth="0.6" />
                    <rect x="12" y={eyeY} width="4" height="2" fill="none" stroke="#38bdf8" strokeWidth="0.6" />
                    <rect x="10" y={eyeY} width="2" height="1" fill="#38bdf8" />
                    <rect x="2" y="2" width="2" height="2" fill="#f43f5e" />
                    <rect x="3" y="1" width="1" height="1" fill="#4ade80" />
                  </g>
                )}
                <MoodOverlay mood={mood} />
              </>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};

export default PetSprite;
