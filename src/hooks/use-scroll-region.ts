import { useEffect, type RefObject } from "react";

type Axis = "x" | "y";

// Wheel-driven smooth scrolling: each wheel impulse glides to its target over
// SCROLL_DURATION following SCROLL_EASE. SCROLL_EASE uses the same cubic-bezier
// model as a CSS transition-timing-function, so tune it exactly like one.
const SCROLL_DURATION = 600; // ms for one impulse to ease to rest
const SCROLL_EASE = cubicBezier(0.25, 1, 0.5, 1); // gentle ease-out

// Evaluates a cubic-bezier easing (control points P1=(x1,y1), P2=(x2,y2); the
// endpoints are fixed at (0,0) and (1,1)), returning eased progress for a linear
// 0..1 input — the same math browsers use for `cubic-bezier(...)`.
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    // Solve for the parametric t that yields this x (Newton-Raphson), then read y.
    let t = x;
    for (let i = 0; i < 5; i++) {
      const dx = sampleX(t) - x;
      const d = slopeX(t);
      if (Math.abs(dx) < 1e-4 || d === 0) break;
      t -= dx / d;
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
}

/**
 * Lets an inner container scroll smoothly even though the page-level snap
 * navigation (`useSectionScroll`) disables native scrolling by calling
 * `preventDefault` on a global `window` wheel listener.
 *
 * Listens in the CAPTURE phase on the container, which runs before the global
 * bubble-phase listener: while the container can still scroll in the wheel/swipe
 * direction we scroll it and `stopPropagation` so the page stays put; once it
 * reaches the relevant edge we let the event bubble so the global handler
 * navigates to the adjacent section.
 *
 * Wheel input is animated along SCROLL_EASE: each notch retargets a tween from
 * the current position, so the container glides along the easing curve instead
 * of jumping a fixed delta per event. Touch is left to native momentum scroll.
 */
export default function useScrollRegion(
  ref: RefObject<HTMLElement | null>,
  axis: Axis = "y",
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const read = () =>
      axis === "x"
        ? { pos: el.scrollLeft, max: el.scrollWidth - el.clientWidth }
        : { pos: el.scrollTop, max: el.scrollHeight - el.clientHeight };

    const apply = (v: number) => {
      if (axis === "x") el.scrollLeft = v;
      else el.scrollTop = v;
    };

    let target = read().pos;
    let from = target;
    let startTime = 0;
    let raf: number | null = null;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / SCROLL_DURATION);
      apply(from + (target - from) * SCROLL_EASE(t));
      raf = t < 1 ? requestAnimationFrame(tick) : null;
    };

    const handleWheel = (e: WheelEvent) => {
      const { pos, max } = read();
      const forward = e.deltaY > 0;
      // Edge test against the in-flight target so a fast scroll hands off to the
      // section nav as soon as the tween reaches the end, not a beat later.
      const head = raf === null ? pos : target;
      const atStart = head <= 0;
      const atEnd = head >= max - 1;
      if (max <= 0 || (forward && atEnd) || (!forward && atStart)) return;
      e.preventDefault();
      e.stopPropagation();
      // Retarget from where we are now and restart the easing clock.
      target = Math.max(0, Math.min(max, head + e.deltaY));
      from = pos;
      startTime = performance.now();
      if (raf === null) raf = requestAnimationFrame(tick);
    };

    let touchStart = 0;
    const handleTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      touchStart = axis === "x" ? t.clientX : t.clientY;
    };
    const handleTouchEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      const delta = touchStart - (axis === "x" ? t.clientX : t.clientY);
      const { pos, max } = read();
      const forward = delta > 0;
      const atStart = pos <= 0;
      const atEnd = pos >= max - 1;
      // Native momentum already moved the container mid-list; stop the global
      // handler from also navigating sections.
      if (max > 0 && ((forward && !atEnd) || (!forward && !atStart))) {
        e.stopPropagation();
      }
    };

    const opts = { capture: true } as const;
    el.addEventListener("wheel", handleWheel, { ...opts, passive: false });
    el.addEventListener("touchstart", handleTouchStart, {
      ...opts,
      passive: true,
    });
    el.addEventListener("touchend", handleTouchEnd, opts);

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      el.removeEventListener("wheel", handleWheel, opts);
      el.removeEventListener("touchstart", handleTouchStart, opts);
      el.removeEventListener("touchend", handleTouchEnd, opts);
    };
  }, [ref, axis]);
}
