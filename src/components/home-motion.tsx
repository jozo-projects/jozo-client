"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function HomeMotion({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    if (!container || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = Array.from(container.querySelectorAll<HTMLElement>("[data-home-reveal]"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-home-visible", "true");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -20px 0px" });
    targets.forEach((target) => {
      if (target.getBoundingClientRect().top > window.innerHeight) {
        target.setAttribute("data-home-pending", "true");
        observer.observe(target);
      }
    });
    return () => observer.disconnect();
  }, []);

  return <div ref={root} className={className}>{children}</div>;
}
