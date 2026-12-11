// Pixel-art versions of the desktop's icons. An emoji or a vector icon is drawn once at a
// large size, shrunk to a small grid, snapped to hard edges and a limited palette, then
// shown scaled up without smoothing.
import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

const S = 128; // side of the large drawing the grid is taken from

// Shrinks an S x S drawing to a GRID x GRID picture and returns it as an image address.
// crop = fit the square around what was actually drawn, so the picture fills its box.
const toGrid = (src: Uint8ClampedArray, GRID: number, { crop, threshold }: { crop: boolean; threshold: number }): string | null => {
  let ox = 0, oy = 0, side = S;
  if (crop) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++)
        if (src[(y * S + x) * 4 + 3] > 20) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 < 0) return null;
    side = Math.max(x1 - x0, y1 - y0) + 1;
    ox = x0 - (side - (x1 - x0 + 1)) / 2;
    oy = y0 - (side - (y1 - y0 + 1)) / 2;
  }
  const cell = side / GRID;
  const small = document.createElement("canvas");
  small.width = small.height = GRID;
  const sctx = small.getContext("2d")!;
  const out = sctx.createImageData(GRID, GRID);
  // six levels a channel: the old 216-colour "web safe" palette
  const snap = (v: number) => Math.round(v / 51) * 51;
  let any = false;
  for (let gy = 0; gy < GRID; gy++)
    for (let gx = 0; gx < GRID; gx++) {
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      const ys = Math.floor(oy + gy * cell), ye = Math.max(ys + 1, Math.floor(oy + (gy + 1) * cell));
      const xs = Math.floor(ox + gx * cell), xe = Math.max(xs + 1, Math.floor(ox + (gx + 1) * cell));
      for (let y = ys; y < ye; y++)
        for (let x = xs; x < xe; x++) {
          n++;
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const i = (y * S + x) * 4;
          const al = src[i + 3];
          r += src[i] * al;
          g += src[i + 1] * al;
          b += src[i + 2] * al;
          a += al;
        }
      const o = (gy * GRID + gx) * 4;
      // a pixel is either there or not: no soft edges
      if (a / n >= threshold) {
        out.data[o] = snap(r / a);
        out.data[o + 1] = snap(g / a);
        out.data[o + 2] = snap(b / a);
        out.data[o + 3] = 255;
        any = true;
      }
    }
  if (!any) return null;
  sctx.putImageData(out, 0, 0);
  return small.toDataURL();
};

const bigCanvas = () => {
  const c = document.createElement("canvas");
  c.width = c.height = S;
  return { c, ctx: c.getContext("2d", { willReadFrequently: true })! };
};

const imgStyle = (size: number, inline: boolean): React.CSSProperties => ({
  width: size,
  height: size,
  imageRendering: "pixelated",
  display: inline ? "inline-block" : "block",
  verticalAlign: inline ? "-0.15em" : undefined,
  flexShrink: 0,
});

// ---------- emoji ----------
const emojiCache = new Map<string, string | null>();

// grid = pixels per side of the drawing (16 is a small Windows 95 icon)
const pixelateEmoji = (emoji: string, grid: number): string | null => {
  const key = `${grid}:${emoji}`;
  if (emojiCache.has(key)) return emojiCache.get(key)!;
  let url: string | null = null;
  try {
    const { ctx } = bigCanvas();
    ctx.font = `${S * 0.7}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, S / 2, S / 2);
    url = toGrid(ctx.getImageData(0, 0, S, S).data, grid, { crop: true, threshold: 110 });
  } catch {
    url = null;
  }
  emojiCache.set(key, url);
  return url;
};

// keep `size` a whole multiple of `grid` so every drawn pixel comes out the same size on screen
export const PixelEmoji = ({ emoji, size, grid = 16, inline = false }: { emoji: string; size: number; grid?: number; inline?: boolean }) => {
  const url = useMemo(() => pixelateEmoji(emoji, grid), [emoji, grid]);
  // if the browser could not draw it, show the plain emoji
  if (!url) return <span style={{ fontSize: size * 0.8, lineHeight: 1 }}>{emoji}</span>;
  return <img src={url} alt="" aria-hidden draggable={false} width={size} height={size} style={imgStyle(size, inline)} />;
};

// ---------- vector icons ----------
const svgCache = new Map<string, Promise<string | null>>();

// Draws a copy of the icon, in the colour it has on the page, and shrinks it to the grid.
const pixelateSvg = (svg: SVGSVGElement, color: string, grid: number, key: string): Promise<string | null> => {
  const hit = svgCache.get(key);
  if (hit) return hit;
  const job = new Promise<string | null>((resolve) => {
    try {
      const copy = svg.cloneNode(true) as SVGSVGElement;
      const vb = svg.viewBox.baseVal;
      const ratio = vb && vb.width > 0 && vb.height > 0 ? vb.width / vb.height : 1;
      const w = ratio >= 1 ? S : S * ratio;
      const h = ratio >= 1 ? S / ratio : S;
      copy.removeAttribute("class");
      copy.setAttribute("width", String(w));
      copy.setAttribute("height", String(h));
      copy.setAttribute("style", `color: ${color}`);
      const img = new Image();
      img.onload = () => {
        try {
          const { ctx } = bigCanvas();
          ctx.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
          resolve(toGrid(ctx.getImageData(0, 0, S, S).data, grid, { crop: false, threshold: 90 }));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
    } catch {
      resolve(null);
    }
  });
  svgCache.set(key, job);
  return job;
};

// Wrap a vector icon (lucide, Font Awesome, a hand-written <svg>) to show it as pixel art.
// The icon itself stays in the page, hidden, so its colour and shape are read from it;
// until the pixel version is ready, or if it cannot be made, the plain icon shows.
// A colour that changes on hover is not followed.
export const PixelSvg = ({ size, grid, inline = false, children }: { size: number; grid?: number; inline?: boolean; children: ReactNode }) => {
  // small icons are drawn pixel for pixel; larger ones on a grid half their size
  const g = grid ?? (size <= 20 ? size : Math.round(size / 2));
  const holder = useRef<HTMLSpanElement>(null);
  const wanted = useRef("");
  const mounted = useRef(true);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  // after every render: if the icon or its colour changed, draw it again
  useLayoutEffect(() => {
    const svg = holder.current?.querySelector("svg");
    if (!svg) return;
    const color = getComputedStyle(svg).color;
    const key = `${g}|${color}|${svg.getAttribute("viewBox")}|${svg.getAttribute("stroke-width")}|${svg.innerHTML}`;
    if (key === wanted.current) return;
    wanted.current = key;
    pixelateSvg(svg, color, g, key).then((u) => {
      if (mounted.current && wanted.current === key) setUrl(u);
    });
  });
  return (
    <span style={{ position: "relative", display: inline ? "inline-block" : "inline-flex", flexShrink: 0, lineHeight: 0, verticalAlign: inline ? "-0.15em" : undefined }}>
      {url && <img src={url} alt="" aria-hidden draggable={false} width={size} height={size} style={imgStyle(size, false)} />}
      <span
        ref={holder}
        aria-hidden={url ? true : undefined}
        style={url ? { position: "absolute", inset: 0, visibility: "hidden", pointerEvents: "none", overflow: "hidden" } : { display: "contents" }}
      >
        {children}
      </span>
    </span>
  );
};
