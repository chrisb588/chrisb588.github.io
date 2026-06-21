import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import GithubIcon from "@/components/github-icon";
import LinkedinIcon from "@/components/linkedin-icon";
import ScrollIndicator from "@/components/scroll-indicator";
import Footer from "@/components/footer";

type AnimState = "before" | "visible" | "after";

function ContactSection() {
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
      <div className="flex flex-col gap-4 max-w-4xl">
        <div style={itemStyle(100)}>
          <h1 className="leading-none select-none">
            <span className="block font-heading text-4xl md:text-5xl font-normal tracking-tight text-fg">
              Let's
            </span>
            <span className="block text-standout leading-none">Talk</span>
          </h1>
        </div>
        <div style={itemStyle(200)} className="-mt-4 sm:-mt-5 md:-mt-7 lg:-mt-12">
          <p className="max-w-lg text-sm text-fg/70">
            Feel free to reach out on my email or either of my socials.
          </p>
        </div>
        <div style={itemStyle(300)} className="flex flex-col items-end gap-4 mt-2 sm:items-stretch">
          <a
            href="mailto:brilloschristian0@gmail.com"
            className="link-primary font-heading text-base sm:text-lg md:text-xl font-medium w-fit break-all"
          >
            brilloschristian0@gmail.com
          </a>
          <div className="flex gap-4">
            <a
              href="https://github.com/chrisb588"
              target="_blank"
              rel="noopener noreferrer"
              className="link-primary"
            >
              <GithubIcon size={24} />
            </a>
            <a
              href="https://www.linkedin.com/in/christian-brillos-178439364/"
              target="_blank"
              rel="noopener noreferrer"
              className="link-primary"
            >
              <LinkedinIcon size={24} />
            </a>
          </div>
        </div>
      </div>
      <div style={itemStyle(400)} className="absolute top-8 left-1/2 -translate-x-1/2">
        <ScrollIndicator href="#projects" label="Projects" direction="up" />
      </div>
      <div className="absolute bottom-0 left-0 w-full">
        <Footer />
      </div>
    </section>
  );
}

export default ContactSection;
