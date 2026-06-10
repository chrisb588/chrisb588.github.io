import { ArrowDown } from "lucide-react";

type Props = {
  href: string;
  label?: string;
};

function ScrollIndicator({ href, label = "Scroll" }: Props) {
  return (
    <a href={href} className="flex items-center gap-3 text-primary">
      <ArrowDown size={14} strokeWidth={2.5} className="animate-bounce" />
      <span className="font-heading text-xs tracking-widest uppercase font-bold select-none">
        {label}
      </span>
      <ArrowDown size={14} strokeWidth={2.5} className="animate-bounce" />
    </a>
  );
}

export default ScrollIndicator;
