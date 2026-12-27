import { test } from "node:test";
import assert from "node:assert/strict";
import { state, dueDate, numberFor } from "../src/invoices.ts";
test("30 days across leap day", () =>
  assert.equal(dueDate("2024-01-31"), "2024-03-01"));
test("payment overrides late status", () => {
  const i = { paid: false, due: "2026-12-31" };
  assert.equal(state(i, i.due), "En attente");
  assert.equal(state(i, "2027-01-01"), "En retard");
  assert.equal(state({ ...i, paid: true }, "2027-01-01"), "Payée");
});
test("sequence padding", () => assert.equal(numberFor(9), "FAC-0010"));
