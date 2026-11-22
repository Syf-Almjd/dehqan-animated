import { Reveal } from "./Reveal";

type Props = {
  kicker?: string; kicker_ar?: string;
  title: string; title_ar?: string;
  sub?: string; sub_ar?: string;
  light?: boolean; className?: string;
};

/** The catalogue's bilingual heading: clean stacked alignment on mobile, symmetrical EN/AR split on desktop. */
export default function SectionHeading({ kicker, kicker_ar, title, title_ar, sub, sub_ar, light, className = "" }: Props) {
  const tone = light ? "text-cream" : "text-forest";
  return (
    <Reveal className={className}>
      <div className="grid items-start gap-5 md:grid-cols-2 md:gap-10">
        <div className="min-w-0">
          {kicker && <p className="eyebrow">{kicker}</p>}
          <h2 className={`font-display mt-1.5 text-3xl font-bold leading-[1.08] sm:text-4xl md:text-5xl ${tone}`}>{title}</h2>
          <span className="gold-rule mt-3.5" />
          {sub && <p className={`font-display mt-3.5 max-w-lg text-base italic sm:text-lg ${light ? "text-cream/75" : "text-ink/70"}`}>{sub}</p>}
        </div>
        {title_ar && (
          <div className="min-w-0 text-right md:pt-0.5" lang="ar" dir="rtl">
            {kicker_ar && <p className="font-ar text-xs font-semibold text-gold sm:text-sm">{kicker_ar}</p>}
            <p className={`font-ar mt-1 text-2xl leading-[1.35] sm:text-4xl md:text-5xl ${tone}`}>{title_ar}</p>
            <span className="gold-rule mr-0 ml-auto mt-3" />
            {sub_ar && <p className={`font-ar mr-0 ml-auto mt-3 max-w-lg text-base leading-loose sm:text-lg ${light ? "text-cream/65" : "text-ink/60"}`}>{sub_ar}</p>}
          </div>
        )}
      </div>
    </Reveal>
  );
}
