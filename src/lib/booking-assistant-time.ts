// Backend draft times are wall-clock times in Vietnam; booked times may already
// contain a UTC/offset suffix. Normalize only bare local date-time strings.
export function formatBookingAssistantTime(value: string | undefined): string {
  if (!value) return "";
  const normalized = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}$/.test(value)
    ? value.replace(" ", "T") + "+07:00"
    : value;
  const date = new Date(normalized);
  return Number.isNaN(date.valueOf()) ? "" : new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}
