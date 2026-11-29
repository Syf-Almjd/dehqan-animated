import Link from "next/link";
import { notFound } from "next/navigation";
import OrderTimeline from "@/components/OrderTimeline";
import { CheckCircleIcon } from "@/components/Icons";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { BRAND } from "@/lib/data";
import { dateFmt, money } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata = { title: "Your order" };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const [{ id }, { new: isNew }] = await Promise.all([params, searchParams]);

  // Email-only order flow (when Supabase is disabled or fallback ORD-* ID was generated)
  if (!isSupabaseConfigured || id.startsWith("ORD-")) {
    const waText = encodeURIComponent(`Salam! I just placed order ${id} on Dehqan Farms.`);
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-5 sm:py-16">
        <div className="card p-6 sm:p-10 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mint/15 text-mint">
            <CheckCircleIcon className="h-9 w-9" />
          </div>
          <h1 className="font-display mt-3 text-3xl sm:text-5xl font-bold text-forest">Order received!</h1>
          <p className="font-ar mt-1.5 text-xl sm:text-2xl text-gold" lang="ar">شكراً لطلبكم، سنتواصل معكم قريباً</p>
          <p className="mt-3 inline-block rounded-full bg-parchment px-4 py-1.5 font-mono text-sm font-bold text-forest">
            Reference: {id}
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm sm:text-base leading-relaxed text-ink/75">
            Your order details have been sent to our team. We&apos;ll confirm availability, delivery details, and payment shortly.
          </p>
        </div>
        <div className="mt-6"><OrderTimeline status="pending" /></div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={`${BRAND.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
            WhatsApp {BRAND.phone}
          </a>
          <Link href="/products" className="btn btn-primary">Keep shopping →</Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  const o = data as Order | null;
  if (!o) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-5 sm:py-16">
      {isNew ? (
        <>
          <div className="grid h-14 w-14 place-items-center rounded-full bg-mint/15 text-mint">
            <CheckCircleIcon className="h-8 w-8" />
          </div>
          <h1 className="font-display mt-3 text-4xl sm:text-6xl font-bold text-forest">Order placed!</h1>
          <p className="mt-2 text-sm sm:text-base opacity-70">Thanks{o.shipping.name ? `, ${o.shipping.name.split(" ")[0]}` : ""}! We&apos;ll email {o.shipping.email} when it ships.</p>
        </>
      ) : (
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-forest">Order #{o.id.slice(0, 8).toUpperCase()}</h1>
      )}
      <p className="mt-2 text-xs sm:text-sm font-semibold opacity-60">#{o.id.slice(0, 8).toUpperCase()} · {dateFmt(o.created_at)}</p>
      <div className="mt-6 sm:mt-8"><OrderTimeline status={o.status} /></div>
      <div className="card mt-6 space-y-2 p-5 sm:p-6 text-sm sm:text-base">
        {o.order_items?.map((i) => <div key={i.id} className="flex justify-between gap-3"><span>{i.qty} × {i.name}</span><span className="shrink-0 font-bold">{money(i.unit_price_cents * i.qty)}</span></div>)}
        <div className="flex justify-between border-t border-ink/20 pt-2"><span>Subtotal</span><span>{money(o.subtotal_cents)}</span></div>
        {o.discount_cents > 0 && <div className="flex justify-between text-mint"><span>Discount ({o.coupon_code})</span><span>−{money(o.discount_cents)}</span></div>}
        <div className="flex justify-between"><span>Shipping</span><span>{o.shipping_cents ? money(o.shipping_cents) : "Free"}</span></div>
        <div className="flex justify-between border-t border-ink/10 pt-2 text-lg sm:text-xl font-bold"><span>Total</span><span>{money(o.total_cents)}</span></div>
      </div>
      <div className="card mt-4 p-5 sm:p-6 text-sm">
        <p className="label">Shipping to</p>
        <p className="font-semibold">
          {o.shipping.name}<br />
          {o.shipping.address}<br />
          {[o.shipping.zip, o.shipping.city, o.shipping.state].filter(Boolean).join(", ")}, {o.shipping.country}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/account" className="btn btn-dark">My orders</Link><Link href="/products" className="btn btn-ghost">Keep shopping</Link></div>
    </div>
  );
}
