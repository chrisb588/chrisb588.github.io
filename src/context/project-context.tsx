import { createContext, useContext } from "react";

type ProjectContextValue = {
  activeIndex: number;
  setActiveIndex: (updater: (prev: number) => number) => void;
  detailsOpen: boolean;
  setDetailsOpen: (open: boolean) => void;
};

export const ProjectContext = createContext<ProjectContextValue>({
  activeIndex: 0,
  setActiveIndex: () => {},
  detailsOpen: false,
  setDetailsOpen: () => {},
});

export const useProjectContext = () => useContext(ProjectContext);
