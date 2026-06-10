import { ArrowDown, ArrowUp } from "lucide-react";

type Props = {
  href: string;
  label?: string;
  direction?: "up" | "down";
};

function ScrollIndicator({ href, label = "Scroll", direction = "down" }: Props) {
  const Arrow = direction === "up" ? ArrowUp : ArrowDown;
  return (
    <a href={href} className="flex items-center gap-3 text-primary hover:text-fg transition-colors duration-150">
      <Arrow size={14} strokeWidth={2.5} className="animate-bounce" />
      <span className="font-heading text-xs tracking-widest uppercase font-bold select-none">
        {label}
      </span>
      <Arrow size={14} strokeWidth={2.5} className="animate-bounce" />
    </a>
  );
}

export default ScrollIndicator;
