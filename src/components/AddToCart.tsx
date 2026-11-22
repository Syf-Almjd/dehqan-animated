"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import HeartButton from "./HeartButton";
import { BagIcon, MinusIcon, PlusIcon } from "./Icons";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";
import { flyToCart } from "@/lib/flyToCart";
import { money } from "@/lib/format";
import { useMounted } from "@/lib/useMounted";
import { showHeader } from "./HeaderClient";
import type { CardProduct } from "@/lib/types";

export default function AddToCart({ product }: { product: CardProduct }) {
  const router = useRouter();
  const mounted = useMounted();
  const add = useCart((s) => s.add);
  const setUI = useUI((s) => s.set);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  const out = product.stock === 0;

  // Show the viewport-fixed sticky bar only once the main Add-to-Cart section scrolls above the viewport.
  useEffect(() => {
    const el = main.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    io.observe(el);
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

  const renderStepper = (compact = false) => (
    <div className={`inline-flex items-center rounded-full border border-ink/15 bg-white shadow-xs ${compact ? "h-11" : "h-11 lg:h-12"}`}>
      <button
        type="button"
        className={`grid place-items-center text-forest transition-transform active:scale-90 ${compact ? "h-11 w-9" : "h-11 w-10 lg:h-12 lg:w-10"}`}
        onClick={() => setQty((q) => Math.max(1, q - 1))}
        aria-label="Decrease quantity"
      >
        <MinusIcon className="h-4 w-4" />
      </button>
      <span className="w-7 text-center text-sm sm:text-base font-bold tabular-nums text-forest" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        className={`grid place-items-center text-forest transition-transform disabled:opacity-30 active:scale-90 ${compact ? "h-11 w-9" : "h-11 w-10 lg:h-12 lg:w-10"}`}
        disabled={qty >= product.stock}
        onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
        aria-label="Increase quantity"
      >
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <>
      <div ref={main} className="space-y-3">
        {/* Cleanly aligned controls: stacked 2-row on narrow phone & tight tablet columns, uniform 48px single row on desktop */}
        <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap lg:gap-3">
          <div className="flex w-full items-center justify-between gap-3 lg:w-auto lg:justify-start">
            {renderStepper()}
            <span className="text-xs font-bold text-leaf lg:hidden">
              {out ? "Out of stock" : `${product.stock} in stock`}
            </span>
            <div className="shrink-0 lg:hidden">
              <HeartButton p={product} size="lg" />
            </div>
          </div>
          <button
            type="button"
            disabled={out}
            onClick={() => addToCart("drawer")}
            className="btn btn-primary h-12 w-full lg:w-auto lg:flex-1 py-0 px-5 text-sm sm:text-base"
          >
            <BagIcon className="h-4 w-4 shrink-0" />
            <span>{out ? "Sold out" : `Add to cart · ${money(product.price_cents * qty)}`}</span>
          </button>
          <div className="hidden shrink-0 lg:inline-flex">
            <HeartButton p={product} size="lg" />
          </div>
        </div>

        {!out && (
          <button
            type="button"
            onClick={() => addToCart("checkout")}
            className="btn btn-dark h-12 w-full py-0 text-sm sm:text-base font-bold"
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

      {/* Viewport-fixed Sticky Bottom Bar rendered via Portal into document.body so it NEVER floats inside a column */}
      {mounted &&
        createPortal(
          <div
            aria-hidden={!showBar}
            className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md shadow-[0_-10px_30px_rgba(18,51,33,0.08)] transition-all duration-300 ease-out ${
              showBar ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
            }`}
          >
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-5">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {product.image_url && (
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-white">
                    <Image src={product.image_url} alt="" fill sizes="44px" className="object-cover" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-display truncate text-sm sm:text-base font-bold leading-tight text-forest">
                    {product.name}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-ink/70">
                    {money(product.price_cents * qty)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                <div className="hidden sm:inline-flex">{renderStepper(true)}</div>
                <button
                  type="button"
                  disabled={out}
                  onClick={() => addToCart("drawer")}
                  className="btn btn-primary h-11 py-0 px-4 sm:px-6 text-xs sm:text-sm"
                >
                  <BagIcon className="h-4 w-4 shrink-0" />
                  <span>{out ? "Sold out" : "Add to cart"}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
