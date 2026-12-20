"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { mountOrbit } from "./fusion-motion";
import styles from "./fusion.module.css";
import type { Promotion } from "@/types/promotion";

type Item = { title: string; image: string; href: string; poster?: boolean };
const price: Item = {
  title: "Bảng giá",
  image: "/images/price-list.png",
  href: "/images/price-list.png",
  poster: true,
};
function offer(data: Promotion[], slug: string, title: string): Item {
  const item = data.find((p) => p.slug === slug);
  return item
    ? { title, image: item.image, href: `/promotions/${slug}`, poster: true }
    : price;
}
export default function HomeHero({ offers }: { offers: Promotion[] }) {
  const items: Item[] = [
    {
      title: "Music Box",
      image: "/images/home/music-box.jpg",
      href: "/gioi-thieu#music-box",
    },
    offer(offers, "uu-dai-cuoi-nam-thang-12", "Ưu đãi tháng 12"),
    {
      title: "Nintendo Switch",
      image: "/images/home/dorm.jpg",
      href: "/gioi-thieu#nintendo-switch",
    },
    offer(offers, "dang-ky-thanh-vien", "Thành viên Jozo"),
    {
      title: "Board Game",
      image: "/images/home/board-game.jpg",
      href: "/gioi-thieu#board-game",
    },
    {
      title: "Netflix",
      image: "/images/home/large-box.jpg",
      href: "/gioi-thieu#music-box",
    },
  ];
  const [index, setIndex] = useState(0),
    [focused, setFocused] = useState(false),
    [paused, setPaused] = useState(false),
    [photo, setPhoto] = useState<Item | null>(null),
    [holding, setHolding] = useState(false);
  const stage = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    motion = useRef<ReturnType<typeof mountOrbit> | null>(null),
    start = useRef(0),
    swiped = useRef(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(media.matches);
    update();
    media.addEventListener("change", update);
    const orbit = mountOrbit(stage.current!, setIndex);
    motion.current = orbit;
    return () => {
      orbit.dispose();
      motion.current = null;
      media.removeEventListener("change", update);
    };
  }, []);
  useEffect(
    () => motion.current?.pause(paused || focused || holding || !!photo),
    [paused, focused, holding, photo],
  );
  function show(item: Item) {
    setPhoto(item);
    dialog.current?.showModal();
  }
  function step(delta: number) {
    motion.current?.step(delta);
  }
  return (
    <section className={styles.hero} aria-label="Khám phá Jozo">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <small>TỔ HỢP GIẢI TRÍ</small>
          <h1>
            Khám phá Jozo<span key={index}>{items[index].title}</span>
          </h1>
          <p>Hát hết bài, chơi tiếp ván nữa!</p>
          <div className={styles.actions}>
            <a href="#booking">
              Đặt box ngay <ArrowUpRight size={18} />
            </a>
            <button onClick={() => show(price)}>Bảng giá</button>
          </div>

        </div>
        <div
          ref={stage}
          data-orbit=""
          className={styles.orbit}
          onPointerDown={(e) => {
            start.current = e.clientX;
            swiped.current = false;
            setHolding(true);
            (e.target as Element).setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            const dx = e.clientX - start.current;
            if (Math.abs(dx) > 35) {
              swiped.current = true;
              step(dx < 0 ? 1 : -1);
            }
            setHolding(false);
          }}
          onPointerCancel={() => setHolding(false)}
          onBlur={() => setFocused(false)}
          onFocus={(e) => {
            if (e.target.matches(":focus-visible")) setFocused(true);
          }}
        >
          <i />
          <i />
          <i />
          <canvas width={640} height={640} aria-hidden="true" />
          <span>
            <Image
              src="/images/jozo-logo.webp"
              width={160}
              height={60}
              alt="Jozo"
              loading="eager"
            />
          </span>
          {items.map((item) => (
            <button
              key={item.title}
              aria-label={"Xem ảnh " + item.title}
              onClick={(e) => {
                if (!swiped.current || !e.detail) show(item);
              }}
            >
              <Image
                src={item.image}
                alt=""
                fill
                sizes="140px"
                loading="eager"
                draggable={false}
                style={{ objectFit: item.poster ? "contain" : "cover" }}
              />
              {!item.poster && <strong>{item.title}</strong>}
            </button>
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <b key={i} />
          ))}
        </div>
      </div>
      <dialog
        className={styles.viewer}
        ref={dialog}
        aria-label={photo?.title}
        onClose={() => setPhoto(null)}
      >
        {photo && (
          <>
            <button aria-label="Đóng" onClick={() => dialog.current?.close()}>
              <X />
            </button>
            <Image
              src={photo.image}
              width={1000}
              height={1000}
              alt={photo.title}
            />
            <a href={photo.href}>{photo.title} ↗</a>
          </>
        )}
      </dialog>
    </section>
  );
}
