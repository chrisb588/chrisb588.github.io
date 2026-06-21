import { type ReactNode } from "react";

type Props = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
};

function HatchStrip({ side }: { side: "left" | "right" }) {
  const sideBorder = side === "left" ? "border-r-2" : "border-l-2";

  return (
    <div
      className={`w-2 hatch-primary group-hover:hatch-accent border-primary group-hover:border-accent transition-colors duration-150 ${sideBorder}`}
    />
  );
}

function MainButton({ children, onClick, href }: Props) {
  const sharedClass =
    "group flex items-stretch h-10 min-w-[115px] sm:min-w-[140px] border-2 hover:border-4 border-primary hover:border-accent active:bg-accent active:scale-95 transition-all duration-150";

  const content = (
    <>
      <HatchStrip side="left" />
      <span className="flex-1 flex items-center justify-center px-4 font-body text-base font-extralight group-hover:font-medium text-primary group-hover:text-accent group-active:text-bg transition-colors duration-150">
        {children}
      </span>
      <HatchStrip side="right" />
    </>
  );

  if (href) {
    return (
      <a href={href} className={sharedClass}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`${sharedClass} p-0`}>
      {content}
    </button>
  );
}

export default MainButton;
