import { useEffect, useRef, useCallback } from "react";

const SECTION_DEBOUNCE_MS = 700;
const PROJECT_DEBOUNCE_MS = 80;
// Extra pause required before a scroll at either end of the project list is
// allowed to bump into the next/previous section, so fast scrolling into the
// last/first item doesn't immediately bleed into section navigation. Also
// applied for this long right after landing on the projects section, so
// scroll momentum from the previous section doesn't carry the user past the
// entry item.
const PROJECT_EDGE_DEBOUNCE_MS = 300;
const TOUCH_THRESHOLD = 30;

type Options<T extends string> = {
  sections: T[];
  currentSection: T;
  goTo: (section: T) => void;
  projectsSection?: T;
  activeIndex?: number;
  setActiveIndex?: (updater: (prev: number) => number) => void;
  projectCount?: number;
  detailsOpen?: boolean;
};

const useSectionScroll = <T extends string>({
  sections,
  currentSection,
  goTo,
  projectsSection,
  activeIndex = 0,
  setActiveIndex,
  projectCount = 0,
  detailsOpen = false,
}: Options<T>) => {
  const stateRef = useRef({ currentSection, sections, activeIndex, projectCount, detailsOpen });
  stateRef.current = { currentSection, sections, activeIndex, projectCount, detailsOpen };

  const lastScrollTime = useRef(0);
  const touchStartY = useRef(0);
  const lastSection = useRef(currentSection);
  const sectionEnteredAt = useRef(0);

  const handleDelta = useCallback(
    (deltaY: number) => {
      const now = Date.now();
      const {
        currentSection: section,
        sections: order,
        activeIndex: idx,
        projectCount: count,
        detailsOpen: detailsShown,
      } = stateRef.current;

      if (lastSection.current !== section) {
        lastSection.current = section;
        sectionEnteredAt.current = now;
      }

      // When the details card is open, the project list is frozen — scroll navigates
      // between sections instead of stepping through the list.
      const listMode =
        projectsSection !== undefined && section === projectsSection && !detailsShown;
      const atEnd = listMode && deltaY > 0 && idx >= count - 1;
      const atStart = listMode && deltaY < 0 && idx <= 0;
      const justEntered = listMode && now - sectionEnteredAt.current < PROJECT_EDGE_DEBOUNCE_MS;
      const debounce = !listMode
        ? SECTION_DEBOUNCE_MS
        : atEnd || atStart || justEntered
          ? PROJECT_EDGE_DEBOUNCE_MS
          : PROJECT_DEBOUNCE_MS;

      if (now - lastScrollTime.current < debounce) return;
      lastScrollTime.current = now;

      if (!listMode) {
        const sectionIdx = order.indexOf(section);
        if (deltaY > 0 && sectionIdx < order.length - 1) goTo(order[sectionIdx + 1]);
        else if (deltaY < 0 && sectionIdx > 0) goTo(order[sectionIdx - 1]);
        return;
      }

      // In projects section: scroll through list, navigate out at the edges
      if (deltaY > 0) {
        if (idx < count - 1) {
          setActiveIndex?.((prev) => Math.min(prev + 1, count - 1));
        } else {
          const sectionIdx = order.indexOf(section);
          if (sectionIdx < order.length - 1) goTo(order[sectionIdx + 1]);
        }
      } else {
        if (idx > 0) {
          setActiveIndex?.((prev) => Math.max(prev - 1, 0));
        } else {
          const sectionIdx = order.indexOf(section);
          if (sectionIdx > 0) goTo(order[sectionIdx - 1]);
        }
      }
    },
    [goTo, projectsSection, setActiveIndex],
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
