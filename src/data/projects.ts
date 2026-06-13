import type { Project } from "@/types/project";

const projects: Project[] = [
  {
    name: "FreshLast",
    description:
      "A mobile application that connects users to Carbon Market vendors offering discounted unsold produce.",
    subdescription: "Academic project for Software Engineering I & II courses",
    techStack: ["React", "FastAPI", "Supabase", "OpenStreetMaps"],
    repoUrl: "https://github.com/chrisb588/Tarnished",
    liveUrl: "https://freshlast.vercel.app",
  },
  {
    name: "Tultul",
    description:
      "A mobile application where users can search for optimal PUV routes and track nearby PUVs.",
    subdescription:
      "Submitted for Komsai Week 2025 Hackathon, wherein we managed to place third.",
    techStack: [
      "Flutter",
      "Django",
      "PostgreSQL",
      "AWS",
      "Google Maps",
      "FastAPI",
    ],
    repoUrl: "https://github.com/rokkunbruv/hacktose-intolerant",
    liveUrl: null,
  },
  {
    name: "Bantugi",
    description:
      "A web application where users can submit and pin civic reports on a map.",
    subdescription:
      "Academic project for File Processing and Database Systems course",
    techStack: ["Next.js", "OpenStreetMaps", "Supabase"],
    repoUrl: "https://github.com/chrisb588/bantugi",
    liveUrl: null,
  },
  {
    name: "Wavelengths",
    description:
      "A web application where music lovers can chat with each other and embed music in chat forums.",
    subdescription: null,
    techStack: ["ASP.NET", "TailwindCSS", "Spotify API", "SignalR"],
    repoUrl: "https://github.com/chrisb588/wavelengths",
    liveUrl: "https://wavelengths.onrender.com",
  },
];

export default projects;
