import projects from "@/data/projects";
import ProjectList from "@/components/project-list";
import { useProjectContext } from "@/context/project-context";

function ProjectsSection() {
  const { activeIndex, setActiveIndex } = useProjectContext();

  return (
    <div id="projects" className="w-full h-full relative overflow-hidden">
      <ProjectList
        projects={projects}
        activeIndex={activeIndex}
        onSelect={(i) => setActiveIndex(() => i)}
      />
    </div>
  );
}

export default ProjectsSection;
