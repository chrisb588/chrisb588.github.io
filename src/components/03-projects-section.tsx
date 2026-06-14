import projects from "@/data/projects";
import ProjectList from "@/components/project-list";
import ScrollIndicator from "@/components/scroll-indicator";
import { useProjectContext } from "@/context/project-context";

function ProjectsSection() {
  const { activeIndex, setActiveIndex } = useProjectContext();

  return (
    <div id="projects" className="w-full h-full relative overflow-hidden">
      <div className="absolute top-4 -left-16 z-0 pointer-events-none leading-none select-none">
        <span className="text-standout opacity-20">Projects</span>
      </div>
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10">
        <ScrollIndicator href="#timeline" label="Timeline" direction="up" />
      </div>
      <ProjectList
        projects={projects}
        activeIndex={activeIndex}
        onSelect={(i) => setActiveIndex(() => i)}
      />
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <ScrollIndicator href="#contact" label="Contact" />
      </div>
    </div>
  );
}

export default ProjectsSection;
