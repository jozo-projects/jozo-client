import test from "node:test";
import assert from "node:assert/strict";
import { recruitmentSchema, buildRecruitmentNote, getAvailableRecruitmentShifts, retainAvailableRecruitmentShifts, RECRUITMENT_OPENINGS, recruitmentAge, MIN_AGE, MAX_AGE } from "../src/schemas/recruitment.schema.ts";

const form = {
  fullName: "Ứng viên thử", birthDate: `01/01/${new Date().getFullYear() - 21}`, gender: "female",
  phone: "0912345678", socialMedia: "test", currentStatus: "student",
  position: ["server", "parking"], workShifts: ["shift_9_14", "shift_14_19", "shift_19_1"],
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

test("ca list is empty until a position is selected", () => {
  assert.deepEqual(getAvailableRecruitmentShifts([]), []);
});
test("reception only accepts evening shift", () => {
  assert.deepEqual(getAvailableRecruitmentShifts(["cashier"]), ["shift_19_1"]);
  assert.equal(recruitmentSchema.safeParse({...form, position: ["cashier"], workShifts: ["shift_19_1"]}).success, true);
  for (const shift of ["shift_9_14", "shift_14_19"]) {
    assert.equal(recruitmentSchema.safeParse({...form, position: ["cashier"], workShifts: [shift]}).success, false);
    assert.equal(recruitmentSchema.safeParse({...form, position: ["cashier"], workShifts: [shift, "shift_19_1"]}).success, false);
  }
});
test("service and parking may apply for any of the three shifts", () => {
  for (const position of [["server"], ["parking"], ["server", "parking"]]) {
    assert.deepEqual(getAvailableRecruitmentShifts(position), form.workShifts);
    for (const shift of form.workShifts) {
      assert.equal(recruitmentSchema.safeParse({...form, position, workShifts: [shift]}).success, true);
    }
  }
});
test("changing positions removes incompatible selections and preserves valid ones", () => {
  assert.deepEqual(retainAvailableRecruitmentShifts(["cashier"], form.workShifts), ["shift_19_1"]);
  assert.deepEqual(retainAvailableRecruitmentShifts(["cashier"], ["shift_9_14"]), []);
  assert.deepEqual(retainAvailableRecruitmentShifts([], form.workShifts), []);
  assert.deepEqual(retainAvailableRecruitmentShifts(["server", "parking"], ["shift_19_1"]), ["shift_19_1"]);
});
test("multi-position selection requires a compatible shift for every role", () => {
  const position = ["cashier", "server", "parking"];
  assert.deepEqual(getAvailableRecruitmentShifts(position), form.workShifts);
  assert.equal(recruitmentSchema.safeParse({...form, position, workShifts: ["shift_9_14"]}).success, false);
  assert.equal(recruitmentSchema.safeParse({...form, position, workShifts: ["shift_9_14", "shift_19_1"]}).success, true);
  assert.equal(recruitmentSchema.safeParse({...form, position, workShifts: ["shift_19_1"]}).success, true);
});
test("gender preference does not block application; reject unknown or missing positions", () => {
  assert.equal(recruitmentSchema.safeParse({...form, gender: "female"}).success, true);
  assert.equal(recruitmentSchema.safeParse({...form, gender: "male", position: ["cashier"], workShifts: ["shift_19_1"]}).success, true);
  for (const position of [[], ["unknown"]]) {
    assert.equal(recruitmentSchema.safeParse({...form, position}).success, false);
  }
});
test("JD and form share combined service and parking quota", () => {
  const service = RECRUITMENT_OPENINGS.find((opening) => opening.id === "service");
  assert.deepEqual(service.positions, ["server", "parking"]);
  assert.match(service.helper, /2 bạn ca ngày/);
  assert.match(service.helper, /2 bạn ca tối/);
});

test("age restriction uses completed birthdays in Vietnam", () => {
  const now = new Date("2026-12-25T17:30:00Z"); // Dec 26 in Vietnam
  assert.equal(recruitmentAge("26/12/2008", now), 18);
  assert.equal(recruitmentAge("27/12/2008", now), 17);
  assert.equal(recruitmentAge("27/12/2003", now), 22);
  assert.equal(recruitmentAge("26/12/2003", now), 23);
  assert.equal(recruitmentAge("31/02/2005", now), null);
});
test("schema accepts 18–22 only", () => {
  const year = Number(new Intl.DateTimeFormat("en", {timeZone:"Asia/Ho_Chi_Minh", year:"numeric"}).format(new Date()));
  assert.equal(MIN_AGE, 18);
  assert.equal(MAX_AGE, 22);
  for (const age of [17, 18, 22, 23]) {
    assert.equal(recruitmentSchema.safeParse({...form, birthDate: `01/01/${year-age}`}).success, age >= 18 && age <= 22);
  }
  assert.equal(recruitmentSchema.safeParse({...form, birthDate: `31/02/${year-20}`}).success, false);
});
