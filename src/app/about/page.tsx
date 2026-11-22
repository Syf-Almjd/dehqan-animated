import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { Reveal, RevealGroup, ScrubZoom } from "@/components/Reveal";
import { ABOUT, PILLARS, REGIONS } from "@/lib/content";
import { BRAND } from "@/lib/data";

export const metadata = { title: "Our story", description: ABOUT.sub };

export default function About() {
  return (
    <>
      <section className="grain relative overflow-hidden bg-forest text-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-8 sm:gap-10 px-4 sm:px-5 py-14 sm:py-20 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">{BRAND.company} · <span className="font-ar tracking-normal" lang="ar">{BRAND.company_ar}</span></p>
            <h1 className="font-display mt-3 text-4xl font-bold leading-tight sm:text-6xl md:text-7xl">{BRAND.tagline}</h1>
            <p className="font-ar mt-2 text-2xl sm:text-4xl text-gold" lang="ar">{BRAND.tagline_ar}</p>
            <p className="mt-5 max-w-lg text-base sm:text-lg text-cream/80">{BRAND.intro}</p>
          </Reveal>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-4 sm:pt-0">
            {["/products/cover-raisins.jpg", "/products/cover-string-figs.jpg", "/products/cover-mulberries.jpg"].map((src, i) => (
              <Reveal key={src} delay={i * 0.1} className={`relative aspect-[3/5] overflow-hidden rounded-t-full rounded-b-2xl border border-gold/60 ${i === 1 ? "-mt-4 sm:-mt-8" : "mt-4 sm:mt-6"}`}>
                <Image src={src} alt="" fill sizes="(min-width:1024px) 18vw, 33vw" className="object-cover" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-5 pt-14 sm:pt-20">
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
        </ScrubZoom>
        <Reveal className="mt-8 sm:mt-10 grid gap-6 sm:gap-8 md:grid-cols-2 md:divide-x md:divide-ink/10">
          <p className="text-base sm:text-lg leading-relaxed text-ink/80">{ABOUT.body}</p>
          <p className="font-ar text-right text-base sm:text-lg leading-loose text-ink/75 md:pl-8" lang="ar" dir="rtl">{ABOUT.body_ar}</p>
        </Reveal>
        <RevealGroup className="mt-8 sm:mt-10 grid gap-3.5 sm:gap-4 md:grid-cols-2">
          {PILLARS.map((p) => (
            <div key={p.n} className="card flex gap-3.5 sm:gap-5 p-4 sm:p-6">
              <span className="font-display shrink-0 text-3xl sm:text-5xl font-bold text-gold">{p.n}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-forest">{p.title}</h3>
                  <span className="font-ar text-lg sm:text-xl text-leaf" lang="ar">{p.title_ar}</span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-ink/70">{p.body}</p>
                <p className="font-ar mt-1 text-right text-xs sm:text-sm leading-loose text-ink/60" lang="ar" dir="rtl">{p.body_ar}</p>
              </div>
            </div>
          ))}
        </RevealGroup>
        <Reveal className="grain mt-4 grid gap-5 sm:gap-6 rounded-[22px] sm:rounded-[24px] bg-forest p-6 sm:p-8 text-cream md:grid-cols-2">
          <div><h3 className="font-display text-xl sm:text-2xl font-bold text-gold">{ABOUT.network.title}</h3><p className="mt-2 text-sm sm:text-base text-cream/75">{ABOUT.network.body}</p></div>
          <div className="text-right" lang="ar" dir="rtl"><h3 className="font-ar text-xl sm:text-2xl text-gold">{ABOUT.network.title_ar}</h3><p className="font-ar mt-2 text-sm sm:text-base leading-loose text-cream/70">{ABOUT.network.body_ar}</p></div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-5 pt-14 sm:pt-20">
        <SectionHeading kicker="Where it grows" kicker_ar="مناطق الزراعة" title="Our growing regions" title_ar="مناطق الزراعة" />
        <RevealGroup className="mt-8 sm:mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {REGIONS.map((r) => (
            <Link key={r.name} href={r.href} className="group card overflow-hidden">
              <div className="relative aspect-[4/3] overflow-hidden"><Image src={r.img} alt={r.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-110" /></div>
              <div className="p-3.5 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-1"><h3 className="font-display text-lg sm:text-2xl font-bold text-forest">{r.name}</h3><span className="font-ar text-base sm:text-xl text-gold" lang="ar">{r.name_ar}</span></div>
                <p className="mt-1 text-xs sm:text-sm text-ink/70">{r.what}</p>
                <p className="font-ar text-right text-xs sm:text-sm text-ink/55" lang="ar">{r.what_ar}</p>
              </div>
            </Link>
          ))}
        </RevealGroup>
        <Reveal className="mt-10 sm:mt-12 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="btn btn-primary">Shop the harvest →</Link>
          <Link href="/wholesale" className="btn btn-ghost">Wholesale &amp; export</Link>
        </Reveal>
      </section>
    </>
  );
}
