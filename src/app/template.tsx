"use client";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

let firstLoad = true;

/** Subtle, fast page entrance so navigation feels crisp and instant without blocking clicks. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [isFirst] = useState(() => firstLoad);
  const wrap = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    firstLoad = false;
    if (isFirst || !wrap.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      wrap.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" }
    );
    return () => { tween.kill(); };
  }, [isFirst]);

  return <div ref={wrap}>{children}</div>;
}
