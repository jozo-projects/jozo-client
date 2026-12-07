"use client";

import Image from "next/image";
import Link from "next/link";
import DesktopMenu from "./desktop-nav";
import MobileMenu from "./mobile-nav";
import UserMenu from "./user-menu";
import type { IMemberProfile } from "@/types/membership";

export default function Nav({ currentUser }: { currentUser?: IMemberProfile | null }) {
  const authed = Boolean(currentUser);

  return (
    <div className="fixed inset-x-0 top-0 z-40">
      <nav className="border-b border-white/10 bg-[#160a0d]/95 text-white shadow-[0_8px_28px_rgba(0,0,0,0.18)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-20 sm:px-6 lg:px-10">
          <Link href="/" className="shrink-0 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <Image src="/images/jozo-logo.webp" alt="JOZO Music Box - trang chủ" width={120} height={50} className="h-auto w-20 sm:w-24" priority />
          </Link>
          <div className="flex flex-1 justify-center">
            <DesktopMenu authed={authed} />
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <UserMenu currentUser={currentUser} />
            <Link href="/#booking" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#d4253e] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#ed354c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5">
              Đặt box
            </Link>
            <MobileMenu authed={authed} currentUser={currentUser} />
          </div>
        </div>
      </nav>
    </div>
  );
}
