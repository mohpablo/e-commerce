import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, AudioLines, Asterisk, PackageCheck, RotateCcw, ShieldCheck } from "lucide-react";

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
          className={form ? "studio-fallback-photo" : "studio-editorial-photo"}
        />
      ) : (
        <div className="studio-static-study" aria-hidden="true">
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
    <section className="studio-hero" data-scene-chapter aria-labelledby="studio-title">
      <div className="studio-wrap studio-hero-inner">
        <div className="studio-hero-top studio-mono">
          <span><span className="studio-signal" /> The everyday collection</span>
          <span className="studio-hero-index">FIELD NOTES&nbsp; / &nbsp;VOL. 01</span>
        </div>
        <div className="studio-hero-main">
          <div className="studio-hero-copy">
            <h1 id="studio-title">The everyday,<br /><em>in motion.</em></h1>
            <p>Considered objects for the way you live. Discover sound, style and daily essentials from a new angle.</p>
            <div className="studio-hero-links">
              <Link href="/products" className="studio-cta">
                Shop the collection <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <a href="#the-edit" className="studio-scrolldown">
                <ArrowDown size={14} aria-hidden="true" /> Explore the edit
              </a>
            </div>
          </div>
          <div className="studio-hero-visual">
            <div className="studio-orbits" aria-hidden="true"><i /><i /><i /><i /></div>
            <div className="studio-scan studio-mono" aria-hidden="true">FIG. 01 <span>+</span></div>
            <SceneArtwork product={product} hero />
          </div>
          {product && (
            <Link href={`/products/${product.slug}`} className="studio-hero-product">
              <span className="studio-mono"><span className="studio-signal" /> Featured object / 01</span>
              <span className="studio-hero-product-name">{product.name}</span>
              <span className="studio-hero-product-price">{formatPrice(product.price.toNumber())} <ArrowUpRight size={15} aria-hidden="true" /></span>
            </Link>
          )}
        </div>
        <div className="studio-hero-bottom studio-mono" aria-hidden="true">
          <span>01 — Studio collection</span><span>Design for daily life <span className="studio-bright">✳</span></span>
        </div>
      </div>
    </section>
  );
}

function ProductStudy({ product, index }: { product: Featured; index: number }) {
  const id = `study-${product.slug}`;
  return (
    <article className={`studio-study ${index % 2 ? "studio-study-reversed" : ""}`} aria-labelledby={id} data-scene-chapter>
      <div className="studio-study-visual">
        <div className="studio-study-grid" aria-hidden="true" />
        <span className="studio-study-index studio-mono" aria-hidden="true">OBJECT 0{index + 1} &nbsp; / &nbsp; {product.category.name}</span>
        <SceneArtwork product={product} />
        <span className="studio-study-mark" aria-hidden="true">+</span>
      </div>
      <div className="studio-study-copy">
        <Link href={`/categories/${product.category.slug}`} className="studio-mono studio-study-category">
          {product.category.name} <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
        <h3 id={id}>{product.name}</h3>
        <p>{product.description}</p>
        <b>{formatPrice(product.price.toNumber())}</b>
        <Link href={`/products/${product.slug}`} className="studio-outline">View product <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    </article>
  );
}

export function StudioHome({
  newest, popular, headphones, speaker, categories,
}: {
  newest: ProductCardData[];
  popular: ProductCardData[];
  headphones: ProductDetailData | null;
  speaker: ProductDetailData | null;
  categories: Category[];
}) {
  const available = [...[headphones, speaker].filter((product) => product !== null), ...popular, ...newest];
  const featured = available.filter((product, index) => available.findIndex((item) => item.slug === product.slug) === index).slice(0, 2);
  return (
    <div className="studio-home">
      <StudioHero product={headphones ?? speaker ?? featured[0]} />
      <div className="studio-band" aria-hidden="true">
        <div className="studio-wrap studio-mono">
          <span><AudioLines /> Objects in motion</span><Asterisk /><span>Form meets function</span><Asterisk /><span>Sound / Style / Daily life</span>
        </div>
      </div>
      <section id="the-edit" className="studio-wrap studio-edit" aria-labelledby="studio-edit-title">
        <div className="studio-section-heading">
          <div><p className="studio-mono studio-eyebrow"><span /> 01 / The featured edit</p><h2 id="studio-edit-title">Objects with<br />a point of view<span>.</span></h2></div>
          <p>A closer look at the pieces that set the tone for the collection.</p>
        </div>
        {featured.map((product, index) => <ProductStudy key={product.id} product={product} index={index} />)}
      </section>
      {newest.length > 0 && (
        <section className="studio-wrap studio-arrivals" aria-labelledby="studio-arrivals-title">
          <div className="studio-section-heading">
            <div><p className="studio-mono studio-eyebrow"><span /> 02 / Fresh arrivals</p><h2 id="studio-arrivals-title">Just in<span>.</span></h2></div>
            <Link href="/products?sort=newest" className="studio-outline">Shop new arrivals <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="studio-arrivals-grid">
            {newest.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
          {popular.length > 0 && (
            <div className="studio-popular">
              <h3 className="studio-mono">Popular right now</h3>
              <ul className="studio-popular-list">
                {popular.map((product) => (
                  <li key={product.id}><Link href={`/products/${product.slug}`}>{product.name}<ArrowUpRight size={13} aria-hidden="true" /></Link></li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
      {categories.length > 0 && (
        <section className="studio-directory" aria-labelledby="studio-directory-title">
          <div className="studio-wrap studio-directory-inner">
            <div><p className="studio-mono studio-eyebrow"><span /> 03 / The directory</p><h2 id="studio-directory-title">Find your<br />everyday.</h2></div>
            <ul>{categories.map((category, index) => (
              <li key={category.id}><Link href={`/categories/${category.slug}`}><span className="studio-mono">{String(index + 1).padStart(2, "0")}</span>{category.name}<ArrowRight size={19} aria-hidden="true" /></Link></li>
            ))}</ul>
          </div>
        </section>
      )}
      <div className="studio-wrap studio-assurances">
        <span><PackageCheck size={19} aria-hidden="true" /> Fast shipping</span>
        <span><ShieldCheck size={19} aria-hidden="true" /> Secure checkout</span>
        <span><RotateCcw size={19} aria-hidden="true" /> 30-day returns</span>
      </div>
    </div>
  );
}
