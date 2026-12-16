import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSitePolicy, sitePolicies } from "@/data/site-policies";

type PolicyPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PolicyPageProps): Promise<Metadata> {
  const policy = getSitePolicy((await params).slug);
  if (!policy) notFound();
  return {
    title: `${policy.title} | Jozo`,
    description: policy.summary,
    alternates: { canonical: `/chinh-sach/${policy.slug}` },
  };
}

export default async function PolicyPage({ params }: PolicyPageProps) {
  const policy = getSitePolicy((await params).slug);
  if (!policy) notFound();
  return (
    <div className="mx-auto max-w-3xl py-4 sm:py-8">
      <nav aria-label="Đường dẫn" className="mb-6 text-sm">
        <Link href="/chinh-sach" className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">← Tất cả chính sách</Link>
      </nav>
      <article>
        <header className="mb-8 border-b border-border pb-6">
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{policy.title}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{policy.summary}</p>
        </header>
        <div className="space-y-8">
          {policy.sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 text-xl font-semibold leading-7">{section.title}</h2>
              <div className="space-y-3 text-base leading-7 text-foreground/90">
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}
        </div>
      </article>
      <aside aria-label="Hỗ trợ khách hàng" className="mt-8 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold">Khách iu cần hỗ trợ?</h2>
        <div className="mt-2 flex flex-wrap gap-x-5 text-sm">
          <a href="tel:0359660934" className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">Gọi 035 966 0934</a>
          <Link href="/booking-search" className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">Tra cứu đặt box</Link>
          <Link href="/membership" className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">Chính sách thành viên</Link>
        </div>
        <a href="mailto:jozostudiollc@gmail.com" className="inline-flex min-h-11 max-w-full items-center break-all text-sm text-primary underline-offset-4 hover:underline">jozostudiollc@gmail.com</a>
      </aside>
      <nav aria-label="Chính sách liên quan" className="mt-7 flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-4 text-sm text-muted-foreground">
        {sitePolicies.filter((item) => item.slug !== policy.slug).map((item) => (
          <Link key={item.slug} href={`/chinh-sach/${item.slug}`} className="inline-flex min-h-11 items-center hover:text-primary hover:underline">{item.title}</Link>
        ))}
      </nav>
    </div>
  );
}
