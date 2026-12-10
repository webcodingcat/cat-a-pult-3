import { palette } from './palette';

export interface Sprites {
  /** Draws the sprite of a colour centred on a field point; radius 0.5 field units at scale 1. */
  draw(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    color: number,
    x: number,
    y: number,
    scale?: number,
    alpha?: number,
  ): void;
  /** Rebuilds all sprites for a device-pixel size of one field unit. */
  rebuild(unit: number): void;
}

// The glow reaches this many field units beyond the bubble edge.
const GLOW = 0.2;
const HALF = 0.5 + GLOW;

export function createSprites(): Sprites {
  let unit = 1;
  let images: ImageBitmap[] = [];

  const build = (color: string) => {
    const size = Math.max(1, Math.ceil(HALF * 2 * unit));
    const cv = new OffscreenCanvas(size, size);
    const g = cv.getContext('2d');
    if (!g) return cv.transferToImageBitmap();
    const c = size / 2;
    const r = 0.5 * unit;
    g.fillStyle = color;
    g.shadowColor = color;
    g.shadowBlur = GLOW * unit;
    g.beginPath();
    g.arc(c, c, r, 0, Math.PI * 2);
    g.fill();
    g.shadowBlur = 0;
    const hi = g.createRadialGradient(
      c - r * 0.35,
      c - r * 0.4,
      0,
      c - r * 0.35,
      c - r * 0.4,
      r * 0.8,
    );
    hi.addColorStop(0, 'rgba(255,255,255,0.6)');
    hi.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = hi;
    g.beginPath();
    g.arc(c, c, r, 0, Math.PI * 2);
    g.fill();
    return cv.transferToImageBitmap();
  };

  return {
    rebuild(u) {
      unit = u;
      images = palette.bubbles.map(build);
    },
    draw(ctx, color, x, y, scale = 1, alpha = 1) {
      const img = images[color];
      if (!img) return;
      const s = (HALF * 2 * scale) / img.width;
      const w = img.width * s;
      if (alpha !== 1) ctx.globalAlpha = alpha;
      ctx.drawImage(img, x - w / 2, y - w / 2, w, w);
      if (alpha !== 1) ctx.globalAlpha = 1;
    },
  };
}
