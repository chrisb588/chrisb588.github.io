import { useState, useCallback, useEffect, useRef, type ComponentType } from "react";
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
const PROJECTS_SECTION = "projects";

function App() {
  const [current, setCurrent] = useState(sectionIds[0]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Mirrors `current` so goTo can read the prior section without a stale closure
  const currentRef = useRef(sectionIds[0]);

  const goTo = useCallback((section: string) => {
    const prev = currentRef.current;
    // Entering the projects section: land on the item nearest the entry edge so
    // scrolling steps through the list instead of skipping straight past it.
    if (section === PROJECTS_SECTION && prev !== section) {
      const enteringFromBelow = sectionIds.indexOf(prev) > sectionIds.indexOf(section);
      setActiveIndex(() => (enteringFromBelow ? Math.max(projects.length - 1, 0) : 0));
    }
    currentRef.current = section;
    setCurrent(section);
  }, []);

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
          className="transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)]"
          style={{
            transform: `translateY(-${currentIndex * 100}vh)`,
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
