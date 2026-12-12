import type { ReactNode } from "react";

// OriginKit Arrow Reveal, adapted as the animated content of a shadcn Button.
// The disc expands from the icon to cover the button as the icon moves to center.
export default function ArrowRevealButton({
  label,
  iconNode,
}: {
  label: string;
  iconNode: ReactNode;
}) {
  return (
    <>
      <span className="pr-7 motion-safe:transition-transform motion-safe:group-hover/button:-translate-x-2">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="absolute right-1.5 grid size-7 place-items-center text-secondary-foreground motion-safe:transition-[right,translate] motion-safe:duration-300 motion-safe:group-hover/button:right-1/2 motion-safe:group-hover/button:translate-x-1/2"
      >
        <span className="absolute inset-0 rounded-full bg-secondary motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/button:scale-[25]" />
        <span className="relative motion-safe:transition-transform motion-safe:group-hover/button:-rotate-12">
          {iconNode}
        </span>
      </span>
    </>
  );
}
