import Link from "next/link";
import ProductVisual from "./ProductVisual";
import Tilt from "./Tilt";
import Stars from "./Stars";
import HeartButton from "./HeartButton";
import { PlayIcon } from "./Icons";
import QuickAdd from "./QuickAdd";
import { money } from "@/lib/format";
import { toCard, type CardProduct } from "@/lib/types";

export default function ProductCard({ p: full }: { p: CardProduct }) {
  const p = toCard(full);
  const sale = p.compare_at_cents && p.compare_at_cents > p.price_cents;
  const pct = sale ? Math.round((1 - p.price_cents / p.compare_at_cents!) * 100) : 0;
  const href = `/products/${p.slug}`;
  return (
    <Tilt className="h-full" max={7}>
      <div data-card className="group card card-lift relative flex h-full flex-col overflow-hidden">
        <div className="relative">
          <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
            <ProductVisual p={p} className="aspect-square sm:aspect-[4/3.6]" />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          </Link>
          <div className="pointer-events-none absolute left-2 top-2 right-11 sm:left-3 sm:top-3 sm:right-14 flex flex-col items-start gap-1 sm:gap-1.5">
            {p.stock === 0 ? (
              <span className="rounded-full bg-ink px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-bold text-cream">Sold out</span>
            ) : sale ? (
              <span className="rounded-full bg-saffron px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-bold text-white">−{pct}%</span>
            ) : null}
            {p.origin && (
              <span className="max-w-full truncate rounded-full bg-cream/90 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-leaf backdrop-blur">
                {p.origin}
              </span>
            )}
            {p.video_url && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold/95 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-forest backdrop-blur shadow-xs">
                <PlayIcon className="h-2.5 w-2.5" /> Video
              </span>
            )}
          </div>
          <HeartButton p={p} size="sm" className="absolute right-2 top-2 sm:right-3 sm:top-3 z-20" />
          <QuickAdd p={p} className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 z-20" />
        </div>
        <Link href={href} className="flex flex-1 flex-col p-3 sm:p-4">
          <div className="flex items-baseline justify-between gap-1.5">
            <p className="eyebrow !text-[.58rem] sm:!text-[.62rem] truncate">{p.category?.name ?? "Dehqan Farms"}</p>
            {p.unit && <p className="shrink-0 text-[10px] sm:text-[11px] font-bold text-ink/50">{p.unit}</p>}
          </div>
          <h3 className="font-display mt-1 text-base sm:text-lg font-bold leading-tight text-forest">{p.name}</h3>
          {p.name_ar && <p className="font-ar mt-0.5 text-right text-sm sm:text-base text-gold" lang="ar" dir="rtl">{p.name_ar}</p>}
          {p.rating && <p className="mt-1 flex items-center gap-1 text-xs font-bold"><Stars value={p.rating.avg} size={13} /> <span className="opacity-60">({p.rating.count})</span></p>}
          <p className="mt-auto flex flex-wrap items-baseline gap-1.5 pt-2.5 sm:pt-3 text-base sm:text-lg font-bold text-forest">
            {money(p.price_cents)}
            {sale && <s className="text-xs sm:text-sm font-medium opacity-45">{money(p.compare_at_cents!)}</s>}
          </p>
        </Link>
      </div>
    </Tilt>
  );
}
