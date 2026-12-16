import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { sitePolicies } from "@/data/site-policies";

const navigation = [
  { name: "Giới thiệu", href: "/gioi-thieu" },
  { name: "Đặt phòng", href: "/#booking" },
  { name: "Tra cứu đặt box", href: "/booking-search" },
  { name: "Tuyển dụng", href: "/recruitment" },
  { name: "Đăng ký", href: "/register" },
];

const socialLinks = [
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61575350724412&locale=vi_VN" },
  { name: "TikTok", href: "https://www.tiktok.com/@jozomusicbox?is_from_webapp=1&sender_device=pc" },
];

export default function TwoColumnFooter() {
  return (
    <footer aria-label="Thông tin Jozo" className="w-full border-t border-[#d4253e]/30 bg-[#13090c] text-[#e8d8d8]">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" aria-label="Jozo - về trang chủ" className="w-fit rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <Image src="/images/jozo-logo.webp" alt="Jozo" width={144} height={50} className="h-auto w-24" />
          </Link>
          <a href="https://maps.app.goo.gl/EY3WPsWzYbkaFQkZA" target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 text-sm leading-6 transition-colors hover:text-[#fa8992] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <MapPin size={17} className="mt-1 shrink-0 text-[#fa8992]" aria-hidden="true" />
            <span>30 Phan Trung, Tam Hiệp, Biên Hòa, Đồng Nai <ArrowUpRight size={14} className="inline" aria-hidden="true" /></span>
          </a>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-sm">
          <nav><ul className="flex flex-wrap gap-x-5 gap-y-1">
            {navigation.map((item) => <li key={item.href}><Link href={item.href} className="inline-flex min-h-10 items-center transition-colors hover:text-[#fa8992] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{item.name}</Link></li>)}
          </ul></nav>
          <div className="flex gap-5">{socialLinks.map((item) => <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1 transition-colors hover:text-[#fa8992] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{item.name}<ArrowUpRight size={14} aria-hidden="true" /></a>)}</div>
        </div>
        <nav aria-label="Chính sách Jozo" className="mt-4 border-t border-white/10 pt-4 text-sm">
          <Link href="/chinh-sach" className="inline-flex min-h-10 items-center font-semibold text-[#fa8992] underline-offset-4 hover:underline">Chính sách</Link>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[#c9b4b5]">
            {sitePolicies.map((policy) => (
              <li key={policy.slug}><Link href={`/chinh-sach/${policy.slug}`} className="inline-flex min-h-11 items-center hover:text-[#fa8992] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{policy.title}</Link></li>
            ))}
            <li><Link href="/membership" className="inline-flex min-h-11 items-center hover:text-[#fa8992] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Chính sách thành viên</Link></li>
          </ul>
        </nav>
        <p className="mt-3 text-xs text-[#c9b4b5]">© {new Date().getFullYear()} JOZO.</p>
      </div>
    </footer>
  );
}
