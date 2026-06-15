import type { Project } from "@/types/project";
import type { CSSProperties } from "react";
import { ExternalLink } from "lucide-react";
import {
  siReact,
  siFastapi,
  siSupabase,
  siOpenstreetmap,
  siFlutter,
  siDjango,
  siPostgresql,
  siGooglemaps,
  siNextdotjs,
  siTailwindcss,
  siSpotify,
  siDotnet,
} from "simple-icons";

type IconData = { path: string; hex: string };

const TECH_ICONS: Record<string, IconData> = {
  React: siReact,
  FastAPI: siFastapi,
  Supabase: siSupabase,
  OpenStreetMaps: siOpenstreetmap,
  Flutter: siFlutter,
  Django: siDjango,
  PostgreSQL: siPostgresql,
  "Google Maps": siGooglemaps,
  "Next.js": siNextdotjs,
  TailwindCSS: siTailwindcss,
  "Spotify API": siSpotify,
  "ASP.NET": siDotnet,
};

// Deterministic hash-based PRNG — same tech name always yields same scatter values
function seededRand(seed: string, n: number): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 0x01000193);
  }
  h = Math.imul(h ^ n, 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return ((h ^ (h >>> 16)) >>> 0) / 0xffffffff;
}

// Perforation radius (px), the flat gap left between adjacent notches, and the
// resulting tile spacing. A non-zero gap keeps the outer edge from looking spiky.
const PERF_RADIUS = 4;
const PERF_GAP = 5;
const PERF_SPACING = 2 * PERF_RADIUS + PERF_GAP;

// One full-coverage opaque tile with a single transparent half-circle notch on the
// given edge. Each layer is opaque across the whole frame except its own edge notches.
const notchLayer = (at: string) =>
  `radial-gradient(circle ${PERF_RADIUS}px at ${at}, #0000 ${PERF_RADIUS}px, #000 ${PERF_RADIUS}px)`;

// Four edge layers composited with `intersect` → notches only on the outer silhouette,
// interior stays fully solid so the inner edge of the border reads as a straight line.
const EDGE_MASK = [
  notchLayer("50% 0%"), // top
  notchLayer("50% 100%"), // bottom
  notchLayer("0% 50%"), // left
  notchLayer("100% 50%"), // right
].join(", ");
const EDGE_MASK_SIZE = [
  `${PERF_SPACING}px 100%`,
  `${PERF_SPACING}px 100%`,
  `100% ${PERF_SPACING}px`,
  `100% ${PERF_SPACING}px`,
].join(", ");
const EDGE_MASK_REPEAT =
  "round no-repeat, round no-repeat, no-repeat round, no-repeat round";
const EDGE_MASK_POSITION = "top, bottom, left, right";

const stampFrameStyle: CSSProperties = {
  background: "var(--color-secondary)",
  maskImage: EDGE_MASK,
  WebkitMaskImage: EDGE_MASK,
  maskSize: EDGE_MASK_SIZE,
  WebkitMaskSize: EDGE_MASK_SIZE,
  maskRepeat: EDGE_MASK_REPEAT,
  WebkitMaskRepeat: EDGE_MASK_REPEAT,
  maskPosition: EDGE_MASK_POSITION,
  WebkitMaskPosition: EDGE_MASK_POSITION,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
  filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.12))",
};

function TechStamp({ name }: { name: string }) {
  const icon = TECH_ICONS[name];
  const rotation = (seededRand(name, 0) - 0.5) * 28;
  const mt = seededRand(name, 1) * 32;
  const ml = (seededRand(name, 2) - 0.5) * 24;

  return (
    <div
      style={{
        transform: `rotate(${rotation}deg)`,
        marginTop: `${mt}px`,
        marginLeft: `${Math.max(0, ml)}px`,
        marginRight: `${Math.max(0, -ml)}px`,
        flexShrink: 0,
      }}
    >
      {/* Stamp outer — secondary frame with scalloped outer edge, straight inner edge */}
      <div className="relative w-[100px] p-2">
        {/* Perforated frame layer (masked); sits behind the content */}
        <div className="absolute inset-0" style={stampFrameStyle} />
        {/* Inner white content with a thin inset border line */}
        <div className="relative z-10 bg-bg flex flex-col items-center p-2 ring-1 ring-secondary/30">
          <div className="w-10 h-10 flex items-center justify-center">
            {icon ? (
              <svg
                viewBox="0 0 24 24"
                className="w-8 h-8"
                fill={`#${icon.hex}`}
              >
                <path d={icon.path} />
              </svg>
            ) : (
              <span className="text-sm font-body font-semibold text-fg/60 text-center leading-tight">
                {name.slice(0, 3).toUpperCase()}
              </span>
            )}
          </div>
          <span className="text-[11px] font-body text-primary text-center leading-tight mt-1 w-full break-words px-0.5">
            {name}
          </span>
        </div>
      </div>
    </div>
  );
}

type Props = { project: Project };

export default function ProjectDetails({ project }: Props) {
  return (
    <div className="hatch-primary-xl rounded-2xl p-5 shadow-xl w-full max-w-[780px]">
      <div className="bg-bg rounded-xl overflow-hidden flex h-[450px]">
        {/* Left half — project info */}
        <div className="flex-1 min-w-0 flex flex-col justify-center gap-6 p-9 border-r border-fg/12">
          <h2 className="font-heading text-4xl font-semibold text-fg leading-snug tracking-tight">
            {project.name}
          </h2>
          <p className="text-base text-fg/70 leading-relaxed font-light">
            {project.description}
          </p>
          {project.subdescription && (
            <p className="text-sm text-secondary/70 leading-relaxed italic">
              {project.subdescription}
            </p>
          )}
        </div>

        {/* Right half — stamps (top) + links (bottom) */}
        <div className="w-[290px] flex flex-col shrink-0">
          {/* Stamp area */}
          <div className="flex-1 p-4 overflow-hidden border-b border-fg/12">
            <div className="flex flex-wrap gap-x-3 content-start pl-2">
              {project.techStack.map((tech) => (
                <TechStamp key={tech} name={tech} />
              ))}
            </div>
          </div>

          {/* Links area */}
          <div className="p-6 flex flex-col gap-4 justify-center">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-primary text-base font-body font-light w-fit underline inline-flex items-center gap-1.5"
            >
              Repository
              <ExternalLink size={13} strokeWidth={1.75} />
            </a>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-primary text-base font-body font-light w-fit underline inline-flex items-center gap-1.5"
              >
                Live
                <ExternalLink size={13} strokeWidth={1.75} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
