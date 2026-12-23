// The unfinished booking assistant is visible as a disabled Beta.
// Change this gate only once Jozo approves the feature for release.
export const BOOKING_ASSISTANT_BETA_READY = false;

/** @param {string | undefined} enabled */
export function canUseBookingAssistant(enabled) {
  return BOOKING_ASSISTANT_BETA_READY && enabled === "true";
}
