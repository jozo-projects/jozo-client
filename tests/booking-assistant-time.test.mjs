import test from "node:test";
import assert from "node:assert/strict";
import { formatBookingAssistantTime } from "../src/lib/booking-assistant-time.ts";

test("Vietnam wall time is identical to matching UTC and offset timestamps", () => {
  const local = "2026-12-22 19:30:00";
  for (const tz of ["UTC", "America/Los_Angeles", "Asia/Ho_Chi_Minh"]) {
    process.env.TZ = tz;
    const displayed = formatBookingAssistantTime(local);
    assert.match(displayed, /19:30/);
    assert.equal(displayed, formatBookingAssistantTime("2026-12-22T12:30:00Z"));
    assert.equal(displayed, formatBookingAssistantTime("2026-12-22T19:30:00+07:00"));
  }
  assert.equal(formatBookingAssistantTime(undefined), "");
  assert.equal(formatBookingAssistantTime("invalid"), "");
});
