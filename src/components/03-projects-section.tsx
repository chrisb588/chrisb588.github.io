import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowLeft } from "lucide-react";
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

  return (
    <div
      ref={sectionRef}
      id="projects"
      className="w-full h-full relative overflow-hidden"
    >
      <div className="absolute top-4 -left-16 z-0 pointer-events-none leading-none select-none">
        <span className="text-standout opacity-20">Projects</span>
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
              className="flex items-center gap-2 font-body text-sm font-semibold text-fg/50 hover:text-accent transition-colors cursor-pointer shrink-0 border-0 p-0"
            >
              <ArrowLeft size={16} className="animate-bounce-x" />
              Back
            </button>
          </div>
        )}
      </div>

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
