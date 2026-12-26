import { z } from "zod";

export const MIN_AGE = 18;
export const MAX_AGE = 22;

// Calculate completed years in Jozo's local timezone, not only birth year.
export function recruitmentAge(dateStr: string, now = new Date()): number | null {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return null;
  const [day, month, year] = dateStr.split("/").map(Number);
  const birth = new Date(Date.UTC(year, month - 1, day));
  if (
    birth.getUTCFullYear() !== year ||
    birth.getUTCMonth() !== month - 1 ||
    birth.getUTCDate() !== day
  ) return null;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(now);
  const part = (type: "year" | "month" | "day") =>
    Number(parts.find((p) => p.type === type)?.value);
  const beforeBirthday = part("month") < month ||
    (part("month") === month && part("day") < day);
  return part("year") - year - (beforeBirthday ? 1 : 0);
}

const POSITION_KEYS = ["cashier", "server", "parking"] as const;
const SHIFT_KEYS = ["shift_9_14", "shift_14_19", "shift_19_1"] as const;
type RecruitmentPosition = (typeof POSITION_KEYS)[number];
type RecruitmentShift = (typeof SHIFT_KEYS)[number];

// Shared by the JD, client form and server-side validation. Service and parking
// share one hiring quota, while retaining both existing database position IDs.
export const RECRUITMENT_OPENINGS: ReadonlyArray<{
  id: string;
  label: string;
  positions: readonly RecruitmentPosition[];
  shifts: readonly RecruitmentShift[];
  helper: string;
}> = [
  {
    id: "cashier",
    label: "Lễ tân",
    positions: ["cashier"],
    shifts: ["shift_19_1"],
    helper: "Đang tuyển ca tối (19:00 – 01:00), ưu tiên nữ.",
  },
  {
    id: "service",
    label: "Phục vụ & giữ xe",
    positions: ["server", "parking"],
    shifts: SHIFT_KEYS,
    helper:
      "Đang tuyển 2 bạn ca ngày (09:00 – 14:00 hoặc 14:00 – 19:00) và 2 bạn ca tối (19:00 – 01:00), ưu tiên nam.",
  },
];

export function getAvailableRecruitmentShifts(
  positions: readonly string[],
): RecruitmentShift[] {
  return SHIFT_KEYS.filter((shift) =>
    RECRUITMENT_OPENINGS.some(
      (opening) =>
        opening.positions.some((position) => positions.includes(position)) &&
        opening.shifts.includes(shift),
    ),
  );
}

export function retainAvailableRecruitmentShifts(
  positions: readonly string[],
  shifts: readonly string[],
): RecruitmentShift[] {
  return getAvailableRecruitmentShifts(positions).filter((shift) =>
    shifts.includes(shift),
  );
}

export const recruitmentSchema = z
  .object({
    fullName: z
      .string()
      .min(2, "Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự)."),
    birthDate: z
      .string()
      .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Ngày sinh theo định dạng dd/mm/yyyy.")
      .refine((dateStr) => recruitmentAge(dateStr) !== null, "Ngày sinh không hợp lệ.")
      .refine((dateStr) => {
        const age = recruitmentAge(dateStr);
        return age === null || age >= MIN_AGE;
      }, `Ứng viên cần đủ ${MIN_AGE} tuổi trở lên.`)
      .refine((dateStr) => {
        const age = recruitmentAge(dateStr);
        return age === null || age <= MAX_AGE;
      }, `Vị trí này chỉ xét ứng viên trong độ tuổi ${MIN_AGE}–${MAX_AGE}.`),
    gender: z.string().min(1, "Vui lòng chọn giới tính."),
    phone: z
      .string()
      .regex(
        /^(0)[0-9]{9}$/,
        "Số điện thoại 10 chữ số, bắt đầu bằng 0 (ví dụ: 0912345678).",
      ),
    email: z
      .union([
        z.string().email("Email không hợp lệ."),
        z.string().length(0),
        z.null(),
      ])
      .optional(),
    socialMedia: z
      .string()
      .min(
        1,
        "Vui lòng cung cấp liên kết hoặc thông tin liên hệ qua mạng xã hội (Facebook, Zalo...).",
      ),
    currentStatus: z.string().min(1, "Vui lòng cho biết tình trạng hiện tại."),
    otherStatus: z.string().optional(),
    position: z.array(z.enum(POSITION_KEYS)).min(1, "Vui lòng chọn ít nhất một vị trí."),
    workShifts: z
      .array(z.enum(SHIFT_KEYS))
      .min(1, "Vui lòng chọn ít nhất một ca làm việc."),
    tetAvailability: z.enum(["", "yes", "no"]).refine((value) => value !== "", {
      message: "Vui lòng chọn khả năng làm việc dịp Tết.",
    }),
    workDuration: z.enum(["", "until_tet", "long_term"]).refine((value) => value !== "", {
      message: "Vui lòng chọn thời gian có thể làm việc.",
    }),
    note: z.preprocess(
      (v) => (v === null || v === undefined ? "" : v),
      z.string().max(2000, "Ghi chú tối đa 2000 ký tự."),
    ),
  })
  .superRefine((data, ctx) => {
    if (!data.position.length || !data.workShifts.length) return;
    const available = getAvailableRecruitmentShifts(data.position);
    if (data.workShifts.some((shift) => !available.includes(shift))) {
      ctx.addIssue({
        code: "custom",
        path: ["workShifts"],
        message: "Vui lòng chỉ chọn các ca đang tuyển cho vị trí mong muốn.",
      });
      return;
    }
    for (const opening of RECRUITMENT_OPENINGS) {
      if (
        opening.positions.some((position) => data.position.includes(position)) &&
        !opening.shifts.some((shift) => data.workShifts.includes(shift))
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["workShifts"],
          message: `${opening.label}: vui lòng chọn ít nhất một ca đang tuyển.`,
        });
      }
    }
  })
  .refine(
    (data) => {
      if (
        data.currentStatus === "other" &&
        (!data.otherStatus || data.otherStatus.trim() === "")
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Vui lòng mô tả ngắn gọn tình trạng của bạn.",
      path: ["otherStatus"],
    },
  );

export type RecruitmentFormValues = z.input<typeof recruitmentSchema>;
export type RecruitmentFormData = z.output<typeof recruitmentSchema>;

// Keep the current Admin application detail useful without requiring a separate deployment.
export function buildRecruitmentNote(data: RecruitmentFormData): string {
  const tet = data.tetAvailability === "yes" ? "Có thể làm Tết" : "Không thể làm Tết";
  const duration = data.workDuration === "long_term"
    ? "Làm lâu dài (trên 5 tháng)"
    : "Làm từ bây giờ đến hết Tết";
  return [
    `Dịp Tết: ${tet}`,
    `Thời gian làm việc: ${duration}`,
    data.note.trim(),
  ].filter(Boolean).join("\n");
}
