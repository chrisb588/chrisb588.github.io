import { Fragment, useRef } from "react";
import { Plane } from "lucide-react";
import journey from "@/data/journey";
import type { JourneyEntry } from "@/types/journey";
import useScrollRegion from "@/hooks/use-scroll-region";
import ScrollIndicator from "@/components/scroll-indicator";

// Option: Boarding Pass Trail — landmarks are boarding-pass / luggage tickets
// laid along a horizontal flight path. The icon stands in for the photo; the
// perforated stub holds the date.

function BoardingPass({ entry }: { entry: JourneyEntry }) {
  const { Icon, start, end, org, role, description, kind } = entry;
  const stubColor = kind === "education" ? "bg-primary" : "bg-secondary";
  const tilt = kind === "education" ? "-rotate-1" : "rotate-1";

  return (
    <article
      className={`relative shrink-0 w-[420px] h-[230px] flex border-2 border-primary bg-bg shadow-sm ${tilt}`}
    >
      {/* Stub — date */}
      <div
        className={`relative w-28 shrink-0 flex flex-col items-center justify-center gap-1 text-bg ${stubColor}`}
      >
        <span className="font-heading text-3xl leading-none">
          {(end ?? start).split(" ")[1] ?? start}
        </span>
        <span className="font-body text-xs uppercase tracking-widest text-bg/80">
          {(end ?? start).split(" ")[0]}
        </span>
        <span className="mt-3 font-body text-[10px] uppercase tracking-[0.3em] text-bg/60 [writing-mode:vertical-rl]">
          Boarding
        </span>
      </div>

      {/* Perforation notches straddling the stub seam */}
      <span className="absolute left-28 top-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-bg border-2 border-primary" />
      <span className="absolute left-28 bottom-0 -translate-x-1/2 translate-y-1/2 w-4 h-4 rounded-full bg-bg border-2 border-primary" />

      {/* Body */}
      <div className="flex-1 min-w-0 p-5 flex flex-col gap-1.5 border-l-2 border-dashed border-primary/50">
        <div className="flex items-center justify-between">
          <Icon size={38} className="text-primary" strokeWidth={1.5} />
          <span className="font-body text-[10px] uppercase tracking-widest text-primary/60">
            {kind}
          </span>
        </div>
        <h3 className="font-heading text-2xl leading-tight text-fg truncate">
          {org}
        </h3>
        <p className="font-body text-sm text-primary">
          {role} · {start} – {end ?? "Present"}
        </p>
        <p className="font-body text-sm font-light leading-snug text-fg/70 line-clamp-3">
          {description}
        </p>
      </div>
    </article>
  );
}

function Connector() {
  return (
    <div className="shrink-0 w-28 flex items-center justify-center">
      <div className="relative w-full border-t-2 border-dashed border-primary/40">
        <Plane
          size={20}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-primary rotate-45 bg-bg"
        />
      </div>
    </div>
  );
}

function JourneySection() {
  const trackRef = useRef<HTMLDivElement>(null);
  useScrollRegion(trackRef, "x");

  return (
    <section className="relative w-full h-full overflow-hidden">
      <div className="absolute top-9 md:top-4 -left-16 z-0 pointer-events-none leading-none select-none">
        <span className="text-standout opacity-20 md:text-[14rem]!">Journey</span>
      </div>

      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10">
        <ScrollIndicator href="#welcome" label="Welcome" direction="up" />
      </div>

      {/* Horizontal flight path */}
      <div
        ref={trackRef}
        className="absolute inset-0 flex items-center gap-0 overflow-x-auto px-[12vw] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {journey.map((entry, i) => (
          <Fragment key={entry.org}>
            {i > 0 && <Connector />}
            <BoardingPass entry={entry} />
          </Fragment>
        ))}
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <ScrollIndicator href="#projects" label="Projects" />
      </div>
    </section>
  );
}

export default JourneySection;
