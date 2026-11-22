import Link from "next/link";
import Image from "next/image";
import Hero from "@/components/Hero";
import Ticker from "@/components/Ticker";
import Tilt from "@/components/Tilt";
import ProductCard from "@/components/ProductCard";
import ReviewMarquee from "@/components/ReviewMarquee";
import Newsletter from "@/components/Newsletter";
import Magnetic from "@/components/Magnetic";
import SectionHeading from "@/components/SectionHeading";
import SpecCards from "@/components/SpecCards";
import StepsAndPackaging from "@/components/StepsAndPackaging";
import { PlayIcon } from "@/components/Icons";
import { Reveal, RevealGroup, ScrubZoom } from "@/components/Reveal";
import { getCategories, getProducts, getRatings, getReviews } from "@/lib/queries";
import { ABOUT, PILLARS, REGIONS, SAFFRON_SPECS } from "@/lib/content";
import { BRAND } from "@/lib/data";

export default async function Home() {
  const [featured, categories, reviews, ratings] = await Promise.all([
    getProducts({ featured: true, limit: 8 }), getCategories(), getReviews(undefined, 16), getRatings(),
  ]);
  const all = Object.values(ratings);
  const count = all.reduce((n, r) => n + r.count, 0);
  const avg = count ? all.reduce((n, r) => n + r.avg * r.count, 0) / count : 0;

  return (
    <>
      <Hero rating={count ? { avg, count } : undefined} />

      {/* Horizontal ticker-tape sentence */}
      <Ticker />

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-5 pt-14 sm:pt-20 lg:pt-24">
        <SectionHeading kicker="The harvest" kicker_ar="الحصاد" title="Explore our produce" title_ar="تسوّق منتجاتنا"
          sub="Six families of Afghan produce, sourced farm by farm." sub_ar="ست عائلات من المنتجات الأفغانية، نوردها مزرعةً بعد مزرعة." />
        <RevealGroup className="mt-8 sm:mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Tilt key={c.id} max={8} className="h-full">
              <Link href={`/products?category=${c.slug}`} className="group relative block aspect-[4/3] sm:aspect-[4/3.3] overflow-hidden rounded-[22px] sm:rounded-[24px] bg-forest">
                {c.image_url && <Image src={c.image_url} alt={c.name} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-110" />}
                <span className="absolute inset-0 bg-gradient-to-t from-forest via-forest/45 to-transparent" />
                <span className="font-display absolute right-4 top-2.5 sm:right-5 sm:top-3 text-5xl sm:text-6xl font-bold text-cream/25">0{i + 1}</span>
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-cream">
                  <p className="eyebrow !text-[.62rem]">{c.kicker}</p>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">{c.name}</h3>
                    <span className="font-ar shrink-0 text-xl sm:text-2xl text-gold" lang="ar">{c.name_ar}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm text-cream/80">{c.description}</p>
                  <span className="mt-2.5 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gold transition-transform duration-300 group-hover:translate-x-1">Shop {c.name} →</span>
                </div>
              </Link>
            </Tilt>
          ))}
        </RevealGroup>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 sm:px-5 pt-16 sm:pt-24 lg:pt-28">
        <SectionHeading kicker="Hand-selected" kicker_ar="منتقاة بعناية" title="Harvest favourites" title_ar="المفضّلة من الحصاد" />
        <RevealGroup className="mt-8 sm:mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} p={p} />)}
        </RevealGroup>
        <Reveal className="mt-8 sm:mt-10 text-center"><Link href="/products" className="btn btn-ghost">View all products →</Link></Reveal>
      </section>

      {/* About */}
      <section className="mx-auto max-w-7xl px-4 sm:px-5 pt-16 sm:pt-24 lg:pt-28">
        <SectionHeading kicker={ABOUT.kicker} kicker_ar={ABOUT.kicker_ar} title={ABOUT.title} title_ar={ABOUT.title_ar} sub={ABOUT.sub} sub_ar={ABOUT.sub_ar} />
        <ScrubZoom className="relative mt-8 sm:mt-10 aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-2xl sm:rounded-[28px] bg-forest shadow-xl">
          <video
            src="/videos/vineyard-aerial.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
          <span className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 inline-flex items-center gap-1.5 rounded-full bg-forest/80 px-3 py-1 text-[11px] sm:text-xs font-bold text-cream backdrop-blur">
            <PlayIcon className="h-3 w-3 text-gold" /> Vineyards &amp; Harvest
          </span>
        </ScrubZoom>
        <Reveal className="mt-8 sm:mt-10 grid gap-6 sm:gap-8 md:grid-cols-2 md:divide-x md:divide-ink/10">
          <p className="text-base sm:text-lg leading-relaxed text-ink/80">{ABOUT.body}</p>
          <p className="font-ar text-right text-base sm:text-lg leading-loose text-ink/75 md:pl-8" lang="ar" dir="rtl">{ABOUT.body_ar}</p>
        </Reveal>
        <RevealGroup className="mt-8 sm:mt-10 grid gap-3.5 sm:gap-4 md:grid-cols-2">
          {PILLARS.map((p) => (
            <div key={p.n} className="card card-lift flex gap-3.5 sm:gap-5 p-4 sm:p-6">
              <span className="font-display shrink-0 text-3xl sm:text-5xl font-bold text-gold">{p.n}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-forest">{p.title}</h3>
                  <span className="font-ar text-lg sm:text-xl text-leaf" lang="ar">{p.title_ar}</span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-ink/70">{p.body}</p>
                <p className="font-ar mt-1 text-right text-xs sm:text-sm leading-loose text-ink/60" lang="ar" dir="rtl">{p.body_ar}</p>
              </div>
            </div>
          ))}
        </RevealGroup>
        <Reveal className="grain mt-4 grid gap-5 sm:gap-6 rounded-[22px] sm:rounded-[24px] bg-forest p-6 sm:p-8 text-cream md:grid-cols-2">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-gold">{ABOUT.network.title}</h3>
            <p className="mt-2 text-sm sm:text-base text-cream/75">{ABOUT.network.body}</p>
          </div>
          <div className="text-right" lang="ar" dir="rtl">
            <h3 className="font-ar text-xl sm:text-2xl text-gold">{ABOUT.network.title_ar}</h3>
            <p className="font-ar mt-2 text-sm sm:text-base leading-loose text-cream/70">{ABOUT.network.body_ar}</p>
          </div>
        </Reveal>
      </section>

      {/* Saffron spotlight */}
      <section className="grain mt-16 sm:mt-24 lg:mt-28 overflow-hidden bg-[#3b0d0a] py-14 sm:py-20 lg:py-24 text-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-5 lg:grid-cols-2 lg:gap-12">
          <Reveal>
            <p className="eyebrow">Herat · Red gold <span className="font-ar tracking-normal" lang="ar">· هرات · الذهب الأحمر</span></p>
            <h2 className="font-display mt-2.5 text-4xl font-bold sm:text-5xl md:text-7xl">Saffron <span className="font-ar text-gold" lang="ar">الزعفران</span></h2>
            <span className="gold-rule mt-4" />
            <p className="mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-cream/80">Grade A+, 100% handpicked saffron threads from Herat, known worldwide as red gold. Picked by hand, flower by flower, on family farms – ideal for rice dishes, desserts, tea and drinks.</p>
            <p className="font-ar mt-2.5 max-w-lg text-base sm:text-lg leading-loose text-cream/65" lang="ar" dir="rtl">زعفران من الدرجة +A مقطوف يدوياً بنسبة 100% من هرات، يُعرف عالمياً بالذهب الأحمر.</p>
            <div className="mt-6 sm:mt-8"><SpecCards specs={SAFFRON_SPECS} light /></div>
            <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3">
              <Magnetic><Link href="/products/herati-saffron" className="btn btn-gold">Shop Herati saffron →</Link></Magnetic>
              <p className="text-xs text-cream/55">Retail packs (1 g). Bulk and custom packing on request.</p>
            </div>
          </Reveal>
          <div className="relative grid grid-cols-2 gap-3.5 sm:gap-5" style={{ perspective: 1200 }}>
            <Tilt max={12}>
              <Reveal className="relative aspect-[3/4.3] overflow-hidden rounded-2xl shadow-[0_30px_70px_-25px_rgba(0,0,0,.8)] bg-black">
                <video
                  src="/videos/saffron-crocus.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-gold backdrop-blur">
                  <PlayIcon className="h-3 w-3" /> Saffron Crocus
                </span>
              </Reveal>
            </Tilt>
            <Tilt max={12}>
              <Reveal delay={0.12} className="relative aspect-[3/4.3] overflow-hidden rounded-2xl shadow-[0_30px_70px_-25px_rgba(0,0,0,.8)] mt-6 sm:mt-12">
                <Image src="/products/herati-saffron-1.jpg" alt="Herati saffron threads Grade A+" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-forest/85 px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-cream backdrop-blur">
                  Grade A+ Threads
                </span>
              </Reveal>
            </Tilt>
          </div>
        </div>
      </section>

      {/* Mountain honey + Shilajit */}
      <section className="mx-auto max-w-7xl px-4 sm:px-5 pt-16 sm:pt-24 lg:pt-28">
        <SectionHeading kicker="Badakhshan & Takhar" kicker_ar="بدخشان وتخار" title="From the high mountains" title_ar="من الجبال العالية"
          sub="Pure honey from remote alpine meadows, and Shilajit collected from rocky Hindu Kush slopes." sub_ar="عسل صافٍ من المروج الجبلية النائية، وشيلاجيت يُجمع من سفوح الهندوكوش الصخرية." />
        <div className="mt-8 sm:mt-12 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="card flex flex-col overflow-hidden">
            <div className="grid grid-cols-3 gap-1.5 p-1.5">
              {["honey-amber", "honey-golden", "honey-dark"].map((h) => (
                <div key={h} className="group relative aspect-[3/4] sm:aspect-[3/4.3] overflow-hidden rounded-xl sm:rounded-[16px]">
                  <Image src={`/products/${h}.jpg`} alt="Mountain honey jar" fill sizes="(min-width:1024px) 18vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                </div>
              ))}
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-forest">Mountain Honey</h3>
                <span className="font-ar text-xl sm:text-2xl text-gold" lang="ar">العسل الجبلي</span>
              </div>
              <p className="mt-2 text-sm sm:text-base text-ink/70">Thick, aromatic and naturally harvested, with the character of the wild alpine flowers on which the bees feed. Colour, aroma and texture vary naturally with each harvest.</p>
              <div className="mt-auto pt-5">
                <Link href="/products/badakhshan-mountain-honey" className="btn btn-primary w-full sm:w-auto">Shop mountain honey →</Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="grain relative flex flex-col overflow-hidden rounded-[22px] bg-[#1b1714] text-cream">
            <div className="relative aspect-[4/3.2]">
              <Image src="/products/shilajit.jpg" alt="Badakhshan Shilajit" fill sizes="(min-width:1024px) 35vw, 100vw" className="object-cover opacity-90" />
              <span className="absolute inset-0 bg-gradient-to-t from-[#1b1714] via-[#1b1714]/25 to-transparent" />
            </div>
            <div className="relative -mt-8 flex flex-1 flex-col p-5 sm:p-6">
              <p className="eyebrow">Mountain resin · <span className="font-ar tracking-normal" lang="ar">راتنج الجبال</span></p>
              <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl sm:text-3xl font-bold">Shilajit</h3>
                <span className="font-ar text-xl sm:text-2xl text-gold" lang="ar">الشيلاجيت</span>
              </div>
              <p className="mt-2 text-sm sm:text-base text-cream/75">Pure Shilajit of Badakhshan, known locally as Mumiyai – valued for its deep black colour and dense, firm consistency.</p>
              <div className="mt-auto pt-5">
                <Link href="/products/badakhshan-shilajit" className="btn btn-gold w-full sm:w-auto">Discover Shilajit →</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Regions */}
      <section className="mx-auto max-w-7xl px-4 sm:px-5 pt-16 sm:pt-24 lg:pt-28">
        <SectionHeading kicker="Where it grows" kicker_ar="مناطق الزراعة" title="Afghanistan’s key growing zones" title_ar="أهم مناطق الزراعة" />
        <RevealGroup className="mt-8 sm:mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {REGIONS.map((r) => (
            <Link key={r.name} href={r.href} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl sm:rounded-[22px]">
              <Image src={r.img} alt={r.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-[1100ms] group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 text-cream">
                <p className="font-ar text-base sm:text-xl text-gold" lang="ar">{r.name_ar}</p>
                <h3 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold leading-tight">{r.name}</h3>
                <p className="mt-1 text-xs sm:text-sm text-cream/80 leading-snug">{r.what}</p>
              </div>
            </Link>
          ))}
        </RevealGroup>
      </section>

      {reviews.length > 0 && (
        <section className="pt-16 sm:pt-24 lg:pt-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-5"><SectionHeading title="What buyers say" title_ar="آراء عملائنا" /></div>
          <div className="mt-8"><ReviewMarquee reviews={reviews} /></div>
        </section>
      )}

      {/* Wholesale */}
      <section className="grain mt-16 sm:mt-24 lg:mt-28 bg-forest py-14 sm:py-20 lg:py-24 text-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-5">
          <SectionHeading light kicker="Order & contact" kicker_ar="الطلب والتواصل" title="Buying wholesale?" title_ar="الطلب والتواصل"
            sub="Simple ordering and flexible packaging, tailored to your needs." sub_ar="طلب بسيط وخيارات تعبئة مرنة تناسب احتياجاتكم." />
          <div className="mt-8 sm:mt-12"><StepsAndPackaging light /></div>
          <Reveal className="mt-8 sm:mt-10 flex flex-wrap gap-3">
            <Magnetic><Link href="/wholesale" className="btn btn-gold">Request a quote →</Link></Magnetic>
            <a href={BRAND.whatsapp} target="_blank" rel="noopener noreferrer" className="btn border-cream/30 text-cream hover:border-gold">WhatsApp {BRAND.phone}</a>
            <a href={BRAND.catalogue} download className="btn border-cream/30 text-cream hover:border-gold">↓ Export catalogue (PDF)</a>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-5 pt-14 sm:pt-20 lg:pt-24"><Reveal><Newsletter /></Reveal></section>
    </>
  );
}
