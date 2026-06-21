import { useState } from "react";
import type { CSSProperties } from "react";
import type { Project } from "@/types/project";
import ProjectItem from "@/components/project-item";

type ProjectListProps = {
  projects: Project[];
  activeIndex: number;
  onSelect: (index: number) => void;
  disabled?: boolean;
};

const MOBILE_SPACING = 130;

const ProjectList = ({ projects, activeIndex, onSelect, disabled = false }: ProjectListProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const count = projects.length;

  const getArcStyle = (i: number): CSSProperties => {
    const spacing = 190;
    const yOffset = (i - activeIndex) * spacing;
    const normalizedY = yOffset / ((count * spacing) / 2);
    const xShift = Math.round(80 * Math.max(0, 1 - normalizedY * normalizedY));
    const activeExtraLeft = i === activeIndex ? 100 : 0;
    const rotation = -(yOffset / spacing) * 8;
    const scale = i === activeIndex ? 1 : 0.85;

    return {
      transform: `translateY(calc(-50% + ${yOffset}px)) translateX(-${xShift + activeExtraLeft}px) rotate(${rotation}deg) scale(${scale})`,
      zIndex: i === activeIndex ? count : count - Math.abs(i - activeIndex),
    };
  };

  const getMobileStyle = (i: number): CSSProperties => {
    const offset = i - activeIndex;
    const yOffset = offset * MOBILE_SPACING;
    const xShift = i === activeIndex ? 24 : 120;
    const scale = i === activeIndex ? 0.43 : 0.37;

    return {
      transform: `translateY(calc(-50% + ${yOffset}px)) translateX(${xShift}px) scale(${scale})`,
      zIndex: i === activeIndex ? count : count - Math.abs(offset),
    };
  };

  return (
    <>
      {/* Desktop arc list */}
      <div className="hidden md:block w-full h-full relative overflow-hidden">
        {projects.map((project, i) => (
          <div
            key={project.name}
            role={disabled ? undefined : "button"}
            tabIndex={disabled ? -1 : 0}
            onClick={() => { if (!disabled) onSelect(i); }}
            onKeyDown={(e) => { if (!disabled && e.key === "Enter") onSelect(i); }}
            onMouseEnter={() => { if (!disabled) setHoveredIndex(i); }}
            onMouseLeave={() => setHoveredIndex(null)}
            style={getArcStyle(i)}
            className={`absolute md:right-0 lg:right-2 xl:right-8 top-1/2 transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${disabled ? "cursor-default" : "cursor-pointer"}`}
          >
            <ProjectItem
              name={project.name}
              dimmed={i !== activeIndex}
              hovered={!disabled && hoveredIndex === i}
            />
          </div>
        ))}
      </div>

      {/* Mobile list */}
      <div className="md:hidden absolute inset-0 overflow-hidden">
        {projects.map((project, i) => (
          <div
            key={project.name}
            role={disabled ? undefined : "button"}
            tabIndex={disabled ? -1 : 0}
            onClick={() => { if (!disabled) onSelect(i); }}
            onKeyDown={(e) => { if (!disabled && e.key === "Enter") onSelect(i); }}
            onMouseEnter={() => { if (!disabled) setHoveredIndex(i); }}
            onMouseLeave={() => setHoveredIndex(null)}
            style={getMobileStyle(i)}
            className={`absolute right-0 top-1/2 origin-right transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${disabled ? "cursor-default" : "cursor-pointer"}`}
          >
            <ProjectItem
              name={project.name}
              dimmed={i !== activeIndex}
              hovered={!disabled && hoveredIndex === i}
            />
          </div>
        ))}
      </div>
    </>
  );
};

export default ProjectList;
