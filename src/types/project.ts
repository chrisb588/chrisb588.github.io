export type Project = {
  name: string;
  description: string;
  subdescription: string | null;
  techStack: string[];
  repoUrl: string;
  liveUrl: string | null;
};
