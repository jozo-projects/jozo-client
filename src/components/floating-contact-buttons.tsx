"use client";

import {
  Facebook,
  Music2,
  Calendar,
  Phone,
  MessageCircleMore,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";
import BookingAssistant from "./booking-assistant";
import { canUseBookingAssistant } from "@/lib/booking-assistant-config.mjs";
import {
  useCallback,
  useState,
  useSyncExternalStore,
  type ElementType,
} from "react";

type ContactAction = {
  label: string;
  href?: string;
  icon: ElementType;
  onClick?: () => void;
};

const FACEBOOK_URL =
  "https://www.facebook.com/profile.php?id=61575350724412&locale=vi_VN";
const TIKTOK_URL =
  "https://www.tiktok.com/@jozomusicbox?is_from_webapp=1&sender_device=pc";
const PHONE_LABEL = "Gọi";
const PHONE_HREF = "tel:0359660934";

const buttonBaseClass =
  "glass-control flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-foreground transition hover:-translate-y-0.5 hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const FloatingContactButtons = () => {
  const [open, setOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const assistantEnabled = canUseBookingAssistant(process.env.NEXT_PUBLIC_BOOKING_ASSISTANT_ENABLED);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const handleBookingClick = useCallback(() => {
    const el = document.getElementById("booking");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.location.hash = "booking";
    }
  }, []);

  const toggleOpen = () => setOpen((v) => !v);

  const contacts: ContactAction[] = [
    { label: "Đặt box", icon: Calendar, onClick: handleBookingClick },
    { label: PHONE_LABEL, href: PHONE_HREF, icon: Phone },
    { label: "Facebook", href: FACEBOOK_URL, icon: Facebook },
    { label: "TikTok", href: TIKTOK_URL, icon: Music2 },
  ];

  const floatingContent = (
    <div className="fixed right-3 bottom-4 sm:right-4 sm:bottom-6 z-50 flex flex-col items-end gap-2 sm:gap-3">
      <div
        className={`flex flex-col items-end gap-3 transition-all ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        {open && (
          <button
            type="button"
            disabled={!assistantEnabled}
            aria-label={assistantEnabled ? "Trợ lý Jozo Beta" : "Trợ lý Jozo Beta – đang hoàn thiện"}
            title={assistantEnabled ? "Trợ lý Jozo Beta" : "Tính năng đang hoàn thiện"}
            className={buttonBaseClass + " disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-transparent"}
            onClick={assistantEnabled ? () => { setAssistantOpen(true); setOpen(false); } : undefined}
          >
            <MessageCircleMore className="h-5 w-5 text-primary" />
            <span>Trợ lý Jozo</span>
            <span className="rounded-full border border-current px-1.5 py-0.5 text-[10px] font-bold uppercase">Beta</span>
          </button>
        )}
        {contacts.map(({ label, href, icon: Icon, onClick }) =>
          href ? (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noreferrer" : undefined}
              className={buttonBaseClass}
            >
              <Icon className="h-5 w-5 text-primary" />
              <span className="text-foreground">{label}</span>
            </a>
          ) : (
            <button
              key={label}
              type="button"
              onClick={onClick}
              className={buttonBaseClass}
            >
              <Icon className="h-5 w-5 text-primary" />
              <span className="text-foreground">{label}</span>
            </button>
          )
        )}
      </div>

      <button
        type="button"
        onClick={toggleOpen}
        className="glass-control flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        aria-label={open ? "Đóng liên hệ" : "Mở liên hệ"}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircleMore className="h-6 w-6" />}
      </button>
    </div>
  );

  if (!mounted) return null;
  return createPortal(<>{floatingContent}{assistantEnabled && <BookingAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)} />}</>, document.body);
};

export default FloatingContactButtons;

