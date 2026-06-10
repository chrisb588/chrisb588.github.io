import { useEffect, useRef, useCallback } from "react";

const DEBOUNCE_MS = 700;
const TOUCH_THRESHOLD = 30;

type Options<T extends string> = {
  sections: T[];
  currentSection: T;
  goTo: (section: T) => void;
};

const useSectionScroll = <T extends string>({ sections, currentSection, goTo }: Options<T>) => {
  const stateRef = useRef({ currentSection, sections });
  stateRef.current = { currentSection, sections };

  const lastScrollTime = useRef(0);
  const touchStartY = useRef(0);

  const handleDelta = useCallback(
    (deltaY: number) => {
      const now = Date.now();
      if (now - lastScrollTime.current < DEBOUNCE_MS) return;
      lastScrollTime.current = now;

      const { currentSection: section, sections: order } = stateRef.current;
      const idx = order.indexOf(section);

      if (deltaY > 0 && idx < order.length - 1) {
        goTo(order[idx + 1]);
      } else if (deltaY < 0 && idx > 0) {
        goTo(order[idx - 1]);
      }
    },
    [goTo],
  );

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      handleDelta(e.deltaY);
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const delta = touchStartY.current - e.changedTouches[0].clientY;
      if (Math.abs(delta) < TOUCH_THRESHOLD) return;
      handleDelta(delta);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") handleDelta(1);
      else if (e.key === "ArrowUp" || e.key === "PageUp") handleDelta(-1);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleDelta]);
};

export default useSectionScroll;
