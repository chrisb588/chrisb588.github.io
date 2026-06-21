import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import ScrollIndicator from "@/components/scroll-indicator";
import MainButton from "./main-button";

type AnimState = "before" | "visible" | "after";

function WelcomeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [animState, setAnimState] = useState<AnimState>("before");

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimState("visible");
        } else {
          setAnimState((prev) => (prev === "before" ? "before" : "after"));
        }
      },
      { threshold: 0.3 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Inline styles needed for dynamic per-element transition delays
  const itemStyle = (delay: number): CSSProperties => {
    if (animState === "visible") {
      return {
        transform: "translateX(0)",
        opacity: 1,
        transition: `transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}ms, opacity 0.4s ease ${delay}ms`,
      };
    }
    if (animState === "after") {
      return {
        transform: "translateX(-80px)",
        opacity: 0,
        transition: `transform 0.5s cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms, opacity 0.3s ease ${delay}ms`,
      };
    }
    return { transform: "translateX(-80px)", opacity: 0, transition: "none" };
  };

  return (
    <section
      ref={sectionRef}
      className="w-full min-h-dvh flex flex-col justify-center px-8 md:px-24 overflow-hidden relative"
    >
      <div className="flex flex-col gap-6 max-w-4xl">
        <div style={itemStyle(0)}>
          <h6 className="uppercase tracking-widest opacity-60 mb-10 select-none">
            PORTFOLIO
          </h6>
        </div>
        <div style={itemStyle(100)}>
          <h1 className="leading-none select-none">
            <span className="block text-standout leading-none">Brillos</span>
            <span className="block font-heading text-4xl md:text-5xl font-normal tracking-tight text-fg -mt-4 sm:-mt-5 md:-mt-7 lg:-mt-12">
              Christian
            </span>
          </h1>
        </div>
        <div style={itemStyle(200)}>
          <p className="max-w-lg text-sm text-fg/70">
            A passionate Computer Science student and an aspiring software
            developer. I aim to ship and maintain robust and secure software
            five years from now.
          </p>
        </div>
        <div style={itemStyle(300)} className="flex flex-col items-end gap-4 mt-2 sm:flex-row sm:items-stretch">
          <MainButton href="#journey">Journey</MainButton>
          <MainButton href="#projects">Projects</MainButton>
          <MainButton href="#contact">Contact</MainButton>
        </div>
      </div>

      <div className="absolute bottom-8 left-0 right-0 flex justify-center">
        <div style={itemStyle(400)}>
          <ScrollIndicator href="#journey" label="Journey" />
        </div>
      </div>
    </section>
  );
}

export default WelcomeSection;
