import test from "node:test";
import assert from "node:assert/strict";
import { recruitmentSchema, buildRecruitmentNote } from "../src/schemas/recruitment.schema.ts";

const form = {
  fullName: "Ứng viên thử", birthDate: "01/01/2005", gender: "female",
  phone: "0912345678", socialMedia: "test", currentStatus: "student",
  position: ["cashier"], workShifts: ["shift_9_14", "shift_14_19", "shift_19_1"],
  tetAvailability: "yes", workDuration: "long_term", note: "Ghi chú thử",
};
test("all three shifts and new fields are accepted and preserved", () => {
  const data = recruitmentSchema.parse(form);
  assert.deepEqual(data.workShifts, form.workShifts);
  assert.equal(data.tetAvailability, "yes");
  assert.equal(data.workDuration, "long_term");
  assert.equal(buildRecruitmentNote(data), "Dịp Tết: Có thể làm Tết\nThời gian làm việc: Làm lâu dài (trên 5 tháng)\nGhi chú thử");
});
test("seasonal application with no Tet availability is recorded accurately", () => {
  const data = recruitmentSchema.parse({ ...form, tetAvailability: "no", workDuration: "until_tet", note: "" });
  assert.equal(buildRecruitmentNote(data), "Dịp Tết: Không thể làm Tết\nThời gian làm việc: Làm từ bây giờ đến hết Tết");
});
for (const [field, value] of [
  ["workShifts", []], ["workShifts", ["invalid"]],
  ["tetAvailability", ""], ["tetAvailability", undefined], ["tetAvailability", "maybe"],
  ["workDuration", ""], ["workDuration", undefined], ["workDuration", "invalid"],
]) {
  test(`rejects invalid ${field}: ${String(value)}`, () => {
    assert.equal(recruitmentSchema.safeParse({ ...form, [field]: value }).success, false);
  });
}
