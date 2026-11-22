"use client";
import Link from "next/link";
import { useMounted } from "@/lib/useMounted";
import ProductVisual from "@/components/ProductVisual";
import { BagIcon, MinusIcon, PlusIcon, SparklesIcon } from "@/components/Icons";
import { cartSubtotal, useCart } from "@/store/cart";
import { FREE_SHIPPING_MIN, money, shippingFor } from "@/lib/format";

export default function CartPage() {
  const { items, setQty, remove } = useCart();
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-[50vh]" />;

  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal);
  const toFree = Math.max(0, FREE_SHIPPING_MIN - subtotal);

  if (!items.length)
    return (
      <div className="mx-auto max-w-xl px-5 py-28 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-parchment text-forest">
          <BagIcon className="h-8 w-8" />
        </div>
        <h1 className="font-display mt-4 text-5xl font-bold">Your cart is empty</h1>
        <p className="mt-2 opacity-70">Let&apos;s fix that.</p>
        <Link href="/products" className="btn btn-primary mt-8">Start shopping</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12">
      <h1 className="font-display text-4xl font-bold text-forest sm:text-5xl lg:text-6xl">Your cart</h1>
      <div className="mt-6 sm:mt-8 grid gap-6 sm:gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-3 sm:space-y-4">
          {items.map((i) => (
            <li key={i.id} className="card flex gap-3 sm:gap-4 p-3.5 sm:p-4">
              <Link href={`/products/${i.slug}`} className="w-20 shrink-0 sm:w-28"><ProductVisual p={i} className="aspect-square rounded-xl sm:rounded-2xl" /></Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2.5">
                  <Link href={`/products/${i.slug}`} className="font-display text-base sm:text-xl font-bold leading-tight text-forest hover:text-leaf truncate">{i.name}</Link>
                  <p className="shrink-0 text-sm sm:text-base font-bold text-forest">{money(i.price_cents * i.qty)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-ink/15 bg-white">
                    <button className="grid h-9 w-9 place-items-center text-forest" onClick={() => setQty(i.id, i.qty - 1)} aria-label="Decrease"><MinusIcon className="h-3.5 w-3.5" /></button>
                    <span className="w-7 text-center text-sm font-bold tabular-nums">{i.qty}</span>
                    <button className="grid h-9 w-9 place-items-center text-forest" onClick={() => setQty(i.id, i.qty + 1)} aria-label="Increase"><PlusIcon className="h-3.5 w-3.5" /></button>
                  </div>
                  <button onClick={() => remove(i.id)} className="text-xs sm:text-sm font-semibold underline opacity-60 hover:opacity-100">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="card h-fit space-y-3 bg-white p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-bold">Summary</h2>
          {toFree > 0 ? (
            <div>
              <p className="text-sm font-semibold">Add {money(toFree)} more for free shipping</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10"><div className="h-full bg-mint" style={{ width: `${(subtotal / FREE_SHIPPING_MIN) * 100}%` }} /></div>
            </div>
          ) : <p className="flex items-center gap-1.5 text-sm font-bold text-mint"><SparklesIcon className="h-4 w-4 shrink-0" /> You&apos;ve unlocked free shipping</p>}
          <div className="flex justify-between"><span>Subtotal</span><span className="font-bold">{money(subtotal)}</span></div>
          <div className="flex justify-between"><span>Shipping</span><span className="font-bold">{shipping ? money(shipping) : "Free"}</span></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-xl font-bold"><span>Total</span><span>{money(subtotal + shipping)}</span></div>
          <Link href="/checkout" className="btn btn-primary w-full">Checkout →</Link>
        </aside>
      </div>
    </div>
  );
}
