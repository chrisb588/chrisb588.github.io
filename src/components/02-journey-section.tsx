import {
  Fragment,
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { CSSProperties } from "react";
import { Plane } from "lucide-react";
import journey from "@/data/journey";
import type { JourneyEntry } from "@/types/journey";
import useScrollRegion from "@/hooks/use-scroll-region";
import ScrollIndicator from "@/components/scroll-indicator";

// Option: Boarding Pass Trail. On `lg`+ viewports it's a stepped,
// active-centered carousel (like the project list, but horizontal): the active
// pass is slid to the viewport center, the rest fan out left/right along a
// downward-concave arc at full size, and scroll/swipe steps the active pass.
// Below `lg` (not enough width for the arc to fan out) it falls back to a plain
// vertical scroll of stacked passes. Both use the icon in place of a photo, the
// perforated stub for the date, and a dashed plane connector along the path.
// Which layout is live is decided purely by CSS (`hidden lg:flex` / `lg:hidden`);
// the stepping handler checks the carousel's visibility at event time so it never
// hijacks the wheel from the vertical scroller when the carousel is hidden.

// Arc geometry, measured relative to the ACTIVE pass (d = index − active). Pass
// centers follow y = K·d² (concave down — active at the peak). arcY(0) === 0, so
// the flex `items-center` alone parks the active pass on the equator (no margin
// nudge needed); neighbors fall below it. ARC_SPACING turns the parabola's local
// slope into a tilt angle.
const PASS_W = 720;
const CONN_W = 128;
const ARC_SPACING = PASS_W + CONN_W;
// Arc height knob. Each step lifts the incoming pass by ~ARC_K·(2·active±1) px to
// reach the equator, so a taller arc (bigger ARC_K) = a bigger vertical "hop" per
// switch. Keep it modest to keep switching from feeling snappy.
const ARC_K = 32;
const arcY = (d: number) => ARC_K * d * d;
const arcTilt = (d: number) =>
  (Math.atan((2 * ARC_K * d) / ARC_SPACING) * 180) / Math.PI;

// Gentler ease-out: still starts at speed (no zero-velocity "rest" between
// glides, unlike ease-in-out), but decelerates more gradually than an expo
// curve so the motion stays visible for the full duration instead of mostly
// resolving in the first sliver of it.
const TRANSITION = "transform 0.7s cubic-bezier(0.25, 1, 0.5, 1)";
// Matched to the transition duration — no dead pause after a glide finishes,
// but also no interrupting a glide mid-flight on the next scroll step.
const STEP_DEBOUNCE_MS = 700;
const SWIPE_THRESHOLD = 60;
// Extra pause before scroll input crosses the section's boundary — either
// bubbling out to the next/previous section once the boarding-pass list is
// at either end, or stepping the list right after the section comes into
// view — so fast scroll momentum doesn't bleed across the boundary. Mirrors
// PROJECT_EDGE_DEBOUNCE_MS in use-section-scroll.ts.
const EDGE_DEBOUNCE_MS = 300;

// Deterministic per-pass jitter in degrees (~ -3.5°..3.5°) so the tilt is
// stable across renders instead of jumping on every paint.
function rotationFor(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return ((h % 1000) / 1000) * 7 - 3.5;
}

const BoardingPass = forwardRef<
  HTMLElement,
  {
    entry: JourneyEntry;
    style?: CSSProperties;
    isActive: boolean;
    onSelect: () => void;
  }
>(function BoardingPass({ entry, style, isActive, onSelect }, ref) {
  const { Icon, start, end, org, role, description, kind } = entry;
  const stubColor = kind === "education" ? "bg-primary" : "bg-secondary";
  const cursor = isActive ? "cursor-default" : "cursor-pointer";

  return (
    <article
      ref={ref}
      onClick={isActive ? undefined : onSelect}
      onKeyDown={
        isActive
          ? undefined
          : (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect();
              }
            }
      }
      role={isActive ? undefined : "button"}
      tabIndex={isActive ? undefined : 0}
      className={`relative shrink-0 w-[340px] max-w-[88vw] h-[230px] md:w-[600px] md:h-[360px] lg:w-[720px] lg:max-w-[90vw] lg:h-[400px] flex border-2 border-primary bg-bg shadow-sm ${cursor}`}
      style={style}
    >
      {/* Stub — date */}
      <div
        className={`relative w-24 md:w-40 lg:w-48 shrink-0 flex flex-col items-center justify-center gap-0.5 md:gap-1.5 text-bg ${stubColor}`}
      >
        <span className="font-heading text-2xl md:text-5xl lg:text-6xl leading-none">
          {(end ?? start).split(" ")[1] ?? start}
        </span>
        <span className="font-body text-xs md:text-base uppercase tracking-widest text-bg/80">
          {(end ?? start).split(" ")[0]}
        </span>
        <span className="mt-2 md:mt-5 font-body text-[10px] md:text-sm uppercase tracking-[0.3em] text-bg/60 [writing-mode:vertical-rl]">
          Boarding
        </span>
      </div>

      {/* Perforation notches straddling the stub seam */}
      <span className="absolute left-24 md:left-40 lg:left-48 top-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 md:w-6 md:h-6 rounded-full bg-bg border-2 border-primary" />
      <span className="absolute left-24 md:left-40 lg:left-48 bottom-0 -translate-x-1/2 translate-y-1/2 w-4 h-4 md:w-6 md:h-6 rounded-full bg-bg border-2 border-primary" />

      {/* Body */}
      <div className="flex-1 min-w-0 p-4 md:p-8 lg:p-10 flex flex-col gap-1 md:gap-3 border-l-2 border-dashed border-primary/50">
        <div className="flex items-center justify-between">
          <Icon
            strokeWidth={1.5}
            className="size-8 md:size-14 lg:size-16 text-primary"
          />
          <span className="font-body text-[10px] md:text-xs uppercase tracking-widest text-primary/60">
            {kind}
          </span>
        </div>
        <h3 className="font-heading text-lg md:text-3xl lg:text-4xl leading-tight text-fg">
          {org}
        </h3>
        <p className="font-body text-sm md:text-lg text-primary">
          {role} · {start} – {end ?? "Present"}
        </p>
        <p className="font-body text-xs md:text-base lg:text-lg font-light leading-snug text-fg/70 line-clamp-2 md:line-clamp-3">
          {description}
        </p>
      </div>
    </article>
  );
});

function Connector({ style }: { style?: CSSProperties }) {
  return (
    <div
      className="shrink-0 w-32 flex items-center justify-center"
      style={{ transition: TRANSITION, ...style }}
    >
      <div className="relative w-full border-t-2 border-dashed border-primary/40">
        <Plane
          size={24}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-primary rotate-45 bg-bg"
        />
      </div>
    </div>
  );
}

// Vertical counterpart used in the <lg straight-scroll fallback.
function VerticalConnector() {
  return (
    <div className="shrink-0 h-16 md:h-20 flex items-center justify-center">
      <div className="relative h-full border-l-2 border-dashed border-primary/40">
        <Plane
          size={22}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary rotate-[135deg] bg-bg"
        />
      </div>
    </div>
  );
}

function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const passRefs = useRef<(HTMLElement | null)[]>([]);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [tx, setTx] = useState(0);

  useScrollRegion(mobileScrollRef, "y");

  const activeRef = useRef(active);
  const len = journey.length;

  // Slide the track so the active pass sits at the horizontal center. Measured
  // from the DOM so it stays correct as pass widths change (max-w-[90vw]).
  const recompute = useCallback(() => {
    const section = sectionRef.current;
    const el = passRefs.current[activeRef.current];
    if (!section || !el) return;
    setTx(section.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2));
  }, []);

  useLayoutEffect(() => {
    activeRef.current = active;
    recompute();
  }, [active, recompute]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ro = new ResizeObserver(() => recompute());
    ro.observe(section);
    return () => ro.disconnect();
  }, [recompute]);

  // Tracks when the section last came into view, so the stepping handler can
  // tell scroll momentum carried over from the previous section apart from
  // input that actually happened once the user had arrived.
  const enteredAtRef = useRef(0);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) enteredAtRef.current = Date.now();
      },
      { threshold: 0.5 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Stepping input. Wheel and horizontal swipes step the active pass; at the
  // ends the event bubbles to the global section nav (vertical swipes always do).
  // The listener lives on the section (an ancestor of the vertical scroller), so
  // it must bail out — without preventing/stopping the event — whenever the
  // carousel is hidden (<lg), letting the wheel fall through to useScrollRegion.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let last = 0;
    // Direction currently held at the boundary, and when it was first hit —
    // so a stray tick right as the list reaches either end doesn't
    // immediately bleed into the next/previous section.
    let edgeDir = 0;
    let edgeSince = 0;
    // Which arrival (by its enteredAtRef timestamp) the entry guard below has
    // already let through — so the guard only delays the very first step
    // after landing, and never re-triggers for ordinary stepping afterward.
    let lastHandledEntry = -1;

    const step = (dir: number, e: Event) => {
      // Carousel not rendered (hidden via CSS) → let the event reach the
      // vertical scroller instead of hijacking it.
      if (!trackRef.current || trackRef.current.offsetParent === null) return;
      const now = Date.now();
      const a = activeRef.current;
      const atEdge = (dir > 0 && a >= len - 1) || (dir < 0 && a <= 0);

      if (atEdge) {
        if (edgeDir !== dir) {
          edgeDir = dir;
          edgeSince = now;
        }
        if (now - edgeSince < EDGE_DEBOUNCE_MS) {
          e.preventDefault();
          e.stopPropagation();
        }
        // Edge held long enough → bubble out to the global section nav.
        return;
      }
      edgeDir = 0;

      // Just arrived and this step hasn't been gated yet — hold it like an
      // edge until the entry debounce elapses, so scroll momentum carried
      // over from the previous section can't skip straight to a pass in the
      // middle of the list. Once past this, the guard never re-applies for
      // this arrival, so it doesn't interfere with ordinary stepping.
      const enteredAt = enteredAtRef.current;
      if (lastHandledEntry !== enteredAt) {
        if (now - enteredAt < EDGE_DEBOUNCE_MS) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        lastHandledEntry = enteredAt;
      }

      e.preventDefault();
      e.stopPropagation();
      if (now - last < STEP_DEBOUNCE_MS) return;
      last = now;
      setActive((prev) => Math.max(0, Math.min(len - 1, prev + dir)));
    };

    const onWheel = (e: WheelEvent) => {
      step(e.deltaY + e.deltaX > 0 ? 1 : -1, e);
    };

    let sx = 0;
    let sy = 0;
    const onTouchStart = (e: TouchEvent) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const dx = sx - e.changedTouches[0].clientX;
      const dy = sy - e.changedTouches[0].clientY;
      // Horizontal swipe steps; vertical swipe falls through to section nav.
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE_THRESHOLD) {
        step(dx > 0 ? 1 : -1, e);
      }
    };

    const opts = { capture: true } as const;
    section.addEventListener("wheel", onWheel, { ...opts, passive: false });
    section.addEventListener("touchstart", onTouchStart, {
      ...opts,
      passive: true,
    });
    section.addEventListener("touchend", onTouchEnd, opts);
    return () => {
      section.removeEventListener("wheel", onWheel, opts);
      section.removeEventListener("touchstart", onTouchStart, opts);
      section.removeEventListener("touchend", onTouchEnd, opts);
    };
  }, [len]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-full overflow-hidden"
    >
      <div className="absolute top-9 md:top-4 -left-16 z-0 pointer-events-none leading-none select-none">
        <span className="text-standout opacity-20 md:text-[14rem]!">
          Journey
        </span>
      </div>

      {/* Top/bottom fades over the scroll indicator bands, above everything
          else in the section but below the indicators themselves (z-10). */}
      <div
        className="absolute top-0 inset-x-0 h-24 md:h-28 z-[5] pointer-events-none bg-gradient-to-b from-bg to-transparent"
      />
      <div
        className="absolute bottom-0 inset-x-0 h-24 md:h-28 z-[5] pointer-events-none bg-gradient-to-t from-bg to-transparent"
      />

      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10">
        <ScrollIndicator href="#welcome" label="Welcome" direction="up" />
      </div>

      {/* Arc carousel (lg+) — active pass centered, the rest fan out along the dome */}
      <div className="hidden lg:flex absolute inset-0 items-center overflow-hidden">
        <div
          ref={trackRef}
          className="flex items-center"
          style={{ transform: `translateX(${tx}px)`, transition: TRANSITION }}
        >
          {journey.map((entry, i) => {
            const d = i - active;
            const passStyle: CSSProperties = {
              transform: `translateY(${arcY(d)}px) rotate(${arcTilt(d) + rotationFor(entry.org)}deg)`,
              transition: TRANSITION,
              zIndex: 100 - Math.abs(d),
            };

            let connStyle: CSSProperties | undefined;
            if (i > 0) {
              const dPrev = i - 1 - active;
              connStyle = {
                transform: `translateY(${(arcY(dPrev) + arcY(d)) / 2}px) rotate(${
                  (Math.atan((arcY(d) - arcY(dPrev)) / ARC_SPACING) * 180) /
                  Math.PI
                }deg)`,
              };
            }

            return (
              <Fragment key={entry.org}>
                {i > 0 && <Connector style={connStyle} />}
                <BoardingPass
                  ref={(el) => {
                    passRefs.current[i] = el;
                  }}
                  entry={entry}
                  style={passStyle}
                  isActive={i === active}
                  onSelect={() => setActive(i)}
                />
              </Fragment>
            );
          })}
        </div>
      </div>

      {/* Straight vertical scroll (<lg) — not enough width for the arc to fan
          out, so passes just stack and scroll. */}
      <div
        ref={mobileScrollRef}
        className="lg:hidden absolute inset-0 flex flex-col items-center overflow-y-auto overflow-x-hidden py-28 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {journey.map((entry, i) => (
          <Fragment key={entry.org}>
            {i > 0 && <VerticalConnector />}
            <BoardingPass
              entry={entry}
              style={{ transform: `rotate(${rotationFor(entry.org)}deg)` }}
              isActive
              onSelect={() => {}}
            />
          </Fragment>
        ))}
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <ScrollIndicator href="#projects" label="Projects" />
      </div>
    </section>
  );
}

export default JourneySection;
