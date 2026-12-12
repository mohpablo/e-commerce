"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";

/**
 * Adapted from OriginKit Coverflow Gallery:
 * https://www.originkit.dev/components/coverflowgallery
 * Keeps the perspective, depth and distance-based rotation of adjacent slides.
 * Product photos use Next Image; the selected slide follows shoppers' input.
 */
type GalleryImage = { id: string; url: string; alt: string | null };

export function CoverflowGallery({
  images,
  productName,
  soldOut,
}: {
  images: GalleryImage[];
  productName: string;
  soldOut?: boolean;
}) {
  const [selected, setSelected] = useState(0);
  const touch = useRef<{ id: number; x: number; y: number } | null>(null);
  const count = images.length;
  const active = Math.min(selected, Math.max(0, count - 1));
  const select = (index: number) => setSelected(Math.max(0, Math.min(count - 1, index)));

  if (!count)
    return (
      <div className="grid aspect-[1.12] place-items-center rounded-xl bg-muted text-muted-foreground">
        No product photos yet
      </div>
    );

  return (
    <section className="min-w-0" aria-label={`${productName} photos`}>
      <div
        tabIndex={count > 1 ? 0 : undefined}
        role="group"
        aria-label="Product image viewer"
        className="focus-visible:ring-2 focus-visible:ring-ring relative isolate grid aspect-[1.12] touch-pan-y place-items-center overflow-hidden rounded-xl bg-muted perspective-[870px]"
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          select(active + (event.key === "ArrowRight" ? 1 : -1));
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.pointerType === "mouse" || count < 2) return;
          touch.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (touch.current?.id !== event.pointerId) return;
          const dx = event.clientX - touch.current.x;
          const dy = event.clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3)
            select(active + (dx < 0 ? 1 : -1));
        }}
        onLostPointerCapture={() => {
          touch.current = null;
        }}
      >
        {images.map((image, index) => {
          const distance = index - active;
          if (Math.abs(distance) > 1) return null;
          return (
            <div
              key={image.id}
              className={cn(
                "absolute inset-[7%_12%_8%] z-2 rounded-lg bg-card shadow-lg motion-safe:transition-[transform,opacity] motion-safe:duration-500",
                count === 1 && "inset-0",
                distance !== 0 && "z-1 opacity-60",
                distance === 1 &&
                  "transform-[translateX(29%)_translateZ(-110px)_rotateY(-30deg)_scale(.83)]",
                distance === -1 &&
                  "transform-[translateX(-29%)_translateZ(-110px)_rotateY(30deg)_scale(.83)]",
              )}
              data-position={distance}
              data-single={count === 1}
              aria-hidden={distance !== 0}
            >
              <Image
                fill
                draggable={false}
                loading={index === 0 ? "eager" : "lazy"}
                src={image.url}
                alt={image.alt ?? `${productName}, view ${index + 1}`}
                sizes="(max-width: 1023px) 86vw, 50vw"
                className={cn(
                  distance === 0 ? "object-contain" : "object-cover",
                  soldOut && "grayscale",
                )}
              />
            </div>
          );
        })}
        {count > 1 && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-3 flex justify-between">
            <Button
              variant="outline"
              size="icon"
              className="pointer-events-auto size-11 bg-card dark:bg-card"
              type="button"
              aria-label="Previous image"
              disabled={active === 0}
              onClick={() => select(active - 1)}
            >
              <ChevronLeft size={19} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="pointer-events-auto size-11 bg-card dark:bg-card"
              type="button"
              aria-label="Next image"
              disabled={active === count - 1}
              onClick={() => select(active + 1)}
            >
              <ChevronRight size={19} />
            </Button>
          </div>
        )}
      </div>
      <div
        className="flex justify-between gap-3 border-b py-3 text-muted-foreground font-mono text-[0.6875rem] font-medium uppercase tracking-widest"
        aria-live="polite"
      >
        <span>Product gallery</span>
        <span>
          {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
      </div>
      {count > 1 && (
        <ul className="mt-3 flex flex-wrap gap-3">
          {images.map((image, index) => (
            <li key={image.id}>
              <Button
                variant="outline"
                size="icon"
                className="relative size-14 overflow-hidden bg-muted aria-current:ring-2 aria-current:ring-ring aria-current:ring-offset-2 aria-current:ring-offset-background"
                type="button"
                aria-label={`Show image ${index + 1} of ${count}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => select(index)}
              >
                <Image fill sizes="68px" src={image.url} alt="" className="object-cover" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
