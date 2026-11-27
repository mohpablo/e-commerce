"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

import Stardust from "@/components/originkit/ui/stardust";

/**
 * Ambient store backdrop.
 *
 * Layers, back to front: two soft colour washes, the Originkit stardust
 * particle canvas, a perspective floor grid, fine grain, and a vignette.
 *
 * Everything sits on `--background` and stays deliberately faint so product
 * photography and body copy keep full contrast. Light and dark variants are
 * both rendered and swapped with `dark:`, which avoids a theme flash on
 * hydration. Parallax is one rAF-throttled scroll listener writing CSS custom
 * properties — no React re-renders — and is skipped for reduced motion.
 */
export function StorefrontBackground() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;

    const el = ref.current;
    if (!el) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      // A bounded value keeps the parallax subtle and cheap.
      el.style.setProperty(
        "--bg-shift",
        `${Math.min(window.scrollY * 0.06, 180)}px`,
      );
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [prefersReduced]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background"
    >
      {/* Colour washes — light. Very low alpha so nothing tints the copy. */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundImage:
            "radial-gradient(46% 38% at 12% 4%, oklch(0.72 0.18 264 / 0.13), transparent 70%), radial-gradient(38% 32% at 88% 10%, oklch(0.78 0.14 290 / 0.10), transparent 70%), radial-gradient(50% 36% at 50% 98%, oklch(0.86 0.1 200 / 0.12), transparent 72%)",
          transform: "translate3d(0, calc(var(--bg-shift, 0px) * -0.4), 0)",
        }}
      />

      {/* Colour washes — dark */}
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundImage:
            "radial-gradient(46% 38% at 12% 4%, oklch(0.62 0.22 264 / 0.26), transparent 70%), radial-gradient(38% 32% at 88% 10%, oklch(0.58 0.22 290 / 0.20), transparent 70%), radial-gradient(50% 36% at 50% 98%, oklch(0.72 0.18 200 / 0.12), transparent 72%)",
          transform: "translate3d(0, calc(var(--bg-shift, 0px) * -0.4), 0)",
        }}
      />

      {/* Drifting particles — Originkit stardust on a transparent background
          so the washes above show through. Faint by design. */}
      {!prefersReduced && (
        <div className="absolute inset-0 opacity-35 dark:opacity-55">
          <Stardust
            background="transparent"
            particleColor="rgba(99, 120, 240, 0.9)"
            particleDensity={2}
            minSize={0.6}
            maxSize={1.6}
            speed={6}
            particleSpeed={2}
            movement={10}
            angle={180}
          />
        </div>
      )}

      {/* Perspective floor grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-[45vh] [mask-image:linear-gradient(to_top,black,transparent_88%)] [perspective:460px]"
        style={{
          transform: "translate3d(0, calc(var(--bg-shift, 0px) * 0.18), 0)",
        }}
      >
        <div className="absolute inset-0 origin-bottom text-foreground opacity-[0.045] [transform:rotateX(64deg)] dark:opacity-[0.09]">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />
        </div>
      </div>

      {/* Grain: breaks up gradient banding on wide screens */}
      <div
        className="absolute inset-0 opacity-[0.025] mix-blend-overlay dark:opacity-[0.04]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
