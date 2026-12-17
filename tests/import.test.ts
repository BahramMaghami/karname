import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ExcelJS from "exceljs";
import { readStudents } from "../lib/import-students";
import { normalizeDigits, validNationalId } from "../lib/numbers";
test("national ID accepts Persian digits, preserves zeros, rejects malformed input", () => {
 assert.equal(normalizeDigits(" ۰۱۲۳۴۵۶۷۸۹ "), "0123456789");
 assert.equal(normalizeDigits("٠١٢٣٤٥٦٧٨٩"), "0123456789");
 assert.ok(validNationalId("0000000000"));
 assert.ok(!validNationalId("123456789"));
 assert.ok(!validNationalId("12345x7890"));
});
async function fixture(rows: unknown[][], check: (file: string) => Promise<void>) {
 const dir = await mkdtemp(join(tmpdir(), "fatemie-test-"));
 try {
  const book = new ExcelJS.Workbook();
  book.addWorksheet("Sheet1").addRows([["ریاضی", "فارسی", "نام و نام خانوادگی", "کد ملی", "ردیف"], ...rows]);
  const file = join(dir, "test.xlsx");
  await book.xlsx.writeFile(file);
  await check(file);
 } finally { await rm(dir, { recursive: true, force: true }); }
}
test("imports sample shape, zero grades, decimals and numeric ID with leading zero", async () => {
 await fixture([[0, 19.25, "دانش‌آموز نمونه", 123456789, 1]], async file => {
  const [student] = await readStudents(file);
  assert.equal(student.nationalId, "0123456789");
  assert.deepEqual(student.grades.map(g => g.score), ["19.25", "0"]);
 });
});
test("rejects duplicate students before database writes", async () => {
 await fixture([[12, 14, "نمونه", "0123456789", 1], [10, 13, "نمونه", "0123456789", 2]], async file => {
  await assert.rejects(() => readStudents(file), /duplicate student/);
 });
});
test("rejects invalid and out-of-range grades", async () => {
 for (const bad of [21, -1, "abc", 1.234]) await fixture([[bad, 20, "نمونه", "0123456789", 1]], async file => {
  await assert.rejects(() => readStudents(file), /grade must be/);
 });
});

test("blank and dash grades import as underscore, zero stays numeric", async () => {
 for (const blank of [null, "", "  ", "-", "—", "–", "_", " - "]) await fixture([[blank, 0, "نمونه", "0123456789", 1]], async file => {
 const [student] = await readStudents(file);
 assert.deepEqual(student.grades.map(g => g.score), ["0", "_"]);
 });
});
