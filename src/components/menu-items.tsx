"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type MenuItem = {
  href: string;
  label: string;
  hideWhenAuthed?: boolean;
  showWhenAuthed?: boolean;
};

const menuItems: MenuItem[] = [
  { href: "/", label: "Trang chủ" },
  { href: "/gioi-thieu", label: "Giới thiệu" },
  { href: "/register", label: "Đăng ký thành viên", hideWhenAuthed: true },
  { href: "/login", label: "Đăng nhập", hideWhenAuthed: true },
  { href: "/profile", label: "Hộ sơ & điểm", showWhenAuthed: true },
  { href: "/booking-search", label: "Tra cứu đặt box" },
  { href: "/recruitment", label: "Tuyển dụng" },
];

type MenuItemsProps = {
  onClick?: () => void;
  mobile?: boolean;
  authed?: boolean;
};

export default function MenuItems({
  onClick,
  mobile = false,
  authed = false,
}: MenuItemsProps) {
  const pathname = usePathname();
  const visibleItems = menuItems.filter((item) => {
    if (item.hideWhenAuthed && authed) return false;
    if (item.showWhenAuthed && !authed) return false;
    return true;
  });

  return (
    <ul
      className={`${
        mobile
          ? "mt-0 flex flex-col gap-1 bg-transparent"
          : "flex items-center gap-1"
      }`}
    >
      {visibleItems.map((item) => {
        const isActive = pathname === item.href;

        return (
          <li
            key={item.href}
            className={`${
              mobile
                ? "py-0"
                : ""
            }`}
          >
            <Link
              href={item.href}
              className={`whitespace-nowrap transition-all ${
                mobile
                  ? `flex items-center rounded-xl px-4 py-3 text-sm font-medium ${
                      isActive
                        ? "bg-primary/10 text-brand-hover shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.35)]"
                        : "text-primary/90 hover:bg-primary/5 hover:text-brand-hover"
                    }`
                  : `inline-flex min-h-11 items-center rounded-full px-3 text-[13px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isActive ? "bg-white/10 text-white" : "text-[#e8d8d8] hover:bg-white/5 hover:text-white"
                    }`
              }`}
              onClick={onClick}
              aria-current={isActive ? "page" : undefined}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
