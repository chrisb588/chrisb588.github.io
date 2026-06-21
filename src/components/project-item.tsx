import { Star } from "lucide-react";
import { useRef, useLayoutEffect, useState } from "react";

type ProjectItemProps = { name: string; dimmed?: boolean; hovered?: boolean };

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
    `A ${n} ${n} 0 0 0 ${w} ${n}`,
    zigzagRightEdge(w, n, h - n),
    `A ${n} ${n} 0 0 0 ${w - n} ${h}`,
    `L ${n} ${h}`,
    `A ${n} ${n} 0 0 0 0 ${h - n}`,
    zigzagLeftEdge(h - n, n),
    `A ${n} ${n} 0 0 0 ${n} 0`,
    "Z",
  ].join(" ");
}

export default function ProjectItem({ name, dimmed = false, hovered = false }: ProjectItemProps) {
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
  const strokeColor = hovered
    ? dimmed ? "stroke-accent/50" : "stroke-accent"
    : dimmed ? "stroke-primary/50" : "stroke-primary";
  const iconColor = hovered
    ? dimmed ? "fill-accent/50 text-accent/50" : "fill-accent text-accent"
    : dimmed ? "fill-primary/50 text-primary/50" : "fill-primary text-primary";
  const labelColor = hovered
    ? dimmed ? "text-accent/50" : "text-accent"
    : dimmed ? "text-primary/50" : "text-primary";

  return (
    <div
      ref={ref}
      className="relative inline-flex drop-shadow-[0_6px_6px_rgba(0,0,0,0.18)]"
    >
      {w > 0 && (
        <svg
          className="absolute inset-0 pointer-events-none overflow-visible"
          width={w}
          height={h}
        >
          <path
            d={buildOuterPath(w, h)}
            fill="var(--color-bg)"
            className={`transition-colors duration-200 ${strokeColor}`}
            strokeWidth={STROKE}
            strokeLinejoin="miter"
          />
          <rect
            x={INNER_MARGIN}
            y={INNER_MARGIN}
            width={w - 2 * INNER_MARGIN}
            height={h - 2 * INNER_MARGIN}
            fill="none"
            className={`transition-colors duration-200 ${strokeColor}`}
            strokeWidth={STROKE}
          />
        </svg>
      )}
      <div className="relative z-10 flex items-center py-[101px] md:py-[64px] xl:py-[81px] mx-[60px] md:mx-[48px] xl:mx-[60px] min-w-[520px] md:min-w-[420px] xl:min-w-[520px]">
        <div className="px-6 md:px-5 xl:px-6 shrink-0">
          <Star className={`w-6 h-6 md:w-5 md:h-5 xl:w-6 xl:h-6 transition-colors duration-200 ${iconColor}`} />
        </div>
        <span className={`flex-1 text-center font-accent text-[4.5rem] md:text-[3.6rem] xl:text-[4.5rem] leading-none mt-3 md:mt-2 xl:mt-3 transition-colors duration-200 ${labelColor}`}>{name}</span>
        <div className="px-6 md:px-5 xl:px-6 shrink-0">
          <Star className={`w-6 h-6 md:w-5 md:h-5 xl:w-6 xl:h-6 transition-colors duration-200 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}
