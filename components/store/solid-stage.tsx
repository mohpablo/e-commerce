"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { SolidForm } from "@/components/originkit/ui/morph-solid";

const MorphSolid = dynamic(() => import("@/components/originkit/ui/morph-solid"), { ssr: false });

export function SolidStage({
  form,
  name,
  hero = false,
  children,
}: {
  form?: SolidForm;
  name: string;
  hero?: boolean;
  children: React.ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [still, setStill] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    if (!form || !stage.current) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    const observer = new IntersectionObserver(([entry]) => {
      // Keep the context once loaded; the renderer pauses its own loop off screen.
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "120px" });
    sync();
    preference.addEventListener("change", sync);
    observer.observe(stage.current);
    return () => {
      preference.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, [form]);

  return (
    <div className="studio-stage" ref={stage}>
      <div className="studio-stage-fallback">{children}</div>
      {form && near && !reduced && !still && <MorphSolid form={form} name={name} hero={hero} />}
      {form && near && !reduced && (
        <button type="button" className="studio-photo-toggle" onClick={() => setStill((value) => !value)}>
          {still ? "Show 3D study" : "Show still image"}
        </button>
      )}
    </div>
  );
}
