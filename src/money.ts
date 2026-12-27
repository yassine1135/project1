export type Item = { description: string; quantity: string; price: string };

// All amounts are integer centimes. Rates are in basis points.
function percent(amount: number, rate: string) {
  const points = Math.round(Math.max(0, Math.min(100, Number(rate))) * 100);
  return Number((BigInt(amount) * BigInt(points) + 5000n) / 10000n);
}

export function calculate(items: Item[], discount: string, tax: string) {
  const lines = items.map(
    (i) =>
      Math.round(Math.max(0, Math.min(+i.price, 9999999)) * 100) *
      Math.round(Math.max(0, Math.min(+i.quantity, 9999))),
  );
  const subtotal = lines.reduce((sum, line) => sum + line, 0);
  const rebate = percent(subtotal, discount);
  const vat = percent(subtotal - rebate, tax);
  return { lines, subtotal, rebate, vat, total: subtotal - rebate + vat };
}
