"use client";
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./home-experience.module.css";

export default function HomeMotion({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const root = useRef<HTMLDivElement>(null),
    line = useRef<SVGPathElement>(null);
  useEffect(() => {
    const host = root.current!,
      path = line.current!,
      orbit = host.querySelector<HTMLElement>("[data-orbit]");
    if (!orbit) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      origin = 0,
      height = 1;
    function draw() {
      frame = 0;
      const progress = (scrollY + innerHeight * 0.82 - origin) / height;
      path.style.strokeDashoffset = String(
        media.matches ? 0 : 1 - Math.max(0, Math.min(1, progress)),
      );
    }
    function scroll() {
      if (!frame && !media.matches) frame = requestAnimationFrame(draw);
    }
    function layout() {
      if (!orbit) return;
      const box = host.getBoundingClientRect(),
        ring = orbit.getBoundingClientRect();
      const x = ring.left - box.left + ring.width / 2,
        y = ring.top - box.top + ring.height / 2,
        turn =
          (orbit.closest("section") ?? orbit).getBoundingClientRect().bottom -
          box.top;
      origin = scrollY + box.top + y;
      height = box.height - y;
      path.setAttribute(
        "d",
        `M${x} ${y} C${x} ${turn + 20} 2 ${turn - 65} 2 ${turn + 50} V${box.height - 10}`,
      );
      draw();
    }
    const observer = new ResizeObserver(layout);
    observer.observe(host);
    observer.observe(orbit);
    layout();
    window.addEventListener("scroll", scroll, { passive: true });
    media.addEventListener("change", layout);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      media.removeEventListener("change", layout);
    };
  }, []);
  return (
    <div className={className} ref={root}>
      <svg className={styles.beam} aria-hidden="true">
        <path
          ref={line}
          fill="none"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset="1"
        />
      </svg>
      {children}
    </div>
  );
}
