import React from 'react';
import type { EvolutionStage, PetMood } from '../utils/petEngine';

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
): string {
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
        {/* Left X eye */}
        <rect x="7" y={y} width="1" height="1" fill="#111827" />
        <rect x="9" y={y} width="1" height="1" fill="#111827" />
        <rect x="8" y={y + 1} width="1" height="1" fill="#111827" />
        <rect x="7" y={y + 2} width="1" height="1" fill="#111827" />
        <rect x="9" y={y + 2} width="1" height="1" fill="#111827" />
        {/* Right X eye */}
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
        {/* Droopy half-closed eyes */}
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
        {/* Wide worried eyes */}
        <rect x="7" y={y} width="2" height="2" fill="#111827" />
        <rect x="7" y={y} width="1" height="1" fill="#ffffff" />
        <rect x="13" y={y} width="2" height="2" fill="#111827" />
        <rect x="13" y={y} width="1" height="1" fill="#ffffff" />
        {/* Worried mouth */}
        <rect x="10" y={y + 3} width="2" height="1" fill="#111827" />
      </g>
    );
  }

  // Happy eyes + smile
  return (
    <g>
      <rect x="7" y={y} width="2" height="2" fill="#111827" />
      <rect x="7" y={y} width="1" height="1" fill="#ffffff" />
      <rect x="13" y={y} width="2" height="2" fill="#111827" />
      <rect x="13" y={y} width="1" height="1" fill="#ffffff" />
      {/* Blush */}
      <rect x="6" y={y + 2} width="1" height="1" fill="#fb7185" />
      <rect x="15" y={y + 2} width="1" height="1" fill="#fb7185" />
      {/* Smile */}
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
        {/* Pixel thermometer sticking out */}
        <rect x="13" y="13" width="5" height="1" fill="#f8fafc" />
        <rect x="15" y="13" width="3" height="1" fill="#ef4444" />
        <rect x="18" y="12" width="2" height="3" fill="#ef4444" />
        <rect x="18" y="12" width="1" height="1" fill="#fca5a5" />
        {/* Fever waves */}
        <rect x="3" y="5" width="1" height="2" fill="#a855f7" />
        <rect x="4" y="4" width="1" height="1" fill="#c084fc" />
        <rect x="17" y="4" width="1" height="2" fill="#a855f7" />
      </g>
    );
  }

  // Critical: dizzy stars + red exclamation
  return (
    <g className="tht-dizzy-stars">
      <rect x="4" y="2" width="2" height="2" fill="#facc15" />
      <rect x="10" y="1" width="2" height="2" fill="#ef4444" />
      <rect x="16" y="2" width="2" height="2" fill="#facc15" />
      {/* Alert exclamation */}
      <rect x="19" y="5" width="2" height="4" fill="#ef4444" />
      <rect x="19" y="10" width="2" height="2" fill="#ef4444" />
    </g>
  );
}

function PixelEggSprite({ mood }: { mood: PetMood }) {
  const shellMain = mood === 'sick' ? '#d9f99d' : mood === 'critical' ? '#fecaca' : '#fef3c7';
  const shellShade = mood === 'sick' ? '#bef264' : mood === 'critical' ? '#fca5a5' : '#fde68a';
  const spotColor = mood === 'critical' ? '#ef4444' : '#38bdf8';

  return (
    <g>
      {/* Shadow */}
      <rect x="7" y="19" width="8" height="1" fill="#0f172a" opacity="0.6" />
      {/* Egg outline */}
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
      {/* Egg fill */}
      <rect x="9" y="5" width="4" height="1" fill={shellMain} />
      <rect x="7" y="6" width="8" height="2" fill={shellMain} />
      <rect x="6" y="8" width="10" height="7" fill={shellMain} />
      <rect x="7" y="15" width="8" height="2" fill={shellShade} />
      <rect x="14" y="8" width="2" height="7" fill={shellShade} />
      {/* Highlight */}
      <rect x="7" y="7" width="2" height="2" fill="#ffffff" />
      {/* Pixel spots */}
      <rect x="13" y="7" width="2" height="2" fill={spotColor} />
      <rect x="7" y="14" width="2" height="2" fill={spotColor} />
      {/* Zigzag crack near top */}
      <rect x="8" y="8" width="1" height="1" fill="#64748b" />
      <rect x="9" y="9" width="2" height="1" fill="#64748b" />
      <rect x="11" y="8" width="1" height="1" fill="#64748b" />
      <PixelEyes mood={mood} y={10} />
      <MoodOverlay mood={mood} />
    </g>
  );
}

function SproutlingSprite({ mood }: { mood: PetMood }) {
  const bodyMain = mood === 'sick' ? '#a3e635' : mood === 'critical' ? '#f87171' : '#4ade80';
  const bodyShade = mood === 'sick' ? '#65a30d' : mood === 'critical' ? '#dc2626' : '#16a34a';
  const leafColor = mood === 'critical' ? '#fb923c' : '#22c55e';

  return (
    <g>
      {/* Shadow */}
      <rect x="6" y="19" width="10" height="1" fill="#0f172a" opacity="0.6" />
      {/* Sprout stem & leaves */}
      <rect x="10" y="4" width="2" height="3" fill="#15803d" />
      <rect x="7" y="3" width="3" height="2" fill={leafColor} />
      <rect x="12" y="2" width="3" height="2" fill={leafColor} />
      <rect x="8" y="3" width="1" height="1" fill="#bbf7d0" />
      <rect x="13" y="2" width="1" height="1" fill="#bbf7d0" />
      {/* Body outline */}
      <rect x="7" y="7" width="8" height="1" fill="#0f172a" />
      <rect x="5" y="8" width="2" height="1" fill="#0f172a" />
      <rect x="15" y="8" width="2" height="1" fill="#0f172a" />
      <rect x="4" y="9" width="1" height="6" fill="#0f172a" />
      <rect x="17" y="9" width="1" height="6" fill="#0f172a" />
      <rect x="5" y="15" width="2" height="1" fill="#0f172a" />
      <rect x="15" y="15" width="2" height="1" fill="#0f172a" />
      <rect x="7" y="16" width="8" height="1" fill="#0f172a" />
      {/* Body fill */}
      <rect x="7" y="8" width="8" height="1" fill={bodyMain} />
      <rect x="5" y="9" width="12" height="6" fill={bodyMain} />
      <rect x="7" y="15" width="8" height="1" fill={bodyShade} />
      <rect x="15" y="9" width="2" height="6" fill={bodyShade} />
      {/* Belly */}
      <rect x="8" y="13" width="6" height="2" fill="#dcfce7" />
      {/* Stubby feet */}
      <rect x="6" y="17" width="3" height="2" fill={bodyShade} />
      <rect x="13" y="17" width="3" height="2" fill={bodyShade} />
      <PixelEyes mood={mood} y={10} />
      <MoodOverlay mood={mood} />
    </g>
  );
}

function TabDragonSprite({ mood }: { mood: PetMood }) {
  const scaleMain = mood === 'sick' ? '#84cc16' : mood === 'critical' ? '#ef4444' : '#14b8a6';
  const scaleDark = mood === 'sick' ? '#4d7c0f' : mood === 'critical' ? '#991b1b' : '#0f766e';
  const wingColor = mood === 'critical' ? '#fb923c' : '#6366f1';
  const bellyColor = '#fde047';

  return (
    <g>
      {/* Shadow */}
      <rect x="5" y="19" width="12" height="1" fill="#0f172a" opacity="0.6" />
      {/* Pixel wings */}
      <rect x="2" y="8" width="3" height="4" fill={wingColor} />
      <rect x="1" y="7" width="2" height="2" fill={wingColor} />
      <rect x="17" y="8" width="3" height="4" fill={wingColor} />
      <rect x="19" y="7" width="2" height="2" fill={wingColor} />
      {/* Golden horns */}
      <rect x="6" y="4" width="2" height="2" fill="#facc15" />
      <rect x="14" y="4" width="2" height="2" fill="#facc15" />
      {/* Head & body */}
      <rect x="6" y="6" width="10" height="1" fill="#0f172a" />
      <rect x="5" y="7" width="12" height="9" fill={scaleMain} />
      <rect x="15" y="7" width="2" height="9" fill={scaleDark} />
      <rect x="5" y="16" width="12" height="1" fill="#0f172a" />
      {/* Crown crest */}
      <rect x="10" y="5" width="2" height="2" fill="#f59e0b" />
      {/* Dragon belly scales */}
      <rect x="8" y="13" width="6" height="3" fill={bellyColor} />
      <rect x="8" y="14" width="6" height="1" fill="#f59e0b" />
      {/* Claws */}
      <rect x="6" y="17" width="3" height="2" fill={scaleDark} />
      <rect x="13" y="17" width="3" height="2" fill={scaleDark} />
      <rect x="6" y="18" width="1" height="1" fill="#f8fafc" />
      <rect x="15" y="18" width="1" height="1" fill="#f8fafc" />
      {/* Flame tail */}
      <rect x="17" y="14" width="2" height="2" fill={scaleDark} />
      <rect x="19" y="13" width="2" height="2" fill="#f97316" />
      <rect x="20" y="12" width="1" height="1" fill="#fde047" />
      <PixelEyes mood={mood} y={9} />
      <MoodOverlay mood={mood} />
    </g>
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
}) => {
  const animClass = `tht-anim-${mood}`;
  const speech = buildSpeechLine(mood, tabCount, oldestTabTitle, oldestTabAge);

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
            border: `2px solid ${
              mood === 'critical'
                ? '#ef4444'
                : mood === 'sick'
                  ? '#f97316'
                  : mood === 'sweating'
                    ? '#f59e0b'
                    : '#22c55e'
            }`,
            borderRadius: '6px',
            padding: '7px 10px',
            fontSize: '11px',
            lineHeight: 1.4,
            color: '#e2e8f0',
            fontFamily: '"Courier New", Courier, monospace',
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
              borderRight: `2px solid ${
                mood === 'critical'
                  ? '#ef4444'
                  : mood === 'sick'
                    ? '#f97316'
                    : mood === 'sweating'
                      ? '#f59e0b'
                      : '#22c55e'
              }`,
              borderBottom: `2px solid ${
                mood === 'critical'
                  ? '#ef4444'
                  : mood === 'sick'
                    ? '#f97316'
                    : mood === 'sweating'
                      ? '#f59e0b'
                      : '#22c55e'
              }`,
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
            {stage === 'Pixel Egg' && <PixelEggSprite mood={mood} />}
            {stage === 'Sproutling' && <SproutlingSprite mood={mood} />}
            {stage === 'Tab Dragon' && <TabDragonSprite mood={mood} />}
          </svg>
        </div>
      </div>
    </div>
  );
};

export default PetSprite;
