import { Asterisk } from "lucide-react";
import Link from "next/link";

export function StoreLogo() {
  return (
    <Link
      href="/"
      aria-label="Store home"
      className="inline-flex items-center gap-1 text-3xl font-extrabold tracking-tighter"
    >
      <Asterisk className="size-6 text-primary" aria-hidden="true" />
      <span>
        store<span className="text-primary">.</span>
      </span>
    </Link>
  );
}
