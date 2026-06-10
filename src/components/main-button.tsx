import { type ReactNode } from "react";

type Props = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
};

function HatchStrip({ side }: { side: "left" | "right" }) {
  return (
    <div
      className={`w-2 hatch-primary border-primary ${side === "left" ? "border-r-2" : "border-l-2"}`}
    />
  );
}

function MainButton({ children, onClick, href }: Props) {
  const sharedClass =
    "group flex items-stretch h-12 min-w-[165px] border-2 hover:border-4 border-primary active:bg-primary active:scale-95 transition-all duration-150";

  const content = (
    <>
      <HatchStrip side="left" />
      <span className="flex-1 flex items-center justify-center px-6 font-body text-xl font-extralight group-hover:font-medium text-primary group-active:text-bg transition-colors duration-150">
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
