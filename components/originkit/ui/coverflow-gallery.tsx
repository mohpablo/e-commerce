"use client";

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

  if (!count) return <div className="studio-gallery-empty">No product photos yet</div>;

  return (
    <section className="studio-gallery min-w-0" aria-label={`${productName} photos`}>
      <div
        className="studio-gallery-stage"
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
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) select(active + (dx < 0 ? 1 : -1));
        }}
        onLostPointerCapture={() => { touch.current = null; }}
      >
        {images.map((image, index) => {
          const distance = index - active;
          if (Math.abs(distance) > 1) return null;
          return (
            <div
              key={image.id}
              className="studio-gallery-slide"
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
                className={`object-cover ${soldOut ? "grayscale" : ""}`}
              />
            </div>
          );
        })}
        {count > 1 && (
          <div className="studio-gallery-arrows">
            <button type="button" aria-label="Previous image" disabled={active === 0} onClick={() => select(active - 1)}><ChevronLeft size={19} /></button>
            <button type="button" aria-label="Next image" disabled={active === count - 1} onClick={() => select(active + 1)}><ChevronRight size={19} /></button>
          </div>
        )}
      </div>
      <div className="studio-gallery-caption studio-mono" aria-live="polite">
        <span>Product gallery</span>
        <span>{String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
      </div>
      {count > 1 && (
        <ul className="studio-gallery-thumbs">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                aria-label={`Show image ${index + 1} of ${count}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => select(index)}
              >
                <Image fill sizes="68px" src={image.url} alt="" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
