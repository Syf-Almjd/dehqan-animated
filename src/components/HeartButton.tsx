"use client";
import { useRef } from "react";
import gsap from "gsap";
import { HeartIcon } from "./Icons";
import { useWishlist } from "@/store/wishlist";
import { useUI } from "@/store/ui";
import { useMounted } from "@/lib/useMounted";
import type { CardProduct } from "@/lib/types";

export default function HeartButton({ p, className = "", size = "md" }: { p: CardProduct; className?: string; size?: "sm" | "md" | "lg" }) {
  const mounted = useMounted();
  const on = useWishlist((s) => s.items.some((i) => i.id === p.id)) && mounted;
  const toggle = useWishlist((s) => s.toggle);
  const toast = useUI((s) => s.toast);
  const btn = useRef<HTMLButtonElement>(null);

  const click = () => {
    const added = toggle(p);
    const el = btn.current!;
    gsap.fromTo(el, { scale: 0.72 }, { scale: 1, duration: 0.65, ease: "elastic.out(1, 0.4)" });
    if (added) {
      // Subtle floating dot burst (SVG-style circles, zero emoji)
      for (let i = 0; i < 6; i++) {
        const dot = document.createElement("span");
        dot.className = "pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-gold";
        el.appendChild(dot);
        const a = (i / 6) * Math.PI * 2;
        gsap.fromTo(
          dot,
          { x: -3, y: -3, scale: 0.4, opacity: 1 },
          { x: Math.cos(a) * 24 - 3, y: Math.sin(a) * 24 - 3, scale: 1, opacity: 0, duration: 0.6, ease: "power3.out", onComplete: () => dot.remove() }
        );
      }
    }
    toast(added ? `Saved ${p.name}` : "Removed from wishlist", added ? { href: "/wishlist", cta: "View" } : { tone: "info" });
  };

  const dims =
    size === "sm"
      ? "h-8 w-8 sm:h-10 sm:w-10"
      : size === "lg"
        ? "h-11 w-11 lg:h-12 lg:w-12"
        : "h-10 w-10";
  const iconDims =
    size === "sm"
      ? "h-4 w-4 sm:h-5 sm:w-5"
      : "h-5 w-5";

  return (
    <span className={className || "relative inline-flex"}>
      <button
        type="button"
        ref={btn}
        onClick={click}
        aria-pressed={on}
        aria-label={on ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
        className={`relative grid place-items-center rounded-full border border-ink/15 bg-white transition-colors hover:border-gold hover:bg-gold/15 ${dims} ${on ? "border-leaf/30 text-leaf" : "text-forest"}`}
      >
        <HeartIcon filled={on} className={iconDims} />
      </button>
    </span>
  );
}
