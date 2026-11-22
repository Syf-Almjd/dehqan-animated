"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useIsoLayoutEffect } from "@/lib/useIsoLayoutEffect";

type MediaItem =
  | { type: "image"; src: string }
  | { type: "video"; src: string; poster?: string };

export default function ProductGallery({
  images,
  name,
  videoUrl,
}: {
  images: string[];
  name: string;
  videoUrl?: string | null;
}) {
  const mediaList: MediaItem[] = [
    ...images.map((src) => ({ type: "image" as const, src })),
    ...(videoUrl ? [{ type: "video" as const, src: videoUrl, poster: images[0] }] : []),
  ];

  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const zoomLayer = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const prev = useRef(0);

  const currentMedia = mediaList[active] || mediaList[0];
  const isVideo = currentMedia?.type === "video";

  const goNext = () => setActive((i) => (i + 1) % mediaList.length);
  const goPrev = () => setActive((i) => (i - 1 + mediaList.length) % mediaList.length);

  // Cross-fade animation between slides when changing active photo
  useIsoLayoutEffect(() => {
    const slides = frame.current?.querySelectorAll<HTMLElement>("[data-slide]");
    if (!slides || slides.length === 0) return;

    if (prev.current === active) {
      gsap.fromTo(
        frame.current,
        { clipPath: "inset(6% 6% 6% 6% round 24px)", scale: 0.98 },
        { clipPath: "inset(0% 0% 0% 0% round 20px)", scale: 1, duration: 0.9, ease: "expo.out" }
      );
      gsap.set(slides, { autoAlpha: (i: number) => (i === active ? 1 : 0) });
    } else {
      if (slides[prev.current]) {
        gsap.to(slides[prev.current], { autoAlpha: 0, scale: 1.04, duration: 0.45, ease: "power2.out" });
      }
      if (slides[active]) {
        gsap.fromTo(slides[active], { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "expo.out" });
      }
    }
    prev.current = active;
  }, [active]);

  // Desktop 3D tilt + magnifier (fine pointers only, image only)
  useIsoLayoutEffect(() => {
    const el = frame.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (isVideo) {
      gsap.set(el, { rotationX: 0, rotationY: 0 });
      gsap.set(zoomLayer.current, { "--zs": 1 });
      return;
    }

    const rx = gsap.quickTo(el, "rotationX", { duration: 0.7, ease: "power3" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.7, ease: "power3" });

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      rx((0.5 - py) * 8);
      ry((px - 0.5) * 10);
      gsap.to(zoomLayer.current, {
        "--zx": `${px * 100}%`,
        "--zy": `${py * 100}%`,
        duration: 0.25,
        overwrite: true,
      });
    };

    const enter = () => gsap.to(zoomLayer.current, { "--zs": 1.85, duration: 0.6, ease: "power3.out" });
    const leave = () => {
      rx(0);
      ry(0);
      gsap.to(zoomLayer.current, { "--zs": 1, duration: 0.6, ease: "power3.out" });
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, [isVideo]);

  // Mobile swipe listeners
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;

    if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <div className="w-full min-w-0">
      <div style={{ perspective: 1200 }}>
        <div
          ref={frame}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className={`group relative aspect-square sm:aspect-[4/3] w-full select-none overflow-hidden rounded-2xl sm:rounded-[22px] bg-parchment shadow-[0_20px_50px_-25px_rgba(18,51,33,.35)] ${isVideo ? "" : "md:cursor-zoom-in"}`}
        >
          {/* Main media slides */}
          <div
            ref={zoomLayer}
            data-fly
            className="absolute inset-0"
            style={{ transform: "scale(var(--zs, 1))", transformOrigin: "var(--zx, 50%) var(--zy, 50%)" } as React.CSSProperties}
          >
            {mediaList.map((item, i) => (
              <div
                key={item.src}
                data-slide
                className="absolute inset-0"
                style={{ visibility: i === active ? "visible" : "hidden" }}
              >
                {item.type === "image" ? (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="relative h-full w-full cursor-pointer focus:outline-none"
                    aria-label={`View full resolution ${name} image ${i + 1}`}
                  >
                    <Image
                      src={item.src}
                      alt={`${name} – view ${i + 1}`}
                      fill
                      priority={i === 0}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </button>
                ) : (
                  <video
                    src={item.src}
                    poster={item.poster}
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    className="h-full w-full object-cover bg-black"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Nav arrows for touch/desktop */}
          {mediaList.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className={`absolute left-2.5 ${isVideo ? "top-[42%]" : "top-1/2"} -translate-y-1/2 z-10 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full bg-forest/80 text-cream backdrop-blur transition-all hover:bg-gold hover:text-forest active:scale-90`}
                aria-label="Previous photo"
              >
                <span className="text-lg leading-none">‹</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className={`absolute right-2.5 ${isVideo ? "top-[42%]" : "top-1/2"} -translate-y-1/2 z-10 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full bg-forest/80 text-cream backdrop-blur transition-all hover:bg-gold hover:text-forest active:scale-90`}
                aria-label="Next photo"
              >
                <span className="text-lg leading-none">›</span>
              </button>
            </>
          )}

          {/* Bottom badges — hidden on video so native video controls aren't obstructed */}
          {!isVideo && (
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2">
              <span className="hidden md:inline-flex rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-bold text-forest shadow-xs backdrop-blur">
                ⌕ Hover to zoom
              </span>
              <span className="md:hidden inline-flex items-center gap-1 rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-bold text-forest shadow-xs backdrop-blur">
                <span>🔍</span> Tap to expand
              </span>
            </div>
          )}

          <div className={`pointer-events-none absolute ${isVideo ? "top-3 right-3" : "bottom-3 right-3"} flex items-center gap-1.5`}>
            {isVideo && (
              <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-forest shadow-xs">
                ▶ Video
              </span>
            )}
            {mediaList.length > 1 && (
              <span className="rounded-full bg-forest/85 px-2.5 py-1 text-[11px] font-bold text-cream backdrop-blur">
                {active + 1} / {mediaList.length}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Thumbnails row */}
      {mediaList.length > 1 && (
        <div className="mt-3 flex gap-2 sm:gap-2.5 overflow-x-auto pb-1 no-scrollbar snap-x">
          {mediaList.map((item, i) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={item.type === "video" ? "Watch video" : `Show photo ${i + 1}`}
              aria-pressed={i === active}
              className={`relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 snap-center overflow-hidden rounded-xl border-2 transition-all ${
                i === active
                  ? "border-gold shadow-md ring-2 ring-gold/40"
                  : "border-transparent opacity-65 hover:opacity-100"
              }`}
            >
              {item.type === "image" ? (
                <Image src={item.src} alt="" fill sizes="80px" className="object-cover" />
              ) : (
                <div className="relative h-full w-full bg-forest text-cream flex items-center justify-center">
                  {item.poster && (
                    <Image src={item.poster} alt="" fill sizes="80px" className="object-cover opacity-55" />
                  )}
                  <span className="relative z-10 grid h-7 w-7 place-items-center rounded-full bg-gold text-forest text-xs font-bold shadow">
                    ▶
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal for mobile and desktop full resolution inspection */}
      {lightboxOpen && currentMedia?.type === "image" && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 z-50 grid h-11 w-11 place-items-center rounded-full bg-white/20 text-white text-xl font-bold hover:bg-white/40 active:scale-95"
            aria-label="Close full size view"
          >
            ✕
          </button>
          {mediaList.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-50 grid h-11 w-11 place-items-center rounded-full bg-white/20 text-white text-2xl font-bold hover:bg-white/40"
                aria-label="Previous image"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-50 grid h-11 w-11 place-items-center rounded-full bg-white/20 text-white text-2xl font-bold hover:bg-white/40"
                aria-label="Next image"
              >
                ›
              </button>
            </>
          )}
          <div
            className="relative h-[82vh] w-[92vw] max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={currentMedia.src}
              alt={name}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
          </div>
          <div className="absolute bottom-5 inset-x-0 text-center pointer-events-none">
            <span className="rounded-full bg-forest/85 px-4 py-1.5 text-xs font-bold text-cream backdrop-blur">
              {name} · {active + 1} of {mediaList.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
