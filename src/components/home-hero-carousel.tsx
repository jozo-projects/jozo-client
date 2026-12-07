"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./home-experience.module.css";

export default function HomeHeroCarousel({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  function goTo(index: number) {
    const element = track.current;
    if (!element) return;
    element.scrollTo({ left: index * element.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  useEffect(() => {
    if (hovered || focused) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !motion.matches) goTo(active === 0 ? 1 : 0);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [active, hovered, focused]);

  return (
    <div className={styles.heroCarousel} role="region" aria-roledescription="carousel" aria-label="Bảng giá và không gian Jozo"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className={styles.heroSlides} ref={track} onScroll={(event) => {
        const element = event.currentTarget;
        if (element.clientWidth) setActive(Math.round(element.scrollLeft / element.clientWidth));
      }}>
        {children}
      </div>
      <div className={styles.heroCarouselControls}>
        <div className={styles.heroCarouselDots}>
          <button type="button" onClick={() => goTo(0)} aria-label="Trang 1: Bảng giá" aria-current={active === 0 ? "true" : undefined} />
          <button type="button" onClick={() => goTo(1)} aria-label="Trang 2: Không gian Jozo" aria-current={active === 1 ? "true" : undefined} />
        </div>
      </div>
    </div>
  );
}
