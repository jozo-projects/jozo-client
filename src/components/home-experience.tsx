import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Gamepad2, Music2, Utensils, Clock3, HeartHandshake } from "lucide-react";
import HomeMotion from "@/components/home-motion";
import HomeHeroCarousel from "@/components/home-hero-carousel";
import styles from "./home-experience.module.css";

const experiences = [
  { icon: Music2, title: "Music Box", description: "Cập nhật các bài hát mới và đang thịnh hành, dễ dàng tìm và chọn nhạc ngay trong phòng." },
  { icon: Gamepad2, title: "Netflix & Nintendo Switch", description: "Xem phim trên Netflix hoặc chơi Nintendo Switch cùng bạn bè." },
  { icon: Utensils, title: "Gọi món tại phòng", description: "Chọn đồ ăn và nước uống ngay trên tablet." },
  { icon: Clock3, title: "Chủ động thời gian", description: "Theo dõi thời gian sử dụng ngay trong phòng." },
  { icon: HeartHandshake, title: "Nhân viên thân thiện", description: "Đội ngũ Jozo thân thiện, được khách hàng đánh giá cao." },
];

const places = [
  { title: "Music Box", description: "Hát, chơi game, xem Netflix và chơi Board Game trong box riêng.", image: "/images/home/music-box.jpg", alt: "Không gian Music Box tại Jozo", href: "/gioi-thieu#music-box" },
  { title: "Dorm", description: "Đến 40 game Nintendo Switch, dành cho 1–4 người chơi.", image: "/images/home/dorm.jpg", alt: "Không gian Dorm tại Jozo", href: "/gioi-thieu#nintendo-switch" },
  { title: "Board Game", description: "20 trò chơi đa dạng, dành cho 2–10 người chơi.", image: "/images/home/board-game.jpg", alt: "Không gian Board Game tại Jozo", href: "/gioi-thieu#board-game" },
];

function Led() {
  return (
    <svg className={styles.led} viewBox="0 0 1280 960" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path className={`${styles.ledGlow} ${styles.red}`} d="M815 120 L758 244 L762 486" />
      <path className={`${styles.ledCore} ${styles.red}`} d="M815 120 L758 244 L762 486" />
      <path className={`${styles.ledGlow} ${styles.blue}`} d="M460 128 L531 252 L537 492" />
      <path className={`${styles.ledCore} ${styles.blue}`} d="M460 128 L531 252 L537 492" />
    </svg>
  );
}

export function HomeHero() {
  const tiles = [
    { src: "/images/home/music-box.jpg", label: "Music Box" },
    { src: "/images/home/large-box.jpg", label: "Netflix · Box riêng" },
    { src: "/images/home/dorm.jpg", label: "Dorm · Nintendo Switch", led: true },
    { src: "/images/home/board-game.jpg", label: "Board Game" },
  ];
  return (
    <>
      <div className={styles.welcome} aria-hidden="true"><Image src="/images/jozo-logo.webp" alt="" width={144} height={50} priority /><span>Chào mừng đến với Jozo</span></div>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <h1 id="home-title">Tổ hợp giải trí.<br /><span>Chơi theo cách bạn thích.</span></h1>
            <p className={styles.heroDescription}>Hát Music Box, xem Netflix, chơi Nintendo Switch và Board Game tại Jozo.</p>
            <Link href="/#booking" className={styles.primaryAction}>Chọn box của bạn <ArrowUpRight size={18} /></Link>
          </div>
          <HomeHeroCarousel>
            <div className={styles.priceSlide} role="group" aria-roledescription="slide" aria-label="1 trên 2: Bảng giá Jozo">
              <a href="/images/price-list.png" target="_blank" rel="noopener noreferrer" aria-label="Mở ảnh bảng giá để xem lớn hơn">
                <Image src="/images/price-list.png" alt="Bảng giá Music Box, Nintendo Dorm và Board Game tại Jozo" fill sizes="(max-width: 767px) 90vw, 55vw" priority className={styles.priceImage} />
              </a>
            </div>
            <div className={styles.collage} role="group" aria-roledescription="slide" aria-label="2 trên 2: Các không gian tại Jozo">
              {tiles.map((tile) => (
                <div className={styles.tile} key={tile.label}>
                  <Image src={tile.src} alt={`Không gian ${tile.label} tại Jozo`} fill sizes="(max-width: 767px) 50vw, 28vw" className={styles.tileImage} />
                  {tile.led && <Led />}
                  <span>{tile.label}</span>
                </div>
              ))}
            </div>
          </HomeHeroCarousel>
        </div>
        <a className={styles.scrollHint} href="#khong-gian"><ArrowDown size={16} /> Khám phá Jozo</a>
      </section>
    </>
  );
}

export function HomeStory() {
  return (
    <HomeMotion className={styles.story}>
      <section className={styles.spaceSection} id="khong-gian">
        <div className={styles.sectionHeading} data-home-reveal>
          <div><p className={styles.eyebrow}>KHÁM PHÁ JOZO</p><h2>Mỗi cuộc hẹn,<br />một không gian.</h2></div>
          <p>Music Box riêng tư kết hợp hát, chơi game, xem Netflix và Board Game; cùng khu Dorm chơi Nintendo Switch.</p>
        </div>
        <div className={styles.places}>
          {places.map((place) => <Link href={place.href} className={styles.place} key={place.title} data-home-reveal>
            <Image src={place.image} alt={place.alt} fill sizes="(max-width: 767px) 90vw, 33vw" className={styles.placeImage} />
            <div><h3>{place.title}</h3><p>{place.description}</p><span className={styles.placeAction}>Xem chi tiết <ArrowUpRight size={15} aria-hidden="true" /></span></div>
          </Link>)}
        </div>
      </section>
      <section className={styles.features} id="trai-nghiem">
        <div className={styles.featuresInner}>
          <div data-home-reveal><p className={styles.eyebrow}>TRẢI NGHIỆM TẠI JOZO</p><h2>Tiện ích và dịch vụ tại Jozo.</h2></div>
          <div className={styles.featureGrid}>
            {experiences.map(({ icon: Icon, title, description }) => <article key={title} data-home-reveal><Icon size={24} aria-hidden="true"/><h3>{title}</h3><p>{description}</p></article>)}
          </div>
        </div>
      </section>
    </HomeMotion>
  );
}
