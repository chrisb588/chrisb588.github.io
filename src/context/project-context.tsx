import { createContext, useContext } from "react";

type ProjectContextValue = {
  activeIndex: number;
  setActiveIndex: (updater: (prev: number) => number) => void;
};

export const ProjectContext = createContext<ProjectContextValue>({
  activeIndex: 0,
  setActiveIndex: () => {},
});

export const useProjectContext = () => useContext(ProjectContext);
