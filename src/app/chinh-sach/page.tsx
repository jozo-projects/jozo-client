import type { Metadata } from "next";
import Link from "next/link";
import { sitePolicies } from "@/data/site-policies";

export const metadata: Metadata = {
  title: "Chính sách | Jozo",
  description: "Thông tin đặt và huỷ box, thanh toán, bảo vệ dữ liệu cá nhân và hỗ trợ khách hàng tại Jozo.",
  alternates: { canonical: "/chinh-sach" },
};

export default function PoliciesPage() {
  return (
    <div className="mx-auto max-w-4xl py-4 sm:py-8">
      <header className="mb-7">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Chính sách Jozo</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          Những thông tin khách iu cần biết khi đặt box, sử dụng dịch vụ và chia sẻ thông tin với Jozo.
        </p>
      </header>
      <nav aria-label="Các chính sách" className="grid gap-4 sm:grid-cols-2">
        {sitePolicies.map((policy) => (
          <Link key={policy.slug} href={`/chinh-sach/${policy.slug}`} className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <h2 className="text-lg font-semibold leading-7">{policy.title} <span aria-hidden="true">→</span></h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{policy.summary}</p>
          </Link>
        ))}
        <Link href="/membership" className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
          <h2 className="text-lg font-semibold leading-7">Chính sách thành viên <span aria-hidden="true">→</span></h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Xem quyền lợi, tích luỹ và điều kiện áp dụng của chương trình thành viên.</p>
        </Link>
      </nav>
    </div>
  );
}
