"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/fromat";

export type ShowcaseItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image?: { url: string; alt: string | null };
};

type Props = {
  items: ShowcaseItem[];
};

const clamp = (min: number, value: number, max: number) =>
  Math.min(Math.max(value, min), max);

const MOBILE_QUERY = "(max-width: 768px), (pointer: coarse)";

function subscribeMobile(onChange: () => void) {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

function ShowcaseCard({
  item,
  index,
  count,
  progress,
  spacing,
  cardWidth,
  isMobile,
}: {
  item: ShowcaseItem;
  index: number;
  count: number;
  progress: MotionValue<number>;
  spacing: number;
  cardWidth: number;
  isMobile: boolean;
}) {
  const offset = useTransform(progress, (p) => index - p * (count - 1));

  // One transform string instead of x/z/rotateY/scale: fewer values to
  // recompute on every scroll frame.
  const transform = useTransform(offset, (o) => {
    const d = Math.min(Math.abs(o), 4);
    const f = clamp(0, (d - 0.15) / 2.1, 1);
    const x = o * spacing;
    if (isMobile) {
      return `translate3d(${x}px,0,0) scale(${1 - f * 0.18})`;
    }
    const rotate = -clamp(-2, o, 2) * 23;
    return `translate3d(${x}px,0,${-d * 150}px) rotateY(${rotate}deg) scale(${1 - f * 0.28})`;
  });
  const opacity = useTransform(offset, (o) => {
    const d = Math.min(Math.abs(o), 4);
    return 1 - clamp(0, (d - 0.15) / 2.1, 1);
  });
  const zIndex = useTransform(offset, (o) => 60 - Math.round(Math.min(Math.abs(o), 4) * 10));
  // Fully faded cards are removed from compositing; only nearby cards take taps.
  const visibility = useTransform(offset, (o) => (Math.abs(o) > 2.3 ? "hidden" : "visible"));
  const pointerEvents = useTransform(offset, (o) => (Math.abs(o) < 1 ? "auto" : "none"));

  return (
    <motion.div
      style={{
        transform,
        opacity,
        zIndex,
        visibility,
        pointerEvents,
        transformStyle: isMobile ? "flat" : "preserve-3d",
        willChange: "transform, opacity",
      }}
      className="absolute inset-0 grid place-items-center"
    >
      <Link
        href={`/products/${item.slug}`}
        style={{ width: cardWidth }}
        className="group relative block overflow-hidden rounded-3xl border border-border/70 bg-card shadow-md md:shadow-[0_40px_80px_-40px_rgb(0_0_0/0.45)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-4/5 overflow-hidden bg-muted">
          {item.image ? (
            <Image
              src={item.image.url}
              alt={item.image.alt ?? item.name}
              fill
              sizes="(max-width: 640px) 72vw, 300px"
              className="object-cover md:transition-transform md:duration-700 md:group-hover:scale-105"
            />
          ) : (
            <div className="size-full bg-linear-to-br from-muted via-card to-accent/70" />
          )}

          <Badge
            variant="secondary"
            className="absolute left-3 top-3 rounded-full border border-border/60 bg-background/90 md:backdrop-blur"
          >
            {String(index + 1).padStart(2, "0")}
          </Badge>
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-border/60 bg-card/90 p-4">
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold tracking-tight">
              {item.name}
            </p>
            <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
              {formatPrice(item.price)}
            </p>
          </div>

          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:-rotate-45">
            <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export function ScrollShowcase({ items }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;

  const [spacing, setSpacing] = useState(260);
  const [cardWidth, setCardWidth] = useState(280);
  const isMobile = useIsMobile();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Native touch momentum is already smooth. A JS spring on top only adds lag,
  // so mobile reads scroll progress directly.
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });
  const progress = isMobile ? scrollYProgress : smooth;

  const railScale = useTransform(progress, [0, 1], [0.02, 1]);
  const glowX = useTransform(progress, [0, 1], ["-30%", "30%"]);

  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;

    const measure = () => {
      const width = el.clientWidth || window.innerWidth;
      const height = el.clientHeight || window.innerHeight;
      setSpacing(clamp(200, width * 0.6, 360));
      setCardWidth(clamp(150, Math.min(width * 0.72, height * 0.62), 300));
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  if (items.length === 0) return null;

  const heading = (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge
            variant="outline"
            className="rounded-full bg-background/60 backdrop-blur"
          >
            3D showcase
          </Badge>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Scroll to explore the collection
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Move down the page and the rail turns with you.
          </p>
        </div>

        <Button
          variant="ghost"
          className="shrink-0 rounded-full"
          render={<Link href="/products" />}
          nativeButton={false}
        >
          View all
          <ArrowRight />
        </Button>
      </div>
    </div>
  );

  if (reduced) {
    return (
      <section aria-label="Featured products 3D showcase" className="py-14">
        {heading}
        <div className="mx-auto mt-8 grid max-w-7xl grid-cols-2 gap-4 px-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-4 lg:px-8">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <div className="relative aspect-4/5 overflow-hidden bg-muted">
                {item.image ? (
                  <Image
                    src={item.image.url}
                    alt={item.image.alt ?? item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="p-3">
                <p className="line-clamp-1 text-sm font-medium">{item.name}</p>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {formatPrice(item.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={trackRef}
      aria-label="Featured products 3D showcase"
      className="relative h-[240svh]"
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-hidden pt-6 sm:pt-10">
        {heading}

        <div
          ref={sceneRef}
          className="relative mt-6 min-h-0 flex-1 perspective-[1400px]"
        >
          <motion.div
            aria-hidden="true"
            style={{ x: glowX }}
            className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-64 w-[80%] -translate-y-1/2 rounded-full hidden bg-primary/20 blur-3xl md:block"
          />

          {/* Only use preserve-3d + transform-3d on desktop where GPU can handle it */}
          <div className={`absolute inset-0 ${isMobile ? "" : "transform-3d"}`}>
            {items.map((item, index) => (
              <ShowcaseCard
                key={`${item.id}-${isMobile}`}
                item={item}
                index={index}
                count={items.length}
                progress={progress}
                spacing={spacing}
                cardWidth={cardWidth}
                isMobile={isMobile}
              />
            ))}
          </div>
        </div>

        <div className="mx-auto mb-8 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-px w-full overflow-hidden bg-border">
            <motion.div
              style={{ scaleX: railScale }}
              className="h-px origin-left bg-primary"
            />
          </div>
        </div>
      </div>
    </section>
  );
}