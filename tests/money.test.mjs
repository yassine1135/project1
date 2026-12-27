import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate } from "../src/money.ts";
const items = [
  { quantity: "3", price: "0.10" },
  { quantity: "1", price: "1.05" },
];
test("sums in centimes", () =>
  assert.equal(calculate(items, "0", "0").total, 135));
test("rounds half a cent up before VAT", () =>
  assert.deepEqual(calculate(items, "10", "20"), {
    lines: [30, 105],
    subtotal: 135,
    rebate: 14,
    vat: 24,
    total: 145,
  }));
test("full discount leaves no VAT", () =>
  assert.equal(calculate(items, "100", "20").total, 0));
