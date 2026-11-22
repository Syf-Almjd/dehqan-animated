"use client";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { CheckCircleIcon, CheckIcon, ReceiptIcon, SparklesIcon, TruckIcon } from "./Icons";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";
import type { OrderStatus } from "@/lib/types";

const STEPS: { id: OrderStatus; label: string; icon: ReactNode }[] = [
  { id: "pending", label: "Placed", icon: <ReceiptIcon className="h-4 w-4 sm:h-5 sm:w-5" /> },
  { id: "paid", label: "Confirmed", icon: <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" /> },
  { id: "shipped", label: "Shipped", icon: <TruckIcon className="h-4 w-4 sm:h-5 sm:w-5" /> },
  { id: "delivered", label: "Delivered", icon: <SparklesIcon className="h-4 w-4 sm:h-5 sm:w-5" /> },
];

export default function OrderTimeline({ status }: { status: OrderStatus }) {
  const root = useRef<HTMLDivElement>(null);
  const idx = STEPS.findIndex((s) => s.id === status);
  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-fill]", { scaleX: 0 }, { scaleX: Math.max(0, idx) / (STEPS.length - 1), duration: 1, ease: "expo.out", delay: 0.15 });
      gsap.from("[data-step]", { scale: 0, duration: 0.5, stagger: 0.08, ease: "back.out(2)" });
    }, root);
    return () => ctx.revert();
  }, [idx]);

  if (status === "cancelled") return <p className="card bg-leaf/10 p-5 font-bold text-leaf">This order was cancelled.</p>;
  return (
    <div ref={root} className="card px-3 py-5 sm:p-6">
      <div className="relative mx-4 sm:mx-8">
        <div className="absolute inset-x-0 top-4 sm:top-5 h-1.5 rounded-full bg-ink/10" />
        <div data-fill className="absolute inset-x-0 top-4 sm:top-5 h-1.5 origin-left rounded-full bg-mint" />
        <ol className="relative flex justify-between">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex w-0 flex-col items-center">
              <span data-step className={`grid h-9 w-9 sm:h-12 sm:w-12 shrink-0 place-items-center rounded-full border border-ink/15 ${i <= idx ? "bg-mint text-white" : "bg-white text-forest/60"}`}>
                {i < idx ? <CheckIcon className="h-4 w-4 sm:h-5 sm:w-5" /> : s.icon}
              </span>
              <span className={`mt-2 whitespace-nowrap text-center text-[11px] sm:text-xs font-bold ${i <= idx ? "text-forest" : "opacity-45"}`}>{s.label}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
