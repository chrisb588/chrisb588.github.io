import {
  GraduationCap,
  BookOpen,
  Code2,
  Briefcase,
  Rocket,
} from "lucide-react";
import type { JourneyEntry } from "@/types/journey";

// Placeholder timeline — replace org/role/dates/descriptions with real entries.
// Ordered oldest → newest.
const journey: JourneyEntry[] = [
  {
    kind: "education",
    start: "Aug 2023",
    end: null,
    org: "University of the Philippines Cebu",
    role: "BS Computer Science",
    description:
      "My incubation period wherein I grew from someone making little coding projects to designing MVPs with a team.",
    Icon: GraduationCap,
  },
  {
    kind: "startup",
    start: "May 2025",
    end: null,
    org: "Baggo",
    role: "Cofounder and Frontend Developer",
    description:
      'Cofounded Baggo along with five of my batchmates and the head of StellarPH. We designed a platform that allows food businesses such as cafes, hotels, and bakeries to sell their unsold products to interested customers at a discount in the form of "Surprise Bags"',
    Icon: BookOpen,
  },
  {
    kind: "internship",
    start: "Jun 2026",
    end: null,
    org: "UPOU ICTDO",
    role: "Intern",
    description:
      "Developed an internal tool that allows the ICTDO and UPOU to manage and track their systems.",
    Icon: Code2,
  },
];

export default journey;
