"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

export interface FeaturedItem {
  id: string;
  name: string;
  image: string;
  href: string;
}

interface FeaturedCarouselProps {
  products: FeaturedItem[];
}

const runningAnimations = new WeakMap<HTMLDivElement, number>();

function animateScrollLeft(
  track: HTMLDivElement,
  target: number,
  duration = 650
) {
  const previous = runningAnimations.get(track);
  if (previous != null) cancelAnimationFrame(previous);

  const start = track.scrollLeft;
  const distance = target - start;
  if (Math.abs(distance) < 1) return;

  // Scroll-snap would otherwise jump straight to the next card and skip the
  // intermediate frames. Disable it while the animation runs, then restore it.
  track.style.scrollSnapType = "none";
  const startTime = performance.now();
  const easeInOutCubic = (progress: number) =>
    progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / duration);
    track.scrollLeft = start + distance * easeInOutCubic(progress);

    if (progress < 1) {
      runningAnimations.set(track, requestAnimationFrame(step));
    } else {
      track.style.scrollSnapType = "";
      runningAnimations.delete(track);
    }
  };

  runningAnimations.set(track, requestAnimationFrame(step));
}

function scrollTrackByCard(track: HTMLDivElement, direction: 1 | -1) {
  const firstCard = track.firstElementChild as HTMLElement | null;
  const gap = Number.parseFloat(getComputedStyle(track).columnGap || "0") || 0;
  const cardWidth =
    firstCard?.getBoundingClientRect().width ?? track.clientWidth;
  const maxScrollLeft = track.scrollWidth - track.clientWidth;
  const target = Math.max(
    0,
    Math.min(maxScrollLeft, track.scrollLeft + direction * (cardWidth + gap))
  );

  animateScrollLeft(track, target);
}

export default function FeaturedCarousel({
  products,
}: FeaturedCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const pausedRef = useRef(false);

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    scrollTrackByCard(track, direction);
  };

  const pause = () => {
    pausedRef.current = true;
  };

  const resume = () => {
    pausedRef.current = false;
  };

  const handleFocusIn = (event: React.FocusEvent<HTMLElement>) => {
    const section = sectionRef.current;
    if (section && !section.contains(event.relatedTarget as Node | null)) {
      pause();
    }
  };

  const handleFocusOut = (event: React.FocusEvent<HTMLElement>) => {
    const section = sectionRef.current;
    if (section && !section.contains(event.relatedTarget as Node | null)) {
      resume();
    }
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track || products.length <= 1) return;

    const interval = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      if (pausedRef.current) return;
      if (track.scrollWidth <= track.clientWidth + 1) return;

      const atEnd =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;

      if (atEnd) {
        animateScrollLeft(track, 0, 900);
        return;
      }

      scrollTrackByCard(track, 1);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [products.length]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-heading"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={handleFocusIn}
      onBlur={handleFocusOut}
    >
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2
          id="featured-heading"
          className="text-heading text-brand-black sm:text-heading-lg"
        >
          Destacados
        </h2>

        {products.length > 1 && (
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Ver destacados anteriores"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-blue/30 bg-white text-brand-blue hover:bg-brand-blue hover:text-white transition-colors"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Ver más destacados"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-blue/30 bg-white text-brand-blue hover:bg-brand-blue hover:text-white transition-colors"
            >
              →
            </button>
          </div>
        )}
      </div>

      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <Link
            key={product.id}
            href={product.href}
            className="group snap-start shrink-0 w-full sm:w-[calc((100%_-_1rem)/2)] lg:w-[calc((100%_-_3rem)/4)]"
          >
            <div className="rounded-card bg-white p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover">
              <div className="relative aspect-square overflow-hidden">
                <div className="absolute inset-4">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
              <h3 className="mt-3 px-2 text-center text-sm font-semibold leading-tight text-brand-black line-clamp-2">
                {product.name}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
