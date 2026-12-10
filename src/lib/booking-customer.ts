import { bookingSchema } from "@/schemas/booking.schema";
import type { IMemberProfile } from "@/types/membership";

export type BookingCustomer = { customerName: string; customerPhone: string };

/** Only complete, schema-valid profile fields replace manual booking inputs. */
export function getBookingCustomer(member: IMemberProfile | null): BookingCustomer | null {
  if (!member) return null;
  const name = String(member.full_name || member.fullName || member.name || "").trim();
  const phone = String(member.phone || member.phone_number || "").replace(/[\s()-]/g, "").replace(/^\+84/, "0");
  return {
    customerName: bookingSchema.shape.customerName.safeParse(name).success ? name : "",
    customerPhone: bookingSchema.shape.customerPhone.safeParse(phone).success ? phone : "",
  };
}
