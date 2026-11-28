import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import RecentlyViewed from "@/components/RecentlyViewed";
import ReviewForm from "@/components/ReviewForm";
import Stars from "@/components/Stars";
import { PackageIcon, ScaleIcon, StarIcon, VideoIcon, WheatIcon } from "@/components/Icons";
import { Reveal, RevealGroup } from "@/components/Reveal";
import { getCategory, getCurrentUser, getProduct, getProducts, getReviews } from "@/lib/queries";
import { dateFmt, money, SITE_URL } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { toCard } from "@/lib/types";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params) {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description, openGraph: { title: p.name, description: p.description } } : { title: "Not found" };
}

export default async function ProductPage({ params }: Params) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [related, reviews, user, category] = await Promise.all([
    getProducts({ category: p.category?.slug, limit: 5 }).then((r) => r.filter((x) => x.id !== p.id).slice(0, 4)),
    getReviews(p.id),
    getCurrentUser(),
    getCategory(p.category?.slug),
  ]);
  const images = p.gallery?.length ? p.gallery : p.image_url ? [p.image_url] : [];
  const sale = p.compare_at_cents && p.compare_at_cents > p.price_cents;
  const hist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));
  const card = toCard(p);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description,
    url: `${SITE_URL}/products/${p.slug}`, category: p.category?.name,
    offers: { "@type": "Offer", priceCurrency: "MYR", price: (p.price_cents / 100).toFixed(2), availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}` },
    ...(p.rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.avg.toFixed(1), reviewCount: p.rating.count } } : {}),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-5 pb-28 sm:px-6 sm:pt-10 sm:pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      
      {/* Breadcrumb - mobile friendly wrap & truncate */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink/65" aria-label="Breadcrumb">
        <Link href="/products" className="hover:text-forest transition-colors">Shop</Link>
        {p.category && (
          <>
            <span className="opacity-40">/</span>
            <Link href={`/products?category=${p.category.slug}`} className="hover:text-forest transition-colors">{p.category.name}</Link>
          </>
        )}
        <span className="opacity-40">/</span>
        <span className="truncate max-w-[180px] sm:max-w-none text-ink font-bold">{p.name}</span>
      </nav>

      {/* Main product showcase grid */}
      <div className="mt-4 sm:mt-6 grid gap-6 sm:gap-10 md:grid-cols-2 items-start">
        <div className="min-w-0 w-full md:sticky md:top-24 md:self-start">
          <ProductGallery images={images} name={p.name} videoUrl={p.video_url} />
        </div>

        <Reveal className="min-w-0 md:pt-2">
          {/* Category & Origin chips */}
          <div className="flex flex-wrap items-center gap-2">
            {p.category && (
              <Link href={`/products?category=${p.category.slug}`} className="rounded-full bg-gold px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-forest hover:bg-gold/90 transition-colors">
                {p.category.name}
              </Link>
            )}
            {p.origin && (
              <span className="rounded-full border border-leaf/30 bg-leaf/5 px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-leaf">
                Origin: {p.origin}
              </span>
            )}
            {p.video_url && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 text-[11px] font-bold text-forest">
                <VideoIcon className="h-3.5 w-3.5 text-gold" /> Video Available
              </span>
            )}
          </div>

          {/* Product Titles */}
          <h1 className="font-display mt-3 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-forest">
            {p.name}
          </h1>
          {p.name_ar && (
            <p className="font-ar mt-1 text-2xl sm:text-3xl text-gold" lang="ar" dir="rtl">
              {p.name_ar}
            </p>
          )}

          {/* Star rating & review count */}
          {p.rating && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-ink/80 hover:text-forest transition-colors">
              <Stars value={p.rating.avg} size={15} /> <span>{p.rating.avg.toFixed(1)}</span> <span className="opacity-60">· {p.rating.count} reviews</span>
            </a>
          )}

          {/* Price & Savings */}
          <p className="mt-4 flex flex-wrap items-baseline gap-2.5 sm:gap-3 text-3xl sm:text-4xl font-bold text-forest">
            <span>{money(p.price_cents)}</span>
            {p.unit && <span className="text-sm sm:text-base font-bold text-ink/50">/ {p.unit}</span>}
            {sale && (
              <>
                <s className="text-lg sm:text-xl font-medium opacity-45">{money(p.compare_at_cents!)}</s>
                <span className="rounded-full bg-leaf px-2.5 py-0.5 text-xs sm:text-sm text-white font-bold">
                  Save {money(p.compare_at_cents! - p.price_cents)}
                </span>
              </>
            )}
          </p>

          {/* Description */}
          <p className="mt-4 max-w-lg text-base sm:text-lg leading-relaxed text-ink/80">
            {p.description}
          </p>
          {p.description_ar && (
            <p className="font-ar mt-2 max-w-lg text-right text-base sm:text-lg leading-loose text-ink/70" lang="ar" dir="rtl">
              {p.description_ar}
            </p>
          )}

          {/* Add to Cart component */}
          <div className="mt-6 max-w-lg">
            <AddToCart product={card} />
          </div>

          {/* Wholesale Bulk Order Callout */}
          <Link
            href={`/wholesale?product=${p.slug}`}
            className="mt-4 flex max-w-lg items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-[#f6ebdc] p-3.5 sm:p-4 text-xs sm:text-sm transition-all hover:border-gold hover:shadow-xs"
          >
            <span>
              <b className="text-forest">Buying in bulk?</b>{" "}
              <span className="text-ink/65 block sm:inline">
                Cartons, bags & private label – request samples & quote.
              </span>
            </span>
            <span className="shrink-0 font-bold text-gold text-base sm:text-lg">→</span>
          </Link>

          {/* 3 Pillar feature badges */}
          <div className="mt-6 grid max-w-lg grid-cols-3 gap-2 text-center text-[11px] sm:text-xs font-bold text-forest">
            {[
              { icon: <WheatIcon className="h-5 w-5 text-gold" />, label: "Direct from farmers" },
              { icon: <ScaleIcon className="h-5 w-5 text-gold" />, label: "Sorted & graded" },
              { icon: <PackageIcon className="h-5 w-5 text-gold" />, label: "Bulk packing available" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex flex-col items-center rounded-2xl border border-ink/10 bg-white/75 p-2.5 sm:p-3.5 shadow-xs">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-forest/5">{icon}</span>
                <p className="mt-2 leading-tight">{label}</p>
              </div>
            ))}
          </div>

          {/* Collapsible Details */}
          <div className="mt-6 sm:mt-8 max-w-lg divide-y-2 divide-ink/10 border-y-2 border-ink/10">
            {[
              ["Origin & Quality", `${p.origin ?? "Afghanistan"}. Sourced directly from family growers across Afghanistan’s legendary growing valleys. 100% direct traceability, harvested at peak maturity and naturally sun-dried or cured.`],
              ["Grades & Packaging", `Retail pack shown${p.unit ? ` (${p.unit})` : ""}. Custom packaging available for global export: airtight foil cartons, traditional sacks, and private labelling tailored to your store specifications.`],
              ...(category?.notes ?? []).map((n) => [n.title, n.body]),
            ].map(([t, body], i) => (
              <details key={t} open={i === 0} className="group py-3.5 sm:py-4">
                <summary className="flex cursor-pointer items-center justify-between font-display text-lg sm:text-xl font-bold select-none text-forest">
                  <span>{t}</span>
                  <span className="inline-block text-xl sm:text-2xl transition-transform group-open:rotate-45 text-gold">+</span>
                </summary>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-ink/75">{body}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Reviews Section */}
      <section id="reviews" className="mt-16 sm:mt-24 scroll-mt-24">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-forest">Customer Reviews</h2>
        </Reveal>
        <div className="mt-6 sm:mt-8 grid gap-8 lg:grid-cols-[320px_1fr]">
          <div className="space-y-6">
            <div className="card p-5 sm:p-6">
              <p className="font-display text-5xl sm:text-6xl font-bold text-forest">{p.rating ? p.rating.avg.toFixed(1) : "–"}</p>
              {p.rating && <div className="mt-2"><Stars value={p.rating.avg} size={22} /></div>}
              <p className="mt-1.5 text-xs sm:text-sm opacity-60">{reviews.length} verified review{reviews.length === 1 ? "" : "s"}</p>
              <div className="mt-4 space-y-1.5">
                {hist.map(({ n, c }) => (
                  <div key={n} className="flex items-center gap-2 text-xs font-bold">
                    <span className="w-3 text-ink/70">{n}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
                      <div className="h-full rounded-full bg-[#ffb800]" style={{ width: `${reviews.length ? (c / reviews.length) * 100 : 0}%` }} />
                    </div>
                    <span className="w-4 text-right opacity-60">{c}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-5 sm:p-6">
              <p className="font-display text-lg sm:text-xl font-bold text-forest">Write a review</p>
              <div className="mt-3">
                {user ? (
                  <ReviewForm productId={p.id} slug={p.slug} />
                ) : isSupabaseConfigured ? (
                  <Link href={`/login?next=/products/${p.slug}`} className="btn btn-dark w-full text-center">
                    Sign in to review
                  </Link>
                ) : (
                  <p className="text-xs sm:text-sm opacity-60">Connect Supabase to collect customer reviews.</p>
                )}
              </div>
            </div>
          </div>

          <RevealGroup className="space-y-4">
            {reviews.length === 0 && (
              <div className="card p-8 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold/15 text-gold">
                  <StarIcon className="h-6 w-6" />
                </span>
                <p className="mt-3 font-display text-lg font-bold text-forest">No reviews yet</p>
                <p className="mt-1 text-xs sm:text-sm text-ink/60">Be the first to share your experience with this harvest!</p>
              </div>
            )}
            {reviews.map((r) => (
              <article key={r.id} className="card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Stars value={r.rating} size={15} />
                  <span className="text-xs font-semibold opacity-50">{dateFmt(r.created_at)}</span>
                </div>
                {r.title && <h3 className="font-display mt-2 text-lg sm:text-xl font-bold text-forest">{r.title}</h3>}
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed opacity-80">{r.body}</p>
                <p className="mt-3 flex items-center gap-2 text-xs sm:text-sm font-bold text-forest">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-forest text-xs text-cream">
                    {r.author_name[0]}
                  </span>
                  {r.author_name}
                </p>
              </article>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <Reveal>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest">You might also like</h2>
          </Reveal>
          <RevealGroup className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </RevealGroup>
        </section>
      )}

      <RecentlyViewed current={card} />
    </div>
  );
}
