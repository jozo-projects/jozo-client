import test from "node:test";
import assert from "node:assert/strict";
import { canUseBookingAssistant, BOOKING_ASSISTANT_BETA_READY } from "../src/lib/booking-assistant-config.mjs";

test("unfinished booking assistant cannot be enabled by the old env flag", () => {
  assert.equal(BOOKING_ASSISTANT_BETA_READY, false);
  for (const flag of [undefined, "false", "true", "1"]) {
    assert.equal(canUseBookingAssistant(flag), false);
  }
});
