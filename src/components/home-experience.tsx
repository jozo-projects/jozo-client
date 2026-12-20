import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Gamepad2,
  Music2,
  Utensils,
  Clock3,
  HeartHandshake,
} from "lucide-react";
import styles from "./home-experience.module.css";
export { default as HomeHero } from "./home-hero-carousel";

const experiences = [
  {
    icon: Music2,
    title: "Nhạc mới",
    description: "Chọn ngay những bài đang thịnh hành.",
  },
  {
    icon: Gamepad2,
    title: "Phim & game",
    description: "Netflix và Nintendo Switch.",
  },
  {
    icon: Utensils,
    title: "Gọi món",
    description: "Chọn đồ ăn, nước uống trên tablet.",
  },
  {
    icon: Clock3,
    title: "Theo dõi giờ",
    description: "Xem thời gian sử dụng ngay trong phòng.",
  },
  {
    icon: HeartHandshake,
    title: "Nhân viên thân thiện",
    description: "Được khách hàng đánh giá cao.",
  },
];
const places = [
  {
    title: "Music Box",
    description:
      "Hát hết bài, đổi sang xem phim hay chơi game trong box riêng.",
    image: "music-box",
    anchor: "music-box",
  },
  {
    title: "Dorm",
    description: "Đến 40 game Nintendo Switch cho 1–4 người.",
    image: "dorm",
    anchor: "nintendo-switch",
  },
  {
    title: "Board Game",
    description: "20 trò chơi cho nhóm từ 2 đến 10 người.",
    image: "board-game",
    anchor: "board-game",
  },
];
export function HomeStory() {
  return (
    <>
      <section id="khong-gian">
        <h2>
          Hôm nay <em>chơi gì?</em>
        </h2>
        <div className={styles.places}>
          {places.map(({ title, description, image, anchor }, i) => (
            <Link
              key={anchor}
              className={styles.place}
              href={`/gioi-thieu#${anchor}`}
            >
              <Image
                src={`/images/home/${image}.jpg`}
                alt=""
                fill
                sizes={
                  i === 0
                    ? "(max-width: 1200px) 96vw, 1152px"
                    : "(max-width: 680px) 94vw, 550px"
                }
              />
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
                <span>
                  Xem chi tiết <ArrowUpRight size={16} aria-hidden />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section id="trai-nghiem">
        <h2>
          Tiện ích <em>tại Jozo</em>
        </h2>
        <div className={styles.features}>
          {experiences.map(({ icon: Icon, title, description }) => (
            <article key={title}>
              <Icon size={30} aria-hidden />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
