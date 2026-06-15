import { useState, useCallback, useEffect, type ComponentType } from "react";
import useSectionScroll from "@/hooks/use-section-scroll";
import { ProjectContext } from "@/context/project-context";
import projects from "@/data/projects";

type SectionModule = { default: ComponentType };

// Auto-discovers all *-section.tsx files in components/; prefix controls order (01-, 02-, ...)
const globbed = import.meta.glob<SectionModule>("./components/*-section.tsx", { eager: true });

const sections = Object.entries(globbed)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, mod]) => ({
    id: path.match(/\/\d+-(\w+)-section\.tsx$/)?.[1] ?? path,
    Component: mod.default,
  }));

const sectionIds = sections.map((s) => s.id);

function App() {
  const [current, setCurrent] = useState(sectionIds[0]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const goTo = useCallback((section: string) => setCurrent(section), []);

  // Handle anchor clicks since native scroll is disabled
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!anchor) return;
      const id = anchor.getAttribute("href")?.replace("#", "");
      if (id && sectionIds.includes(id)) {
        e.preventDefault();
        goTo(id);
      }
    };
    window.addEventListener("click", handleAnchorClick);
    return () => window.removeEventListener("click", handleAnchorClick);
  }, [goTo]);

  useSectionScroll({
    sections: sectionIds,
    currentSection: current,
    goTo,
    projectsSection: "projects",
    activeIndex,
    setActiveIndex,
    projectCount: projects.length,
    detailsOpen,
  });

  const currentIndex = sectionIds.indexOf(current);

  return (
    <ProjectContext.Provider value={{ activeIndex, setActiveIndex, detailsOpen, setDetailsOpen }}>
      <div className="h-screen overflow-hidden w-full bg-bg bg-grid text-fg">
        <div
          style={{
            transform: `translateY(-${currentIndex * 100}vh)`,
            transition: "transform 0.7s cubic-bezier(0.77, 0, 0.175, 1)",
          }}
        >
          {sections.map(({ id, Component }) => (
            <div key={id} id={id} className="h-screen overflow-hidden">
              <Component />
            </div>
          ))}
        </div>
      </div>
    </ProjectContext.Provider>
  );
}

export default App;
