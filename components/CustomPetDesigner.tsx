import React, { useState } from 'react';
import { PetSprite } from './PetSprite';
import {
  CUSTOM_GRID_SIZE,
  createDefaultCustomSprite,
  type EvolutionStage,
  type PetCustomization,
  type PetMood,
} from '../utils/petEngine';
import {
  decodeCustomSpriteCode,
  downloadCustomSpritePng,
  encodeCustomSpriteCode,
} from '../utils/spriteCodec';

export interface CustomPetDesignerProps {
  initialCells: string[];
  stage: EvolutionStage;
  mood: PetMood;
  tabCount: number;
  hp: number;
  customization: PetCustomization;
  themeBackground: string;
  onSave: (cells: string[]) => Promise<void> | void;
  onBack: () => void;
}

const BRUSH_COLORS = [
  '#38bdf8',
  '#4ade80',
  '#facc15',
  '#fb923c',
  '#f43f5e',
  '#f472b6',
  '#a855f7',
  '#f8fafc',
  '#94a3b8',
  '#0f172a',
] as const;

function buildTemplate(rows: string[], map: Record<string, string>): string[] {
  const cells: string[] = [];
  for (const row of rows) {
    for (const ch of row) {
      cells.push(map[ch] ?? '');
    }
  }
  return cells;
}

const HEART_TEMPLATE = buildTemplate(
  [
    '............',
    '..rrr..rrr..',
    '.rrrrrrrrrr.',
    '.rrwrrrrrrr.',
    '.rrkrrrrkrr.',
    '.rrrrrrrrrr.',
    '..rrrkkr....',
    '...rrrrrr...',
    '....rrrr....',
    '.....rr.....',
    '............',
    '............',
  ],
  { '.': '', r: '#f43f5e', w: '#fda4af', k: '#0f172a' },
);

const ALIEN_TEMPLATE = buildTemplate(
  [
    '..y......y..',
    '...g....g...',
    '..gggggggg..',
    '.gggggggggg.',
    '.ggkggggkgg.',
    '.gggggggggg.',
    '..ggkkkkgg..',
    '...pppppp...',
    '..ppcppcpp..',
    '..pp....pp..',
    '............',
    '............',
  ],
  { '.': '', y: '#facc15', g: '#4ade80', k: '#0f172a', p: '#a855f7', c: '#38bdf8' },
);

export const CustomPetDesigner: React.FC<CustomPetDesignerProps> = ({
  initialCells,
  stage,
  mood,
  tabCount,
  hp,
  customization,
  themeBackground,
  onSave,
  onBack,
}) => {
  const [cells, setCells] = useState<string[]>(() =>
    initialCells.length === CUSTOM_GRID_SIZE * CUSTOM_GRID_SIZE
      ? [...initialCells]
      : createDefaultCustomSprite(),
  );
  const [brush, setBrush] = useState<string>('#38bdf8');
  const [eraser, setEraser] = useState(false);
  const [mirror, setMirror] = useState(true);
  const [isPainting, setIsPainting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [shareNote, setShareNote] = useState<string | null>(null);

  const flashNote = (msg: string) => {
    setShareNote(msg);
    window.setTimeout(() => {
      setShareNote((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  const handleCopyShareCode = async () => {
    try {
      const code = encodeCustomSpriteCode(cells);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        flashNote('📋 Share code copied! Send it to a friend.');
      } else {
        setImportOpen(true);
        setImportDraft(code);
        flashNote('Copy the code from the box below!');
      }
    } catch {
      const code = encodeCustomSpriteCode(cells);
      setImportOpen(true);
      setImportDraft(code);
      flashNote('Copy the code from the box below!');
    }
  };

  const handleImportCode = () => {
    const decoded = decodeCustomSpriteCode(importDraft);
    if (!decoded) {
      flashNote('Invalid share code — must start with THT1:');
      return;
    }
    setCells(decoded);
    setImportOpen(false);
    setImportDraft('');
    flashNote('✓ Custom pet imported! Hit Save & Equip.');
  };

  const handleDownloadPng = () => {
    const ok = downloadCustomSpritePng(cells);
    flashNote(ok ? '🖼 Downloaded 192×192 PNG sticker!' : 'Could not export PNG.');
  };

  const paintCell = (idx: number, forceErase = false) => {
    const nextColor = forceErase || eraser ? '' : brush;
    setCells((prev) => {
      const next = [...prev];
      next[idx] = nextColor;
      if (mirror) {
        const row = Math.floor(idx / CUSTOM_GRID_SIZE);
        const col = idx % CUSTOM_GRID_SIZE;
        const mirrorCol = CUSTOM_GRID_SIZE - 1 - col;
        next[row * CUSTOM_GRID_SIZE + mirrorCol] = nextColor;
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSave(cells);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        userSelect: 'none',
      }}
      onMouseUp={() => setIsPainting(false)}
      onMouseLeave={() => setIsPainting(false)}
    >
      {/* Live Animated Preview */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '8px 10px',
          borderRadius: '8px',
          border: '2px solid #2a3958',
          background: themeBackground,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#fef08a' }}>
            ✏️ PIXEL DESIGNER
          </span>
          <span style={{ fontSize: '11.5px', color: '#cbd5e1', lineHeight: 1.4 }}>
            Click &amp; drag to draw your own 12×12 Tamagotchi! Hats still fit on top.
          </span>
        </div>
        <div style={{ flexShrink: 0 }}>
          <PetSprite
            stage={stage}
            mood={mood}
            tabCount={tabCount}
            hp={hp}
            size={64}
            showSpeechBubble={false}
            customization={{ ...customization, avatar: 'custom' }}
            customSprite={cells}
          />
        </div>
      </div>

      {/* Tool Controls: Mirror, Eraser, Templates */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
        <button
          type="button"
          onClick={() => setMirror((m) => !m)}
          style={{
            padding: '4px 7px',
            borderRadius: '4px',
            border: `1px solid ${mirror ? '#38bdf8' : '#334155'}`,
            background: mirror ? 'rgba(56, 189, 248, 0.2)' : '#0b1120',
            color: mirror ? '#bae6fd' : '#94a3b8',
            fontFamily: 'inherit',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ⇄ Mirror {mirror ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => setEraser((e) => !e)}
          style={{
            padding: '4px 7px',
            borderRadius: '4px',
            border: `1px solid ${eraser ? '#facc15' : '#334155'}`,
            background: eraser ? 'rgba(250, 204, 21, 0.18)' : '#0b1120',
            color: eraser ? '#fef08a' : '#cbd5e1',
            fontFamily: 'inherit',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          🧹 Eraser
        </button>
        <button
          type="button"
          onClick={() => setCells(createDefaultCustomSprite())}
          style={{
            padding: '4px 6px',
            borderRadius: '4px',
            border: '1px solid #334155',
            background: '#0b1120',
            color: '#cbd5e1',
            fontFamily: 'inherit',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Blob
        </button>
        <button
          type="button"
          onClick={() => setCells([...HEART_TEMPLATE])}
          style={{
            padding: '4px 6px',
            borderRadius: '4px',
            border: '1px solid #334155',
            background: '#0b1120',
            color: '#cbd5e1',
            fontFamily: 'inherit',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Heart
        </button>
        <button
          type="button"
          onClick={() => setCells([...ALIEN_TEMPLATE])}
          style={{
            padding: '4px 6px',
            borderRadius: '4px',
            border: '1px solid #334155',
            background: '#0b1120',
            color: '#cbd5e1',
            fontFamily: 'inherit',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Alien
        </button>
        <button
          type="button"
          onClick={() => setCells(Array(CUSTOM_GRID_SIZE * CUSTOM_GRID_SIZE).fill(''))}
          style={{
            padding: '4px 6px',
            borderRadius: '4px',
            border: '1px solid rgba(239, 68, 68, 0.45)',
            background: 'rgba(239, 68, 68, 0.14)',
            color: '#fca5a5',
            fontFamily: 'inherit',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Clear
        </button>
      </div>

      {/* Color Swatches */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '4px' }}>
        {BRUSH_COLORS.map((hex) => {
          const selected = !eraser && brush === hex;
          return (
            <button
              key={hex}
              type="button"
              onClick={() => {
                setBrush(hex);
                setEraser(false);
              }}
              aria-label={`Select color ${hex}`}
              style={{
                height: '20px',
                borderRadius: '4px',
                background: hex,
                border: selected ? '2px solid #ffffff' : '1px solid #334155',
                boxShadow: selected ? '0 0 0 1px #facc15' : 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            />
          );
        })}
      </div>

      {/* 12x12 Interactive Pixel Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${CUSTOM_GRID_SIZE}, 1fr)`,
          gap: '1px',
          background: '#1e293b',
          border: '2px solid #334155',
          borderRadius: '6px',
          padding: '2px',
          aspectRatio: '1 / 1',
          width: '100%',
          maxWidth: 'min(100%, 300px)',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {cells.map((color, idx) => (
          <div
            key={idx}
            onMouseDown={(e) => {
              e.preventDefault();
              setIsPainting(true);
              paintCell(idx, e.button === 2);
            }}
            onMouseEnter={(e) => {
              if (isPainting) {
                paintCell(idx, e.buttons === 2);
              }
            }}
            style={{
              background: color || '#090f1c',
              cursor: 'crosshair',
              borderRadius: '1px',
            }}
          />
        ))}
      </div>

      {/* Share Code, Import & PNG Sticker Export */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px' }}>
        <button
          type="button"
          onClick={() => void handleCopyShareCode()}
          style={{
            padding: '5px 4px',
            borderRadius: '5px',
            border: '1px solid #38bdf8',
            background: 'rgba(56, 189, 248, 0.14)',
            color: '#e0f2fe',
            fontFamily: 'inherit',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          📋 Copy Code
        </button>
        <button
          type="button"
          onClick={() => setImportOpen((prev) => !prev)}
          style={{
            padding: '5px 4px',
            borderRadius: '5px',
            border: '1px solid #a855f7',
            background: 'rgba(168, 85, 247, 0.16)',
            color: '#f3e8ff',
            fontFamily: 'inherit',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          📥 Import
        </button>
        <button
          type="button"
          onClick={handleDownloadPng}
          style={{
            padding: '5px 4px',
            borderRadius: '5px',
            border: '1px solid #facc15',
            background: 'rgba(250, 204, 21, 0.14)',
            color: '#fef08a',
            fontFamily: 'inherit',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          🖼 PNG
        </button>
      </div>

      {importOpen && (
        <div style={{ display: 'flex', gap: '5px' }}>
          <input
            type="text"
            value={importDraft}
            onChange={(e) => setImportDraft(e.target.value)}
            placeholder="Paste THT1:... share code"
            aria-label="Custom pet share code"
            style={{
              flex: 1,
              minWidth: 0,
              padding: '5px 8px',
              borderRadius: '5px',
              border: '1px solid #334155',
              background: '#0b1120',
              color: '#f8fafc',
              fontFamily: 'inherit',
              fontSize: '11.5px',
            }}
          />
          <button
            type="button"
            onClick={handleImportCode}
            style={{
              padding: '5px 10px',
              borderRadius: '5px',
              border: '1px solid #22c55e',
              background: 'rgba(34, 197, 94, 0.2)',
              color: '#bbf7d0',
              fontFamily: 'inherit',
              fontSize: '11.5px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            Load
          </button>
        </div>
      )}

      {shareNote && (
        <div
          role="status"
          style={{
            padding: '5px 8px',
            borderRadius: '5px',
            background: 'rgba(56, 189, 248, 0.14)',
            border: '1px solid #38bdf8',
            color: '#e0f2fe',
            fontSize: '11.5px',
            fontWeight: 700,
            textAlign: 'center',
          }}
        >
          {shareNote}
        </div>
      )}

      {/* Save & Back */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '6px' }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            padding: '7px 8px',
            borderRadius: '6px',
            border: '1px solid #334155',
            background: '#0f172a',
            color: '#cbd5e1',
            fontFamily: 'inherit',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ← Back
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          style={{
            padding: '7px 8px',
            borderRadius: '6px',
            border: '2px solid #86efac',
            background: 'linear-gradient(180deg, #22c55e 0%, #16a34a 100%)',
            color: '#052e16',
            fontFamily: 'inherit',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          {saving ? 'Saving...' : '✓ Save & Equip Custom Pet'}
        </button>
      </div>
    </div>
  );
};
