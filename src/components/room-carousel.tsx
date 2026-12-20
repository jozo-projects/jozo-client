"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function RoomCarousel({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const pauseUntil = useRef(0);
  const interacting = useRef(false);

  const [edges, setEdges] = useState({ start: true, end: true });
  const [progress, setProgress] = useState(0);
  const items = Children.toArray(children);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      setEdges({ start: track.scrollLeft <= 1, end: track.scrollLeft >= max - 1 });
      setProgress(max ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0);
    };
    update();
    track.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => { track.removeEventListener("scroll", update); observer.disconnect(); };
  }, [items.length]);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = window.setInterval(() => {
      const track = trackRef.current;
      const first = track?.firstElementChild as HTMLElement | null;
      if (!track || !first || document.hidden || interacting.current || Date.now() < pauseUntil.current || regionRef.current?.contains(document.activeElement) || window.matchMedia("(prefers-reduced-motion: reduce)").matches || track.scrollWidth <= track.clientWidth + 1) return;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      track.scrollTo({ left: end ? 0 : track.scrollLeft + first.offsetWidth + gap, behavior: "smooth" });
    }, 6000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  function move(direction: number) {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    pauseUntil.current = Date.now() + 10000;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (first.offsetWidth + gap), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return (
    <div ref={regionRef} role="region" aria-roledescription="carousel" aria-label="Các loại phòng"
      onMouseEnter={() => { interacting.current = true; }}
      onMouseLeave={() => { interacting.current = false; pauseUntil.current = Date.now() + 6000; }}
      onTouchStart={() => { interacting.current = true; }}
      onTouchEnd={() => { interacting.current = false; pauseUntil.current = Date.now() + 10000; }}
      onTouchCancel={() => { interacting.current = false; pauseUntil.current = Date.now() + 10000; }}>
      <div className="relative md:px-6 lg:px-0">
      <div ref={trackRef} tabIndex={0} aria-label="Vuốt ngang để xem các loại phòng" className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 scrollbar-hide focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        {items.map((item, index) => (
          <div key={index} className={items.length === 1 ? "w-full max-w-[360px] mx-auto shrink-0 snap-start" : "w-[84%] max-w-[360px] shrink-0 snap-start sm:w-[46%] lg:w-[calc(25%_-_12px)] lg:grow"}>
            {item}
          </div>
        ))}
      </div>
      {items.length > 1 && !(edges.start && edges.end) && <>
        <button type="button" onClick={() => move(-1)} disabled={edges.start} aria-label="Xem phòng trước" className="absolute left-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-primary/15 bg-background text-primary shadow-lg transition hover:bg-primary hover:text-white disabled:opacity-30 md:grid focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><ChevronLeft size={22} /></button>
        <button type="button" onClick={() => move(1)} disabled={edges.end} aria-label="Xem phòng tiếp theo" className="absolute right-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-primary/15 bg-background text-primary shadow-lg transition hover:bg-primary hover:text-white disabled:opacity-30 md:grid focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><ChevronRight size={22} /></button>
      </>}
      </div>
      {items.length > 1 && !(edges.start && edges.end) && <div className="mt-2 flex items-center justify-center gap-2">
        <div className="h-1 w-24 overflow-hidden rounded-full bg-primary/15" aria-hidden="true"><div className="h-full w-1/3 rounded-full bg-primary transition-transform duration-300" style={{ transform: `translateX(${progress * 200}%)` }} /></div>

      </div>}
    </div>
  );
}
