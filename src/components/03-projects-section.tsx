import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowLeft, ChevronUp } from "lucide-react";
import projects from "@/data/projects";
import ProjectList from "@/components/project-list";
import ProjectDetails from "@/components/project-details";
import ScrollIndicator from "@/components/scroll-indicator";
import { useProjectContext } from "@/context/project-context";

type AnimState = "before" | "visible" | "after";

function ProjectsSection() {
  const { activeIndex, setActiveIndex, setDetailsOpen } = useProjectContext();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [animState, setAnimState] = useState<AnimState>("before");

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimState("visible");
        } else {
          setAnimState((prev) => (prev === "before" ? "before" : "after"));
        }
      },
      { threshold: 0.3 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const itemStyle = (delay: number): CSSProperties => {
    if (animState === "visible") {
      return {
        transform: "translateX(0)",
        opacity: 1,
        transition: `transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}ms, opacity 0.4s ease ${delay}ms`,
      };
    }
    if (animState === "after") {
      return {
        transform: "translateX(-80px)",
        opacity: 0,
        transition: `transform 0.5s cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms, opacity 0.3s ease ${delay}ms`,
      };
    }
    return { transform: "translateX(-80px)", opacity: 0, transition: "none" };
  };

  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const touchStartYRef = useRef(0);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const openDetails = () => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setMounted(true);
    setDetailsOpen(true);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => setVisible(true));
    });
  };

  const closeDetails = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setVisible(false);
    setDetailsOpen(false);
    exitTimerRef.current = setTimeout(() => setMounted(false), 650);
  };

  const handleSelect = (i: number) => {
    if (i === activeIndex) {
      if (mounted && visible) {
        closeDetails();
      } else {
        openDetails();
      }
    } else {
      setActiveIndex(() => i);
      if (mounted) closeDetails();
    }
  };

  // Entry: gradient pans in first (250ms), then card follows with delay
  // Exit: card pans out first, gradient follows with delay
  const cardAnimStyle: CSSProperties = {
    transform: visible
      ? "translateX(0) rotate(-3deg)"
      : "translateX(-160px) rotate(-8deg)",
    opacity: visible ? 1 : 0,
    transition: visible
      ? "transform 0.45s cubic-bezier(0.34, 1.2, 0.64, 1) 250ms, opacity 0.3s ease 250ms"
      : "transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease",
  };

  const gradientAnimStyle: CSSProperties = {
    background:
      "linear-gradient(to right, color-mix(in srgb, var(--color-bg) 80%, transparent) 50%, transparent)",
    transform: visible ? "translateX(0)" : "translateX(-100%)",
    opacity: visible ? 1 : 0,
    transition: visible
      ? "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease"
      : "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1) 300ms, opacity 0.2s ease 300ms",
  };

  // Overlay dim — shared by the mobile and large-viewport drop-in cards, same
  // staggered timing as the desktop gradient but a flat color since there's no
  // side-panel pan to blend into.
  const overlayDimStyle: CSSProperties = {
    opacity: visible ? 1 : 0,
    transition: visible ? "opacity 0.2s ease" : "opacity 0.2s ease 300ms",
  };

  // Drop-in card — shared by the mobile and large-viewport overlays: drops in
  // from above with a swivel, slides up and out on exit. Travel distance is
  // shorter than a full card-height so the card is already on screen while
  // most of the rotation plays out, keeping the swivel visible.
  const dropCardAnimStyle: CSSProperties = {
    transform: visible
      ? "translateY(0) rotate(-3deg)"
      : "translateY(-70%) rotate(-18deg)",
    opacity: visible ? 1 : 0,
    transition: visible
      ? "transform 0.45s cubic-bezier(0.34, 1.2, 0.64, 1), opacity 0.3s ease"
      : "transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease",
  };

  // Swipe up on the mobile/large overlays closes the card. stopPropagation keeps
  // the global useSectionScroll touch handler from also navigating sections.
  const handleOverlayTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    touchStartYRef.current = e.touches[0].clientY;
  };
  const handleOverlayTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    const delta = touchStartYRef.current - e.changedTouches[0].clientY;
    if (delta > 30) closeDetails();
  };

  return (
    <div
      ref={sectionRef}
      id="projects"
      className="w-full h-full relative overflow-hidden"
    >
      <div className="absolute top-9 md:top-4 -left-16 z-0 pointer-events-none leading-none select-none">
        <span className="text-standout opacity-20 md:text-[14rem]!">
          Projects
        </span>
      </div>
      <div
        style={itemStyle(0)}
        className="absolute top-8 left-1/2 -translate-x-1/2 z-10"
      >
        <ScrollIndicator href="#journey" label="Journey" direction="up" />
      </div>

      {/* Gradient overlay — animates in before the card */}
      {mounted && (
        <div
          className="hidden xl:block absolute inset-0 z-[5] pointer-events-none"
          style={gradientAnimStyle}
        />
      )}

      {/* Desktop: card + back button side by side */}
      <div className="hidden xl:flex absolute inset-y-0 left-0 items-center pl-10 z-10 pointer-events-none">
        {mounted && (
          <div
            className="pointer-events-auto flex items-center gap-10"
            style={cardAnimStyle}
          >
            <ProjectDetails project={projects[activeIndex]} />
            <button
              onClick={closeDetails}
              className="flex items-center gap-2 font-body text-sm font-semibold text-primary hover:text-accent transition-colors cursor-pointer shrink-0 border-0 p-0"
            >
              <ArrowLeft size={16} className="animate-bounce-x" />
              Back
            </button>
          </div>
        )}
      </div>

      {/* Large (md–xl gap): horizontal postcard drops in from above; swipe up
          or tap the hint to close */}
      {mounted && (
        <div
          className="hidden md:flex xl:hidden absolute inset-0 z-20 flex-col items-center justify-center"
          onTouchStart={handleOverlayTouchStart}
          onTouchEnd={handleOverlayTouchEnd}
        >
          <div
            className="absolute inset-0 bg-bg/80 pointer-events-none"
            style={overlayDimStyle}
          />

          <div style={dropCardAnimStyle}>
            <ProjectDetails project={projects[activeIndex]} />
          </div>

          <div
            className="relative mt-8 flex flex-col items-center gap-4"
            style={{
              opacity: visible ? 1 : 0,
              transition: "opacity 0.3s ease 200ms",
            }}
          >
            <button
              type="button"
              onClick={closeDetails}
              className="flex flex-col items-center gap-1 font-body text-sm font-semibold text-primary hover:text-accent transition-colors cursor-pointer border-0 p-0 bg-transparent"
            >
              <ChevronUp size={20} className="animate-bounce-up" />
              Swipe up or click me to go back
            </button>
          </div>
        </div>
      )}

      {/* Mobile: full-screen details overlay — swipe up to close */}
      {mounted && (
        <div
          className="md:hidden absolute inset-0 z-20"
          onTouchStart={handleOverlayTouchStart}
          onTouchEnd={handleOverlayTouchEnd}
        >
          {/* Flat dimming overlay — same enter/exit choreography as the desktop gradient */}
          <div
            className="absolute inset-0 bg-bg/80 pointer-events-none"
            style={overlayDimStyle}
          />

          {/* Card is centered on the screen independent of the hint below it */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div style={dropCardAnimStyle}>
              <ProjectDetails
                project={projects[activeIndex]}
                variant="mobile"
              />
            </div>
          </div>
          <div
            className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-primary"
            style={{
              opacity: visible ? 1 : 0,
              transition: "opacity 0.3s ease 200ms",
            }}
          >
            <ChevronUp size={20} className="animate-bounce-up" />
            <span className="font-body text-sm">Swipe up to go back</span>
          </div>
        </div>
      )}

      <ProjectList
        projects={projects}
        activeIndex={activeIndex}
        onSelect={handleSelect}
        disabled={mounted}
      />
      <div
        style={itemStyle(0)}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <ScrollIndicator href="#contact" label="Contact" />
      </div>
    </div>
  );
}

export default ProjectsSection;
