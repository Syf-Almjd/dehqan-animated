"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

gsap.registerPlugin(ScrollTrigger);

type Props = { children: React.ReactNode; className?: string; delay?: number };

export function Reveal({ children, className, delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { opacity: 1, y: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          delay,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 95%", once: true },
        }
      );
    });
    return () => ctx.revert();
  }, [delay]);
  return <div ref={ref} data-reveal className={className}>{children}</div>;
}

/** Children appear smoothly row by row as each scrolls into view. */
export function RevealGroup({ children, className }: Omit<Props, "delay">) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(kids, { opacity: 1, y: 0, scale: 1 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set(kids, { opacity: 0, y: 22, scale: 0.98 });
      ScrollTrigger.batch(kids, {
        start: "top 96%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            ease: "power3.out",
            stagger: 0.05,
            overwrite: true,
            clearProps: "transform",
          }),
      });
    });
    return () => ctx.revert();
  }, []);
  return <div ref={ref} data-reveal-group className={className}>{children}</div>;
}

/** Gently unfolds into place as you scroll toward it. */
export function ScrubZoom({ children, className }: Omit<Props, "delay">) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scale: 0.94, y: 24 },
        {
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 40%", scrub: 0.6 },
        }
      );
    });
    return () => ctx.revert();
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
