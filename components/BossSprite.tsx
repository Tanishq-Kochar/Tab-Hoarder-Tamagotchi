import React from 'react';
import type { BossId } from '../utils/petEngine';

export interface BossSpriteProps {
  bossId: BossId;
  size?: number;
}

/**
 * Self-contained 16x16 retro pixel-art SVG boss sprites for Tabzilla, RAM Monster, and Hoard Hydra.
 */
export const BossSprite: React.FC<BossSpriteProps> = ({ bossId, size = 44 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {bossId === 'tabzilla' && (
        <g>
          {/* Dorsal spikes */}
          <rect x="6" y="1" width="2" height="2" fill="#facc15" />
          <rect x="9" y="2" width="2" height="2" fill="#facc15" />
          {/* Kaiju body */}
          <rect x="4" y="3" width="8" height="9" fill="#16a34a" />
          <rect x="3" y="5" width="10" height="6" fill="#22c55e" />
          <rect x="11" y="4" width="2" height="8" fill="#15803d" />
          {/* Glowing red eyes + fangs */}
          <rect x="5" y="5" width="2" height="2" fill="#ef4444" />
          <rect x="9" y="5" width="2" height="2" fill="#ef4444" />
          <rect x="5" y="8" width="6" height="2" fill="#0f172a" />
          <rect x="6" y="8" width="1" height="1" fill="#f8fafc" />
          <rect x="9" y="8" width="1" height="1" fill="#f8fafc" />
          {/* Claws & tail */}
          <rect x="2" y="8" width="2" height="2" fill="#15803d" />
          <rect x="12" y="9" width="3" height="2" fill="#15803d" />
          <rect x="4" y="12" width="3" height="3" fill="#15803d" />
          <rect x="9" y="12" width="3" height="3" fill="#15803d" />
        </g>
      )}

      {bossId === 'ram_monster' && (
        <g>
          {/* Memory chip pins on top & bottom */}
          <rect x="4" y="1" width="1" height="2" fill="#facc15" />
          <rect x="7" y="1" width="2" height="2" fill="#facc15" />
          <rect x="11" y="1" width="1" height="2" fill="#facc15" />
          {/* Glitchy purple RAM body */}
          <rect x="3" y="3" width="10" height="9" fill="#7c3aed" />
          <rect x="2" y="4" width="12" height="7" fill="#9333ea" />
          <rect x="11" y="3" width="2" height="9" fill="#581c87" />
          {/* Cyan CRT eyes & jagged grin */}
          <rect x="4" y="5" width="3" height="2" fill="#22d3ee" />
          <rect x="9" y="5" width="3" height="2" fill="#22d3ee" />
          <rect x="5" y="5" width="1" height="1" fill="#ffffff" />
          <rect x="10" y="5" width="1" height="1" fill="#ffffff" />
          <rect x="4" y="9" width="8" height="2" fill="#0f172a" />
          <rect x="5" y="9" width="1" height="1" fill="#22d3ee" />
          <rect x="8" y="10" width="1" height="1" fill="#22d3ee" />
          <rect x="10" y="9" width="1" height="1" fill="#22d3ee" />
          {/* Gold connector feet */}
          <rect x="4" y="12" width="2" height="3" fill="#eab308" />
          <rect x="7" y="12" width="2" height="2" fill="#eab308" />
          <rect x="10" y="12" width="2" height="3" fill="#eab308" />
        </g>
      )}

      {bossId === 'hoard_hydra' && (
        <g>
          {/* Twin dragon heads */}
          <rect x="2" y="2" width="4" height="4" fill="#dc2626" />
          <rect x="10" y="2" width="4" height="4" fill="#dc2626" />
          <rect x="3" y="3" width="1" height="1" fill="#fde047" />
          <rect x="12" y="3" width="1" height="1" fill="#fde047" />
          {/* Fiery crests */}
          <rect x="2" y="1" width="2" height="1" fill="#f97316" />
          <rect x="12" y="1" width="2" height="1" fill="#f97316" />
          {/* Armored core body */}
          <rect x="4" y="5" width="8" height="7" fill="#b91c1c" />
          <rect x="5" y="6" width="6" height="5" fill="#ef4444" />
          <rect x="6" y="8" width="4" height="3" fill="#facc15" />
          {/* Wings */}
          <rect x="1" y="7" width="3" height="4" fill="#7f1d1d" />
          <rect x="12" y="7" width="3" height="4" fill="#7f1d1d" />
          {/* Claws */}
          <rect x="4" y="12" width="3" height="3" fill="#7f1d1d" />
          <rect x="9" y="12" width="3" height="3" fill="#7f1d1d" />
        </g>
      )}
    </svg>
  );
};
