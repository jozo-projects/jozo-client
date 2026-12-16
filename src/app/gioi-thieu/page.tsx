import AboutServicesPage from "@/components/about-services-page";
import {
  buildJozoServicesJsonLd,
  jozoServicesKeywords,
  jozoServicesSeoDescription,
} from "@/data/services";
import type { Metadata } from "next";
import { headers } from "next/headers";

export const metadata: Metadata = {
  title:
    "Giới thiệu | JOZO Biên Hòa — Box riêng tư all-in-one, không thuế phí dịch vụ",
  description: jozoServicesSeoDescription,
  keywords: jozoServicesKeywords,
  alternates: { canonical: "/gioi-thieu" },
  openGraph: {
    title: "Giới thiệu JOZO Biên Hòa — Box riêng tư all-in-one",
    description: jozoServicesSeoDescription,
    url: "/gioi-thieu",
    images: ["/images/jozo-thumbnail.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Giới thiệu JOZO Biên Hòa — Box riêng tư all-in-one",
    description: jozoServicesSeoDescription,
    images: ["/images/jozo-thumbnail.jpg"],
  },
};

export default async function AboutPage() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const jsonLd = buildJozoServicesJsonLd();

  return (
    <>
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto w-full max-w-5xl">
        <AboutServicesPage />
      </div>
    </>
  );
}
