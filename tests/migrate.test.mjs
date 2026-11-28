// Checks the v1 -> v2 migration in index.html (the code between /* migrate:start */ and /* migrate:end */).
//   node tests/migrate.test.mjs                      runs on tests/fixtures/v1-sample.json
//   node tests/migrate.test.mjs path/to/backup.json  runs the same checks on a real backup
// Nothing is written anywhere; the backup file is only read.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const here = new URL(".", import.meta.url);
const html = readFileSync(new URL("../index.html", here), "utf8");
const block = html.slice(html.indexOf("/* migrate:start */"), html.indexOf("/* migrate:end */"));
assert.ok(block.length > 100, "migrate block not found in index.html");
const { migrateV1toV2 } = new Function(block + "; return { migrateV1toV2 };")();

const file = process.argv[2] ? process.argv[2] : new URL("fixtures/v1-sample.json", here);
const v1 = JSON.parse(readFileSync(file, "utf8"));
const TODAY = "2026-11-28";
const input = JSON.stringify(v1);
const v2 = migrateV1toV2(v1, TODAY);

assert.equal(JSON.stringify(v1), input, "migration must not change its input");
assert.equal(v2.schemaVersion, 2);
assert.deepEqual(v2.legacy, v1, "legacy keeps the full old JSON");

// Totals: every personal expense and income entry comes over, by month and by category
const cents = (n) => Math.round((Number(n) || 0) * 100);
const add = (m, k, v) => { m[k] = (m[k] || 0) + cents(v); };
const oldExp = {}, oldExpCat = {}, oldInc = {}, newExp = {}, newExpCat = {}, newInc = {};
(v1.expenses || []).filter((e) => e && e.tracker === "personal").forEach((e) => {
  add(oldExp, String(e.date).slice(0, 7), e.amount);
  add(oldExpCat, (e.category || "Other").toLowerCase(), e.amount);
});
((v1.income && v1.income.personal && v1.income.personal.items) || []).filter(Boolean).forEach((i) => add(oldInc, String(i.date).slice(0, 7), i.amount));
const catName = Object.fromEntries(v2.categories.map((c) => [c.id, c.name.toLowerCase()]));
v2.tx.forEach((t) => {
  if (t.kind === "expense") { add(newExp, t.date.slice(0, 7), t.amount); add(newExpCat, catName[t.cat], t.amount); }
  else add(newInc, t.date.slice(0, 7), t.amount);
});
assert.deepEqual(newExp, oldExp, "expense totals by month");
assert.deepEqual(newExpCat, oldExpCat, "expense totals by category");
assert.deepEqual(newInc, oldInc, "income totals by month");

// Every expense points at a real category and account; ids are unique
const accIds = new Set(v2.accounts.map((a) => a.id));
v2.tx.filter((t) => t.kind === "expense").forEach((t) => {
  assert.ok(catName[t.cat] !== undefined, "category exists for " + t.id);
  assert.ok(accIds.has(t.account), "account exists for " + t.id);
});
assert.equal(new Set(v2.tx.map((t) => t.id)).size, v2.tx.length, "unique entry ids");
assert.equal(new Set(v2.categories.map((c) => c.id)).size, v2.categories.length, "unique category ids");

// Recurring: personal subscriptions + personal recurring income (+ a salary item if one had to be made)
const p = (o) => (o && o.personal && o.personal.items) || [];
const hadSalaryItem = p(v1.recurringIncome).some((r) => r && r.fromSalary);
const salaryAdded = !hadSalaryItem && Number(v1.salarySetup && v1.salarySetup.annualSalary) > 0 ? 1 : 0;
assert.equal(v2.recurring.length, p(v1.subscriptions).length + p(v1.recurringIncome).length + salaryAdded, "recurring count");
if (Number(v1.salarySetup && v1.salarySetup.annualSalary) > 0) {
  const s = v2.recurring.find((r) => r.salary);
  assert.ok(s, "salary breakdown kept on a recurring income item");
  assert.equal(s.salary.annual, Number(v1.salarySetup.annualSalary));
  assert.equal(s.salary.deductions.length, (v1.salarySetup.deductions || []).length);
}
assert.equal(v2.goals.length, ((v1.savingsGoals && v1.savingsGoals.items) || []).length, "goals");

// Safe to run twice
assert.equal(migrateV1toV2(v2, TODAY), v2, "v2 comes back unchanged");
assert.deepEqual(migrateV1toV2(JSON.parse(input), TODAY), v2, "same output on a second run");
const halfDone = { legacy: JSON.parse(input), expenses: [] };
assert.deepEqual(migrateV1toV2(halfDone, TODAY), v2, "a row with legacy but no schemaVersion converts from legacy");

const dollars = (o) => Object.values(o).reduce((s, v) => s + v, 0) / 100;
const wedding = (v1.expenses || []).filter((e) => e && e.tracker === "wedding").length;
console.log(`ok: ${v2.tx.length} entries (${dollars(newExp).toFixed(2)} spent, ${dollars(newInc).toFixed(2)} income), ` +
  `${v2.categories.length} categories (${v2.categories.filter((c) => c.kind === "savings").map((c) => c.name).join(", ") || "none"} marked savings), ` +
  `${v2.accounts.length} accounts, ${v2.recurring.length} recurring, ${v2.goals.length} goals. Left in legacy only: ${wedding} wedding expenses.`);
