import type { LucideIcon } from "lucide-react";

export type JourneyKind = "education" | "work" | "internship" | "startup";

/** A single landmark in the journey timeline. */
export type JourneyEntry = {
  kind: JourneyKind;
  /** Display start, e.g. "Aug 2021". */
  start: string;
  /** Display end, e.g. "May 2023"; `null` renders as "Present". */
  end: string | null;
  /** School or company name. */
  org: string;
  /** Degree, strand, or role. */
  role: string;
  description: string;
  /** lucide-react icon used as the landmark's visual in place of a photo. */
  Icon: LucideIcon;
};
