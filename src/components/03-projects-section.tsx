import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import projects from "@/data/projects";
import ProjectList from "@/components/project-list";
import ScrollIndicator from "@/components/scroll-indicator";
import { useProjectContext } from "@/context/project-context";

type AnimState = "before" | "visible" | "after";

function ProjectsSection() {
  const { activeIndex, setActiveIndex } = useProjectContext();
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
        <ScrollIndicator href="#timeline" label="Timeline" direction="up" />
      </div>
      <ProjectList
        projects={projects}
        activeIndex={activeIndex}
        onSelect={(i) => setActiveIndex(() => i)}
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
