import { useEffect, type RefObject } from "react";

type Axis = "x" | "y";

/**
 * Lets an inner container scroll natively even though the page-level snap
 * navigation (`useSectionScroll`) disables native scrolling by calling
 * `preventDefault` on a global `window` wheel listener.
 *
 * It works by listening in the CAPTURE phase on the container, which runs before
 * the global bubble-phase listener: while the container can still scroll in the
 * wheel/swipe direction we scroll it and `stopPropagation` so the page stays put;
 * once it reaches the relevant edge we let the event bubble through so the global
 * handler navigates to the adjacent section.
 */
export default function useScrollRegion(
  ref: RefObject<HTMLElement | null>,
  axis: Axis = "y",
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const metrics = () =>
      axis === "x"
        ? { pos: el.scrollLeft, max: el.scrollWidth - el.clientWidth }
        : { pos: el.scrollTop, max: el.scrollHeight - el.clientHeight };

    const handleWheel = (e: WheelEvent) => {
      const { pos, max } = metrics();
      const forward = e.deltaY > 0;
      const atStart = pos <= 0;
      const atEnd = pos >= max - 1;
      // At the edge (or nothing to scroll): let the global section nav take over.
      if (max <= 0 || (forward && atEnd) || (!forward && atStart)) return;
      e.preventDefault();
      e.stopPropagation();
      if (axis === "x") el.scrollLeft += e.deltaY;
      else el.scrollTop += e.deltaY;
    };

    let touchStart = 0;
    const handleTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      touchStart = axis === "x" ? t.clientX : t.clientY;
    };
    const handleTouchEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      const delta = touchStart - (axis === "x" ? t.clientX : t.clientY);
      const { pos, max } = metrics();
      const forward = delta > 0;
      const atStart = pos <= 0;
      const atEnd = pos >= max - 1;
      // Native scroll already moved the container mid-list; stop the global
      // handler from also navigating sections.
      if (max > 0 && ((forward && !atEnd) || (!forward && !atStart))) {
        e.stopPropagation();
      }
    };

    const opts = { capture: true } as const;
    el.addEventListener("wheel", handleWheel, { ...opts, passive: false });
    el.addEventListener("touchstart", handleTouchStart, { ...opts, passive: true });
    el.addEventListener("touchend", handleTouchEnd, opts);

    return () => {
      el.removeEventListener("wheel", handleWheel, opts);
      el.removeEventListener("touchstart", handleTouchStart, opts);
      el.removeEventListener("touchend", handleTouchEnd, opts);
    };
  }, [ref, axis]);
}
