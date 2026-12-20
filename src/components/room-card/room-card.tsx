import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import type { RoomType } from "@/types/room";
import RoomImageCarousel from "./images-list";
import styles from "../home-experience.module.css";

const details: Record<string, [string, string]> = {
  small: ["S-Box", "1–5 người · Box riêng"],
  medium: ["S-Box", "1–5 người · Box riêng"],
  large: ["L-Box", "6–8 người · Box riêng"],
  dorm: ["Dorm", "Nintendo Switch · Khu chung"],
  board_game: ["Board Game", "2–10 người · 20 trò chơi"],
};
export default function RoomCard({
  room,
  minPrice,
}: {
  room: RoomType;
  minPrice: number;
}) {
  const [title, description] = details[room.type] ?? [
    room.roomName || "Box",
    "Xem thông tin phòng",
  ];
  return (
    <article className={styles.room}>
      <RoomImageCarousel
        images={room.images || []}
        roomName={room.roomName || title}
        roomType={title}
        fallbackImageKey={room.type}
      />
      <Link href={`/${room.type}`}>
        <h3>{title}</h3>
        <p>
          <Users size={15} aria-hidden />
          {description}
        </p>
        <div>
          {minPrice > 0 ? (
            <>
              Từ <strong>{minPrice.toLocaleString("vi-VN")}đ</strong>/giờ
            </>
          ) : (
            <strong>Liên hệ để biết giá</strong>
          )}
        </div>
        <span>
          Đặt ngay <ArrowUpRight size={17} aria-hidden />
        </span>
      </Link>
    </article>
  );
}
