import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Asterisk,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import { ProductCard } from "@/components/products/productCard";
import type { SolidForm } from "@/components/originkit/ui/morph-solid";
import { formatPrice } from "@/lib/format";
import type { Category } from "@/types/category.type";
import type { ProductCardData, ProductDetailData } from "@/types/product.type";
import { SolidStage } from "./solid-stage";

type Featured = ProductCardData | ProductDetailData;

const models: Partial<Record<string, SolidForm>> = {
  "studio-wireless-headphones": "headphones",
  "portable-bluetooth-speaker": "speaker",
};

function SceneArtwork({ product, hero = false }: { product?: Featured; hero?: boolean }) {
  const form = product ? models[product.slug] : hero ? "study" : undefined;
  const photo = product?.images[0];

  return (
    <SolidStage form={form} name={product?.name ?? "Object study"} hero={hero}>
      {photo ? (
        <Image
          src={photo.url}
          alt={photo.alt ?? product?.name ?? ""}
          fill
          loading={hero ? "eager" : "lazy"}
          sizes="(max-width: 820px) 85vw, 45vw"
          className={form ? "object-contain p-[12%]" : "object-cover"}
        />
      ) : (
        <div
          className="absolute inset-[16%] [&_svg]:size-full [&_svg]:stroke-primary/50"
          aria-hidden="true"
        >
          <svg viewBox="0 0 420 420" fill="none">
            <circle cx="210" cy="210" r="148" />
            <ellipse cx="210" cy="210" rx="148" ry="90" transform="rotate(-35 210 210)" />
            <ellipse cx="210" cy="210" rx="90" ry="148" transform="rotate(-35 210 210)" />
            <circle cx="210" cy="210" r="98" />
            <path d="M40 210h340M210 40v340" />
          </svg>
        </div>
      )}
    </SolidStage>
  );
}

function StudioHero({ product }: { product?: Featured }) {
  return (
    <section
      className="isolate overflow-clip bg-radial-[at_72%_48%] from-accent via-muted to-background"
      data-scene-chapter
      aria-labelledby="studio-title"
    >
      <div className="mx-auto w-[92%] max-w-[1370px] relative">
        <div className="flex min-h-12 items-center justify-between border-b text-muted-foreground md:min-h-16 font-mono text-[0.6875rem] font-medium uppercase tracking-widest">
          <span>
            <span className="mr-2 inline-block size-2 rounded-full bg-highlight" /> The everyday
            collection
          </span>
          <span className="hidden md:inline">FIELD NOTES&nbsp; / &nbsp;VOL. 01</span>
        </div>
        <div className="relative flex flex-col md:grid md:min-h-[clamp(560px,48vw,750px)] md:grid-cols-2 md:grid-rows-[1fr_auto] md:items-center">
          <div className="min-w-0 pt-9 md:row-span-2 md:pt-3 md:pb-16">
            <h1
              className="text-[clamp(2.5rem,12vw,5rem)] leading-[0.95] font-semibold tracking-[-0.07em] md:text-[clamp(3.5rem,7.5vw,8rem)]"
              id="studio-title"
            >
              The everyday,
              <br />
              <em className="text-primary not-italic">in motion.</em>
            </h1>
            <p className="mt-6 max-w-xs text-muted-foreground">
              Considered objects for the way you live. Discover sound, style and daily essentials
              from a new angle.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 md:max-lg:flex-col md:max-lg:items-start">
              <Link
                href="/products"
                className={buttonVariants({ size: "lg", className: "min-h-11 px-4" })}
              >
                Shop the collection <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <a
                href="#the-edit"
                className={buttonVariants({ variant: "ghost", className: "min-h-11" })}
              >
                <ArrowDown size={14} aria-hidden="true" /> Explore the edit
              </a>
            </div>
          </div>
          <div className="relative -mx-4 h-[clamp(290px,85vw,510px)] md:mx-0 md:h-auto md:min-h-96 md:self-stretch">
            <div
              className="pointer-events-none absolute top-[46%] left-1/2 aspect-[1.42] w-[90%] -translate-1/2 -rotate-[26deg] *:absolute *:inset-[8%_3%] *:rounded-full *:border *:border-foreground/15"
              aria-hidden="true"
            >
              <i />
              <i className="rotate-[57deg]" />
              <i className="-rotate-[24deg]" />
              <i className="-rotate-[27deg] border-dashed scale-75" />
            </div>
            <div
              className="absolute top-[8%] left-[15%] text-muted-foreground font-mono text-[0.6875rem] font-medium uppercase tracking-widest"
              aria-hidden="true"
            >
              FIG. 01 <span>+</span>
            </div>
            <SceneArtwork product={product} hero />
          </div>
          {product && (
            <Link
              href={`/products/${product.slug}`}
              className="z-10 mt-2 mb-4 ml-auto grid w-fit max-w-full gap-1 rounded-xl border bg-card/95 p-4 shadow-sm hover:border-ring md:col-start-2"
            >
              <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest">
                <span className="mr-2 inline-block size-2 rounded-full bg-highlight" /> Featured
                object / 01
              </span>
              <span className="font-semibold [overflow-wrap:anywhere]">{product.name}</span>
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                {formatPrice(product.price.toNumber())}{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </Link>
          )}
        </div>
        <div
          className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-t text-muted-foreground max-sm:text-[0.57rem] font-mono text-[0.6875rem] font-medium uppercase tracking-widest"
          aria-hidden="true"
        >
          <span>01 — Studio collection</span>
          <span>
            Design for daily life <span className="ms-2 text-primary">✳</span>
          </span>
        </div>
      </div>
    </section>
  );
}

function ProductStudy({ product, index }: { product: Featured; index: number }) {
  const id = `study-${product.slug}`;
  return (
    <article
      className={cn(
        "grid border-t py-6 md:min-h-[clamp(410px,41vw,630px)]",
        index % 2
          ? "md:grid-cols-[2fr_3fr] md:[&>div:first-child]:order-last"
          : "md:grid-cols-[3fr_2fr]",
      )}
      aria-labelledby={id}
      data-scene-chapter
    >
      <div className="relative isolate min-h-80 overflow-hidden rounded-xl bg-muted">
        <div className="absolute inset-0 bg-radial from-accent to-muted" aria-hidden="true" />
        <span
          className="pointer-events-none absolute top-3 left-3 z-1 rounded-md bg-card px-2 py-1 font-mono text-[0.6875rem] font-medium uppercase tracking-widest"
          aria-hidden="true"
        >
          OBJECT 0{index + 1} &nbsp; / &nbsp; {product.category.name}
        </span>
        <SceneArtwork product={product} />
        <span
          className="pointer-events-none absolute right-5 bottom-4 text-primary"
          aria-hidden="true"
        >
          +
        </span>
      </div>
      <div className="self-center py-6 md:p-[4vw] motion-safe:supports-[animation-timeline:view()]:animate-study-enter [animation-timeline:view()] [animation-range:entry_5%_cover_32%]">
        <Link
          href={`/categories/${product.category.slug}`}
          className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest inline-flex items-center gap-2 text-muted-foreground hover:underline"
        >
          {product.category.name} <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
        <h3
          className="my-4 text-3xl leading-none font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] lg:text-5xl"
          id={id}
        >
          {product.name}
        </h3>
        <p className="text-muted-foreground">{product.description}</p>
        <b className="my-5 block text-lg">{formatPrice(product.price.toNumber())}</b>
        <Link
          href={`/products/${product.slug}`}
          className={buttonVariants({ variant: "outline", size: "lg", className: "min-h-11" })}
        >
          View product <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function StudioHome({
  newest,
  popular,
  headphones,
  speaker,
  categories,
}: {
  newest: ProductCardData[];
  popular: ProductCardData[];
  headphones: ProductDetailData | null;
  speaker: ProductDetailData | null;
  categories: Category[];
}) {
  const available = [
    ...[headphones, speaker].filter((product) => product !== null),
    ...popular,
    ...newest,
  ];
  const featured = available
    .filter((product, index) => available.findIndex((item) => item.slug === product.slug) === index)
    .slice(0, 2);
  return (
    <div>
      <StudioHero product={headphones ?? speaker ?? featured[0]} />
      <div className="bg-secondary text-secondary-foreground" aria-hidden="true">
        <div className="mx-auto w-[92%] max-w-[1370px] flex min-h-12 flex-wrap items-center justify-center gap-3 py-2 md:justify-between [&_span]:inline-flex [&_span]:items-center [&_span]:gap-2 [&_svg]:size-4 max-md:[&>svg]:hidden font-mono text-[0.6875rem] font-medium uppercase tracking-widest">
          <span>
            <AudioLines /> Objects in motion
          </span>
          <Asterisk />
          <span>Form meets function</span>
          <Asterisk />
          <span>Sound / Style / Daily life</span>
        </div>
      </div>
      <section
        id="the-edit"
        className="mx-auto w-[92%] max-w-[1370px] scroll-mt-16 py-14 md:py-24"
        aria-labelledby="studio-edit-title"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5 md:mb-12 [&_h2]:text-[clamp(2.5rem,6vw,6rem)] [&_h2]:leading-none [&_h2]:font-semibold [&_h2]:tracking-tighter [&_h2_span]:text-primary">
          <div>
            <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest mb-3 text-muted-foreground">
              01 / The featured edit
            </p>
            <h2 id="studio-edit-title">
              Objects with
              <br />a point of view<span>.</span>
            </h2>
          </div>
          <p className="max-w-xs text-muted-foreground">
            A closer look at the pieces that set the tone for the collection.
          </p>
        </div>
        {featured.map((product, index) => (
          <ProductStudy key={product.id} product={product} index={index} />
        ))}
      </section>
      {newest.length > 0 && (
        <section
          className="mx-auto w-[92%] max-w-[1370px] pb-14 md:pb-24"
          aria-labelledby="studio-arrivals-title"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 md:mb-12 [&_h2]:text-[clamp(2.5rem,6vw,6rem)] [&_h2]:leading-none [&_h2]:font-semibold [&_h2]:tracking-tighter [&_h2_span]:text-primary">
            <div>
              <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest mb-3 text-muted-foreground">
                02 / Fresh arrivals
              </p>
              <h2 id="studio-arrivals-title">
                Just in<span>.</span>
              </h2>
            </div>
            <Link
              href="/products?sort=newest"
              className={buttonVariants({ variant: "outline", size: "lg", className: "min-h-11" })}
            >
              Shop new arrivals <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:gap-7">
            {newest.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {popular.length > 0 && (
            <div className="mt-10 grid gap-4 border-t py-6 md:grid-cols-[1fr_3fr]">
              <h3 className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest">
                Popular right now
              </h3>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 [&_a]:inline-flex [&_a]:min-h-10 [&_a]:items-center [&_a]:gap-2 [&_a]:text-sm [&_a]:underline [&_a]:underline-offset-4">
                {popular.map((product) => (
                  <li key={product.id}>
                    <Link href={`/products/${product.slug}`}>
                      {product.name}
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
      {categories.length > 0 && (
        <section className="bg-muted" aria-labelledby="studio-directory-title">
          <div className="mx-auto w-[92%] max-w-[1370px] grid gap-8 py-14 md:grid-cols-2 md:py-24 [&_a]:grid [&_a]:min-h-14 [&_a]:grid-cols-[2rem_1fr_auto] [&_a]:items-center [&_a]:gap-2 [&_a]:border-b [&_a]:px-2 [&_a:hover]:bg-accent">
            <div>
              <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest mb-3 text-muted-foreground">
                03 / The directory
              </p>
              <h2
                className="text-5xl font-semibold tracking-tighter lg:text-7xl"
                id="studio-directory-title"
              >
                Find your
                <br />
                everyday.
              </h2>
            </div>
            <ul>
              {categories.map((category, index) => (
                <li key={category.id}>
                  <Link href={`/categories/${category.slug}`}>
                    <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {category.name}
                    <ArrowRight size={19} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <div className="mx-auto w-[92%] max-w-[1370px] flex flex-wrap gap-6 py-6 text-sm font-medium [&_span]:inline-flex [&_span]:items-center [&_span]:gap-2">
        <span>
          <PackageCheck size={19} aria-hidden="true" /> Fast shipping
        </span>
        <span>
          <ShieldCheck size={19} aria-hidden="true" /> Secure checkout
        </span>
        <span>
          <RotateCcw size={19} aria-hidden="true" /> 30-day returns
        </span>
      </div>
    </div>
  );
}
