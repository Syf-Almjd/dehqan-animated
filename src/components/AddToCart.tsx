"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import HeartButton from "./HeartButton";
import { MinusIcon, PlusIcon } from "./Icons";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";
import { flyToCart } from "@/lib/flyToCart";
import { money } from "@/lib/format";
import { showHeader } from "./HeaderClient";
import type { CardProduct } from "@/lib/types";

export default function AddToCart({ product }: { product: CardProduct }) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const setUI = useUI((s) => s.set);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const out = product.stock === 0;

  // Sticky add-to-cart bar once the main button scrolls out of view.
  useEffect(() => {
    gsap.set(bar.current, { yPercent: 130 });
    const io = new IntersectionObserver(([e]) => {
      const show = !e.isIntersecting && e.boundingClientRect.top < 0;
      gsap.to(bar.current, { yPercent: show ? 0 : 130, duration: 0.5, ease: show ? "expo.out" : "power3.in" });
    });
    io.observe(main.current!);
    return () => io.disconnect();
  }, []);

  const addToCart = (then: "drawer" | "checkout") => {
    if (out || busy) return;
    setBusy(true);
    showHeader();
    add(product, qty);
    flyToCart(document.querySelector("[data-fly] svg, [data-fly] img"), () => {
      setBusy(false);
      if (then === "drawer") setUI({ cartOpen: true });
    });
    if (then === "checkout") router.push("/checkout");
  };

  const stepper = (
    <div className="inline-flex items-center rounded-full border border-ink/15 bg-white shadow-xs">
      <button
        type="button"
        className="grid h-11 w-11 place-items-center active:scale-95 transition-transform"
        onClick={() => setQty((q) => Math.max(1, q - 1))}
        aria-label="Decrease quantity"
      >
        <MinusIcon />
      </button>
      <span className="w-8 text-center text-sm sm:text-base font-bold" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        className="grid h-11 w-11 place-items-center disabled:opacity-30 active:scale-95 transition-transform"
        disabled={qty >= product.stock}
        onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
        aria-label="Increase quantity"
      >
        <PlusIcon />
      </button>
    </div>
  );

  return (
    <>
      <div ref={main} className="space-y-3">
        {/* Mobile: clean 2-row layout so buttons never get squished; sm+: sleek single row */}
        <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap sm:gap-3">
          <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
            {stepper}
            <span className="text-xs font-bold text-leaf sm:hidden">
              {out ? "Out of stock" : `${product.stock} in stock`}
            </span>
            <div className="shrink-0 sm:hidden">
              <HeartButton p={product} />
            </div>
          </div>
          <button
            type="button"
            disabled={out}
            onClick={() => addToCart("drawer")}
            className="btn btn-primary w-full sm:w-auto sm:flex-1 py-3.5 sm:py-3 text-sm sm:text-base"
          >
            {out ? "Sold out" : `Add to cart · ${money(product.price_cents * qty)}`}
          </button>
          <div className="hidden shrink-0 sm:block">
            <HeartButton p={product} />
          </div>
        </div>
        {!out && (
          <button
            type="button"
            onClick={() => addToCart("checkout")}
            className="btn btn-dark w-full py-3.5 sm:py-3 text-sm sm:text-base font-bold"
          >
            Buy it now
          </button>
        )}
        {!out && product.stock <= 30 && (
          <p className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-leaf">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-leaf" />
            </span>
            Only {product.stock} left in stock – selling fast
          </p>
        )}
      </div>

      {/* Sticky Bottom Bar on mobile/desktop */}
      <div
        ref={bar}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream/95 px-4 py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur shadow-[0_-10px_25px_rgba(0,0,0,0.08)]"
        aria-hidden={false}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            {product.image_url && (
              <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-white">
                <Image src={product.image_url} alt="" fill sizes="48px" className="object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold leading-tight truncate text-forest">
                {product.name}
              </p>
              <p className="text-xs sm:text-sm font-bold text-ink/75">
                {money(product.price_cents * qty)}
              </p>
            </div>
          </div>
          <div className="hidden sm:block">{stepper}</div>
          <button
            type="button"
            disabled={out}
            onClick={() => addToCart("drawer")}
            className="btn btn-primary shrink-0 px-4 sm:px-6 py-2.5 text-xs sm:text-sm"
          >
            {out ? "Sold out" : "Add to cart"}
          </button>
        </div>
      </div>
    </>
  );
}
