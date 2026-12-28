import { CUSTOM_GRID_SIZE } from './petEngine';

const SHARE_PREFIX = 'THT1:';
const HEX_PATTERN = /^#[0-9a-fA-F]{3,8}$/;
const EXPECTED_CELLS = CUSTOM_GRID_SIZE * CUSTOM_GRID_SIZE;

/**
 * Encodes a 12x12 custom pixel sprite into a compact, copy-pasteable `THT1:...` share code.
 */
export function encodeCustomSpriteCode(cells: string[]): string {
  const palette: string[] = [];
  const colorToIdx = new Map<string, number>();

  const indices: number[] = [];
  for (let i = 0; i < EXPECTED_CELLS; i++) {
    const raw = cells[i] ?? '';
    if (!raw || !HEX_PATTERN.test(raw)) {
      indices.push(0);
      continue;
    }
    const hex = raw.toLowerCase();
    let idx = colorToIdx.get(hex);
    if (idx === undefined) {
      palette.push(hex);
      idx = palette.length; // 1-based index (0 = transparent)
      colorToIdx.set(hex, idx);
    }
    indices.push(idx);
  }

  // Compact run-length encoding: [paletteIdx, runLength] pairs
  const rle: number[] = [];
  let i = 0;
  while (i < indices.length) {
    const val = indices[i]!;
    let count = 1;
    while (i + count < indices.length && indices[i + count] === val) {
      count += 1;
    }
    rle.push(val, count);
    i += count;
  }

  const payload = JSON.stringify({ p: palette, r: rle });
  return `${SHARE_PREFIX}${btoa(payload)}`;
}

/**
 * Decodes and strictly validates a `THT1:...` share code back into a 144-cell sprite array.
 * Returns `null` if the code is malformed or invalid.
 */
export function decodeCustomSpriteCode(rawCode: string): string[] | null {
  if (!rawCode || typeof rawCode !== 'string') return null;
  const trimmed = rawCode.trim();
  if (!trimmed.startsWith(SHARE_PREFIX)) return null;

  try {
    const json = atob(trimmed.slice(SHARE_PREFIX.length));
    const parsed = JSON.parse(json) as { p?: unknown; r?: unknown };
    if (!Array.isArray(parsed.p) || !Array.isArray(parsed.r)) return null;

    const palette: string[] = [];
    for (const color of parsed.p) {
      if (typeof color !== 'string' || !HEX_PATTERN.test(color)) return null;
      palette.push(color.toLowerCase());
    }

    const cells: string[] = [];
    if (parsed.r.length % 2 !== 0) return null;
    for (let i = 0; i < parsed.r.length; i += 2) {
      const idx = parsed.r[i];
      const count = parsed.r[i + 1];
      if (
        typeof idx !== 'number' ||
        typeof count !== 'number' ||
        !Number.isInteger(idx) ||
        !Number.isInteger(count) ||
        idx < 0 ||
        idx > palette.length ||
        count <= 0 ||
        cells.length + count > EXPECTED_CELLS
      ) {
        return null;
      }
      const hex = idx === 0 ? '' : (palette[idx - 1] ?? '');
      for (let k = 0; k < count; k++) {
        cells.push(hex);
      }
    }

    if (cells.length !== EXPECTED_CELLS) return null;
    return cells;
  } catch {
    return null;
  }
}

/**
 * Renders the 12x12 custom sprite onto an offscreen canvas and downloads a crisp transparent PNG sticker.
 */
export function downloadCustomSpritePng(cells: string[], filename = 'tabby-custom-pet.png'): boolean {
  try {
    const scale = 16; // 12 * 16 = 192x192 crisp pixel sticker
    const canvas = document.createElement('canvas');
    canvas.width = CUSTOM_GRID_SIZE * scale;
    canvas.height = CUSTOM_GRID_SIZE * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < EXPECTED_CELLS; i++) {
      const color = cells[i];
      if (!color || !HEX_PATTERN.test(color)) continue;
      const col = i % CUSTOM_GRID_SIZE;
      const row = Math.floor(i / CUSTOM_GRID_SIZE);
      ctx.fillStyle = color;
      ctx.fillRect(col * scale, row * scale, scale, scale);
    }

    const dataUrl = canvas.toDataURL('image/png');
    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    return true;
  } catch {
    return false;
  }
}
