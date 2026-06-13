import { Star } from "lucide-react";
import { useRef, useLayoutEffect, useState } from "react";

type ProjectItemProps = { name: string };

const NOTCH = 24;
const STROKE = 4;
const ZIGZAG_AMP = 9;
const ZIGZAG_FREQ = 27;
const INNER_MARGIN = 42;

function zigzagRightEdge(w: number, y1: number, y2: number): string {
  const span = y2 - y1;
  const count = Math.max(2, Math.round(span / ZIGZAG_FREQ));
  const step = span / count;
  let d = "";
  for (let i = 0; i < count; i++) {
    d += ` L ${w - ZIGZAG_AMP} ${y1 + (i + 0.5) * step}`;
    d += ` L ${w} ${y1 + (i + 1) * step}`;
  }
  return d;
}

function zigzagLeftEdge(y1: number, y2: number): string {
  const span = y1 - y2;
  const count = Math.max(2, Math.round(span / ZIGZAG_FREQ));
  const step = span / count;
  let d = "";
  for (let i = 0; i < count; i++) {
    d += ` L ${ZIGZAG_AMP} ${y1 - (i + 0.5) * step}`;
    d += ` L 0 ${y1 - (i + 1) * step}`;
  }
  return d;
}

function buildOuterPath(w: number, h: number): string {
  const n = NOTCH;
  return [
    `M ${n} 0`,
    `L ${w - n} 0`,
    `A ${n} ${n} 0 0 0 ${w} ${n}`, // top-right concave corner
    zigzagRightEdge(w, n, h - n),
    `A ${n} ${n} 0 0 0 ${w - n} ${h}`, // bottom-right concave corner
    `L ${n} ${h}`,
    `A ${n} ${n} 0 0 0 0 ${h - n}`, // bottom-left concave corner
    zigzagLeftEdge(h - n, n),
    `A ${n} ${n} 0 0 0 ${n} 0`, // top-left concave corner
    "Z",
  ].join(" ");
}

export default function ProjectItem({ name }: ProjectItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setDims({ w: el.offsetWidth, h: el.offsetHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = dims;

  return (
    <div
      ref={ref}
      className="relative inline-flex"
      style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.18))" }}
    >
      {w > 0 && (
        <svg
          className="absolute inset-0 pointer-events-none"
          width={w}
          height={h}
          style={{ overflow: "visible" }}
        >
          <path
            d={buildOuterPath(w, h)}
            fill="var(--color-bg)"
            stroke="var(--color-primary)"
            strokeWidth={STROKE}
            strokeLinejoin="miter"
          />
          <rect
            x={INNER_MARGIN}
            y={INNER_MARGIN}
            width={w - 2 * INNER_MARGIN}
            height={h - 2 * INNER_MARGIN}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth={STROKE}
          />
        </svg>
      )}
      <div className="relative z-10 flex items-center py-[81px] mx-[60px] min-w-[520px]">
        <div className="px-6 shrink-0">
          <Star className="w-6 h-6 fill-primary text-primary" />
        </div>
        <span className="flex-1 text-center font-accent text-[4.5rem] text-primary leading-none mt-3">
          {name}
        </span>
        <div className="px-6 shrink-0">
          <Star className="w-6 h-6 fill-primary text-primary" />
        </div>
      </div>
    </div>
  );
}
