export function dueDate(issued: string) {
  const date = new Date(issued + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + 30);
  return date.toISOString().slice(0, 10);
}
export function state(invoice: { paid: boolean; due: string }, today: string) {
  return invoice.paid
    ? "Payée"
    : invoice.due < today
      ? "En retard"
      : "En attente";
}
export function numberFor(count: number) {
  return "FAC-" + String(count + 1).padStart(4, "0");
}
