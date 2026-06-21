import { GraduationCap, BookOpen, Code2, Briefcase, Rocket } from "lucide-react";
import type { JourneyEntry } from "@/types/journey";

// Placeholder timeline — replace org/role/dates/descriptions with real entries.
// Ordered oldest → newest.
const journey: JourneyEntry[] = [
  {
    kind: "education",
    start: "Aug 2018",
    end: "May 2021",
    org: "Northfield Senior High",
    role: "STEM Strand",
    description:
      "Built the math-and-science foundation that pointed me toward computing and wrote my first lines of code.",
    Icon: GraduationCap,
  },
  {
    kind: "education",
    start: "Aug 2021",
    end: null,
    org: "State University",
    role: "B.S. Computer Science",
    description:
      "Studying algorithms, systems, and software design while shipping side projects on the side.",
    Icon: BookOpen,
  },
  {
    kind: "work",
    start: "Jun 2023",
    end: "Aug 2023",
    org: "Brightlayer Studios",
    role: "Frontend Intern",
    description:
      "Turned design mockups into responsive, accessible React components used across the marketing site.",
    Icon: Code2,
  },
  {
    kind: "work",
    start: "Jan 2024",
    end: "Sep 2024",
    org: "Nimbus Tech",
    role: "Junior Web Developer",
    description:
      "Owned features end to end across the stack and helped tighten the team's review and testing habits.",
    Icon: Briefcase,
  },
  {
    kind: "work",
    start: "Oct 2024",
    end: null,
    org: "Freelance",
    role: "Software Developer",
    description:
      "Designing and building web apps for small businesses, from first wireframe to production deploy.",
    Icon: Rocket,
  },
];

export default journey;
