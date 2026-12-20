import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Promotion } from "@/types/promotion";
import styles from "./home-experience.module.css";

export default function PromotionSection({
  promotions,
}: {
  promotions: Promotion[];
}) {
  if (!promotions.length) return null;
  return (
    <section id="uu-dai">
      <h2>
        Ưu đãi <em>tại Jozo</em>
      </h2>
      <div className={styles.offers}>
        {promotions.map(({ slug, id, title, image }) => (
          <Link key={id} href={`/promotions/${slug}`}>
            <Image
              src={image}
              alt=""
              width={640}
              height={640}
              sizes="(max-width:640px) 90vw, 280px"
            />
            <span>
              {title}
              <ArrowUpRight aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
