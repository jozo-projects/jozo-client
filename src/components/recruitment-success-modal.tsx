"use client";

import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { useEffect, useRef } from "react";

interface RecruitmentSuccessModalProps {
  isOpen: boolean;
  applicantName: string;
  onClose: () => void;
}

export function RecruitmentSuccessModal({
  isOpen,
  applicantName,
  onClose,
}: RecruitmentSuccessModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        e.preventDefault();
        closeButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const displayName = applicantName.trim() || "bạn";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl border border-white/80 bg-[#fffafa] p-6 text-center text-[#2b1718] shadow-2xl sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recruitment-success-title"
        aria-describedby="recruitment-success-description"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 ring-4 ring-emerald-50" aria-hidden="true">
          <Check className="h-8 w-8 text-emerald-700" strokeWidth={2.5} />
        </div>
        <h2
          id="recruitment-success-title"
          className="mx-auto max-w-[18rem] text-xl font-bold leading-snug tracking-tight text-[#321b1c] sm:text-2xl"
        >
          Ứng tuyển thành công!
        </h2>
        <p className="mt-3 break-words text-sm leading-6 text-[#62494a] sm:text-base">
          Cảm ơn {displayName} đã quan tâm và ứng tuyển tại Jozo!
        </p>

        <div
          id="recruitment-success-description"
          className="mt-5 rounded-2xl border border-[#f3dedf] bg-[#fff0f0] p-4 text-sm leading-6 text-[#593b3d] sm:text-base"
        >
          Jozo sẽ chủ động liên hệ với bạn trong vòng{" "}
          <strong className="font-semibold text-[#9b2028]">3–5 ngày làm việc</strong>{" "}
          nếu thông tin của bạn phù hợp với Jozo.
        </div>

        <Button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          size="lg"
          className="mt-6 w-full bg-[#c32430] text-white hover:bg-[#a61c27] focus-visible:ring-[#c32430] focus-visible:ring-offset-2"
        >
          Đóng
        </Button>
      </div>
    </div>
  );
}
