"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, MicOff, Send, X } from "lucide-react";
import { createApiEndpoint } from "@/lib/api-utils";
import { formatBookingAssistantTime as formatTime } from "@/lib/booking-assistant-time";

type Stage = "asking" | "confirm" | "booked" | "limited" | "out_of_scope" | "unavailable" | "error" | "session_expired";
type Reply = {
  sessionId: string;
  stage: Stage;
  message: string;
  remainingToday: number;
  sessionExpired?: boolean;
  booking?: { code: string; startTime: string; endTime: string };
  draft?: { peopleCount?: number; startTime?: string; endTime?: string; roomType?: string; activityType?: string; customerName?: string; customerPhone?: string; estimatedPrice?: number };
};
type Message = { role: "user" | "assistant"; text: string };
type RequestBody = { sessionId?: string; messageId: string; text: string };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const LIMIT_COPY = "Dạ, em đã chạm giới hạn hỗ trợ tự động rồi ạ 🥹 Khách iu vui lòng liên hệ hotline 035 966 0934 hoặc nhắn tin cho Jozo Music Box để được nhân viên tư vấn và hỗ trợ trực tiếp nha! ❤️";
const SESSION_KEY = "jozo:booking-assistant-session";
const GREETING = "Dạ, khách iu cần em hỗ trợ gì ạ? 🥰";
const ERROR_COPY = "Dạ, em chưa thể xác nhận kết quả. Khách iu vui lòng thử lại hoặc liên hệ nhân viên kiểm tra trước khi đặt thêm một lịch tương tự nha!";

export default function BookingAssistant({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: GREETING }]);
  const [text, setText] = useState("");
  const [reply, setReply] = useState<Reply>();
  const [busy, setBusy] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const restoreStarted = useRef(false);
  const [retry, setRetry] = useState<RequestBody>();
  const micSupported = useSyncExternalStore(
    () => () => {},
    () => Boolean((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition),
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [micHint, setMicHint] = useState("");
  const sessionId = useRef<string | undefined>(undefined);
  const inFlight = useRef(false);
  const recognition = useRef<Recognition | undefined>(undefined);
  const bottom = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const restoreSession = useCallback(async (reset = false) => {
    if (inFlight.current) return;
    try { sessionId.current ??= sessionStorage.getItem(SESSION_KEY) || undefined; } catch { /* storage unavailable */ }
    const id = sessionId.current;
    if (!id) { setSessionReady(true); return; }
    inFlight.current = true;
    setBusy(true); setSessionReady(false); setRestoreFailed(false);
    try {
      const response = await fetch(createApiEndpoint("/booking-assistant/session"), {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: id, reset }),
      });
      const result: Reply = await response.json();
      if (!response.ok || typeof result.message !== "string" || !Number.isFinite(result.remainingToday)) throw Error("restore failed");
      const restored = result.sessionExpired ? { ...result, stage: "session_expired" as const } : result;
      setReply(restored);
      setRetry(undefined);
      setText("");
      setMessages([{ role: "assistant", text: !reset && restored.stage === "confirm" ? "Dạ, em đã tải lại yêu cầu đặt box đang chờ xác nhận của mình nha." : restored.message },
        ...(!reset && restored.stage === "confirm" ? [{ role: "assistant" as const, text: restored.message }] : [])]);
      setSessionReady(true);
    } catch {
      setRestoreFailed(true);
      setMessages([{ role: "assistant", text: "Dạ, em chưa tải được phiên đặt box trước đó. Mình thử tải lại hoặc dùng form đặt phòng nhé." }]);
    } finally { inFlight.current = false; setBusy(false); }
  }, []);

  useEffect(() => {
    if (open && !restoreStarted.current) {
      restoreStarted.current = true;
      void restoreSession();
    }
  }, [open, restoreSession]);

  useEffect(() => {
    if (!open) return;
    return () => {
      recognition.current?.abort();
      recognition.current = undefined;
      setListening(false);
    };
  }, [open]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, reply, open]);

  function toggleMic() {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }
    const speech = window as SpeechWindow;
    const Constructor = speech.SpeechRecognition || speech.webkitSpeechRecognition;
    if (!Constructor) return;
    const mic = new Constructor();
    recognition.current = mic;
    mic.lang = "vi-VN";
    mic.interimResults = false;
    mic.continuous = false;
    mic.onresult = (event) => {
      const spoken = Array.from(event.results).slice(event.resultIndex).map((item) => item[0].transcript).join(" ").trim();
      if (spoken) setText((previous) => [previous.trim(), spoken].filter(Boolean).join(" ").slice(0, 500));
      input.current?.focus();
    };
    mic.onend = () => {
      if (recognition.current === mic) recognition.current = undefined;
      setListening(false);
    };
    mic.onerror = () => {
      setMicHint("Micro chưa khả dụng. Khách iu vẫn có thể nhập bằng bàn phím nha.");
      setListening(false);
    };
    try {
      setMicHint("");
      mic.start();
      setListening(true);
    } catch {
      recognition.current = undefined;
      setMicHint("Không mở được micro. Khách iu nhập bằng bàn phím nha.");
    }
  }

  async function send(body: RequestBody) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setRetry(undefined);
    try {
      const response = await fetch(createApiEndpoint("/booking-assistant/messages"), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result: Reply = await response.json();
      const stages: Stage[] = ["asking", "confirm", "booked", "limited", "out_of_scope", "unavailable", "error", "session_expired"];
      if (!result || typeof result.sessionId !== "string" || typeof result.message !== "string" || !stages.includes(result.stage) || !Number.isFinite(result.remainingToday)) throw Error("invalid response");
      if (!response.ok && !["limited", "unavailable", "error", "session_expired"].includes(result.stage)) throw Error("request failed");
      if (result.stage === "booked" && (!result.booking || typeof result.booking.code !== "string" || !result.booking.code)) throw Error("missing confirmation");
      sessionId.current = result.sessionId;
      try { sessionStorage.setItem(SESSION_KEY, result.sessionId); } catch { /* storage unavailable */ }
      setReply(result.stage === "unavailable" && result.sessionExpired === true ? { ...result, stage: "session_expired" } : result);
      const message = result.stage === "limited" ? LIMIT_COPY : result.message;
      setMessages((previous) => [...previous, { role: "assistant", text: message }]);
      if (result.stage === "error") setRetry(body);
    } catch {
      setMessages((previous) => [...previous, { role: "assistant", text: ERROR_COPY }]);
      setRetry(body); // reuse the exact message id; never create a duplicate confirmation
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function submit(value = text) {
    const clean = value.trim();
    if (!clean || !sessionReady || busy || inFlight.current || retry || (reply?.stage === "limited" || reply?.stage === "session_expired")) return;
    try { sessionId.current ??= sessionStorage.getItem(SESSION_KEY) || undefined; } catch { /* storage unavailable */ }
    const body: RequestBody = { sessionId: sessionId.current, messageId: crypto.randomUUID(), text: clean.slice(0, 500) };
    recognition.current?.abort();
    setText("");
    setMessages((previous) => [...previous, { role: "user", text: body.text }]);
    void send(body);
  }

  if (!open) return null;
  const fallback = restoreFailed || retry || reply?.stage === "limited" || reply?.stage === "unavailable" || reply?.stage === "error" || reply?.stage === "session_expired";
  const disabled = !sessionReady || busy || !!retry || reply?.stage === "limited" || reply?.stage === "session_expired";
  const booking = reply?.stage === "booked" ? reply.booking : undefined;

  return (
    <section role="dialog" aria-label="Trợ lý đặt phòng Jozo" className="fixed inset-x-3 bottom-3 z-[10000] flex max-h-[min(80dvh,42rem)] flex-col overflow-hidden rounded-2xl border border-white/20 bg-background shadow-2xl sm:inset-x-auto sm:bottom-20 sm:right-4 sm:w-[24rem]">
      <header className="flex items-center justify-between bg-[#d4253e] px-4 py-3 text-white">
        <div><h2 className="font-bold">Trợ lý Jozo</h2>{reply && <p className="text-xs">Còn {Math.max(0, reply.remainingToday)} lượt hôm nay</p>}</div>
        <div className="flex items-center gap-1">
          {sessionReady && sessionId.current && !retry && reply?.stage !== "limited" && reply?.stage !== "session_expired" && <button type="button" disabled={busy} onClick={() => void restoreSession(true)} className="rounded border border-white/40 px-2 py-1 text-xs">Đặt box mới</button>}
          <button type="button" onClick={onClose} aria-label="Đóng trợ lý" className="grid h-10 w-10 place-items-center"><X /></button>
        </div>
      </header>
      <div role="log" aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 text-sm">
        {messages.map((message, index) => <p key={index} className={`w-fit max-w-[90%] whitespace-pre-wrap [overflow-wrap:anywhere] rounded-xl px-3 py-2 ${message.role === "user" ? "ml-auto bg-[#d4253e] text-white" : "mr-auto bg-muted text-foreground"}`}>{message.text}</p>)}
        {reply?.stage === "confirm" && !retry && <div className="space-y-2 rounded-xl border border-primary/40 p-3">
          <p className="font-bold">Kiểm tra thông tin đặt phòng</p>
          {reply.draft?.peopleCount && <p>{reply.draft.peopleCount} khách</p>}
          {reply.draft?.roomType && <p>Box: {({ medium: "S-Box", small: "S-Box", large: "L-Box", dorm: "Dorm", board_game: "Board Game" } as Record<string, string>)[reply.draft.roomType.toLowerCase()] || reply.draft.roomType}</p>}
          {reply.draft?.activityType && <p>Dịch vụ: {({ "music-box": "Music Box", "nintendo-switch": "Nintendo Switch", "music-box-and-nintendo-switch": "Music Box + Nintendo Switch", "board-game": "Board Game" } as Record<string, string>)[reply.draft.activityType] || reply.draft.activityType}</p>}
          {reply.draft?.startTime && <p>{formatTime(reply.draft.startTime)} – {formatTime(reply.draft.endTime)}</p>}
          {typeof reply.draft?.estimatedPrice === "number" && <p className="font-semibold">Giá dự kiến: {reply.draft.estimatedPrice.toLocaleString("vi-VN")}đ</p>}
          {reply.draft?.customerName && <p>{reply.draft.customerName}</p>}
          {reply.draft?.customerPhone && <p>SĐT: ••••{reply.draft.customerPhone.slice(-4)}</p>}
          <p className="text-xs"><a href="/chinh-sach/dat-box-doi-huy" target="_blank" rel="noreferrer" className="underline">Chính sách đặt box</a> · <a href="/chinh-sach/bao-ve-du-lieu" target="_blank" rel="noreferrer" className="underline">Bảo vệ dữ liệu</a></p>
          <button type="button" disabled={busy} className="w-full rounded-lg bg-[#d4253e] px-3 py-2 font-bold text-white disabled:opacity-50" onClick={() => submit("Xác nhận đặt phòng")}>Xác nhận đặt phòng</button>
        </div>}
        {booking && <div className="rounded-xl border border-green-500/60 p-3"><p className="font-bold">Mã đặt phòng: {booking.code}</p><p>{formatTime(booking.startTime)} – {formatTime(booking.endTime)}</p><a className="underline" href="/booking-search">Tra cứu đặt box</a></div>}
        {busy && (
          <div role="status" aria-label="Jozo đang soạn tin nhắn" className="mr-auto flex w-fit items-center gap-1.5 rounded-xl bg-muted px-4 py-3 text-muted-foreground">
            {[0, 150, 300].map(delay => (
              <span key={delay} aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current motion-safe:animate-bounce" style={{ animationDelay: delay + "ms" }} />
            ))}
          </div>
        )}
        {fallback && <div className="space-y-2">
          {reply?.stage === "session_expired" && <button type="button" disabled={busy} onClick={() => {
            sessionId.current = undefined;
            try { sessionStorage.removeItem(SESSION_KEY); } catch { /* storage unavailable */ }
            setReply(undefined);
            setSessionReady(true);
            setRetry(undefined);
            setMessages([{ role: "assistant", text: GREETING }]);
          }} className="w-full rounded-lg border p-2 font-semibold">Bắt đầu hội thoại mới</button>}
          {restoreFailed && <button type="button" disabled={busy} onClick={() => void restoreSession()} className="w-full rounded-lg border p-2 font-semibold">Tải lại phiên</button>}
          {retry && <button type="button" disabled={busy} onClick={() => void send(retry)} className="w-full rounded-lg border p-2 font-semibold">Thử lại yêu cầu</button>}
          <a href="/#booking" onClick={onClose} className="block rounded-lg bg-[#d4253e] px-3 py-3 text-center font-bold text-white">Đặt phòng ngay</a>
          <div className="grid grid-cols-3 gap-1 text-center">
            <a className="rounded-lg border py-2" href="tel:0359660934">Gọi Jozo</a>
            <a className="rounded-lg border py-2" href="https://m.me/61575350724412" target="_blank" rel="noreferrer">Messenger</a>
            <a className="rounded-lg border py-2" href="https://www.tiktok.com/@jozomusicbox" target="_blank" rel="noreferrer">TikTok</a>
          </div>
        </div>}
        <div ref={bottom} />
      </div>
      <form onSubmit={(event) => { event.preventDefault(); submit(); }} className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2">
          <textarea ref={input} rows={2} maxLength={500} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
              event.preventDefault();
              submit();
            }
          }} enterKeyHint="send" disabled={disabled} placeholder="Nhập tin nhắn…" aria-label="Tin nhắn" className="min-w-0 flex-1 resize-none rounded-xl border bg-background p-2 text-sm text-foreground" />
          {micSupported && <button type="button" onClick={toggleMic} disabled={disabled} aria-label={listening ? "Dừng ghi âm" : "Nói tiếng Việt"} className="grid h-10 w-10 place-items-center rounded-lg border">{listening ? <MicOff /> : <Mic />}</button>}
          <button type="submit" disabled={disabled || !text.trim()} aria-label="Gửi tin nhắn" className="grid h-10 w-10 place-items-center rounded-lg bg-[#d4253e] text-white disabled:opacity-40"><Send size={18} /></button>
        </div>
        {(micHint || !micSupported) && <p className="mt-1 text-xs text-muted-foreground">{micHint || "Khách iu có thể dùng micro bàn phím hoặc nhập chữ."}</p>}
        <p className="mt-1 text-xs text-muted-foreground">Chỉ hỗ trợ Jozo. Với giọng nói, trình duyệt có thể dùng dịch vụ nhận dạng của bên thứ ba.</p>
      </form>
    </section>
  );
}
