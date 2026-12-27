import "@fontsource-variable/manrope";
import "./style.css";
import {
  createIcons,
  Download,
  FilePlus2,
  Users,
  List,
  Plus,
  Trash2,
  Settings2,
  Eye,
} from "lucide";
import { calculate, type Item } from "./money";

const icons = {
  Download,
  FilePlus2,
  Users,
  List,
  Plus,
  Trash2,
  Settings2,
  Eye,
};
const el = (id: string) => document.getElementById(id)!;
const form = el("editor") as HTMLFormElement;
const key = "devisly.v1";
const today = () => new Date().toLocaleDateString("sv-SE");
const blank = (): Item => ({ description: "", quantity: "1", price: "0" });
const sample = {
  seller: "Atlas Studio",
  contact: "hello@atlas.example",
  client: "Maison Zellige",
  address: "Marrakech, Maroc",
  ref: "DEV-0042",
  date: today(),
  tax: "20",
  discount: "0",
  notes: "Devis valable 30 jours. Acompte de 30 % à la commande.",
  items: [
    { description: "Identité visuelle", quantity: "1", price: "2500" },
    { description: "Maquettes web", quantity: "3", price: "850" },
    { description: "Intégration du site", quantity: "1", price: "3200" },
  ],
};
function load() {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? sample;
  } catch {
    return sample;
  }
}
let draft: typeof sample = load();
const currentDraft = () => draft;
const money = (value: number) =>
  (value / 100).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function render(draft: typeof sample = currentDraft()) {
  for (const [name, value] of Object.entries(draft)) {
    if (typeof value === "string" && el(name)) el(name).textContent = value;
  }
  el("date").textContent = draft.date
    ? new Date(draft.date + "T12:00").toLocaleDateString("fr-FR", {
        dateStyle: "long",
      })
    : "";
  el("mark").textContent = draft.seller.trim().slice(0, 1).toUpperCase() || "D";
  const body = document.querySelector("tbody")!;
  body.replaceChildren();
  const result = calculate(draft.items, draft.discount, draft.tax);
  draft.items.forEach((item, index) => {
    const row = body.insertRow();
    for (const value of [
      item.description,
      item.quantity,
      money(Math.round(+item.price * 100)),
      money(result.lines[index]),
    ])
      row.insertCell().textContent = value;
  });
  const summary = el("summary");
  summary.replaceChildren();
  function amount(label: string, value: number, suffix = "") {
    const row = document.createElement("div");
    const price = document.createElement("b");
    price.textContent = money(value) + suffix;
    row.append(label, price);
    summary.append(row);
  }
  amount("Sous-total HT", result.subtotal);
  if (result.rebate)
    amount("Remise (" + draft.discount + " %)", -result.rebate);
  amount("TVA (" + draft.tax + " %)", result.vat);
  amount("Total TTC", result.total, " DH");
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(draft));
    el("status").textContent = "✓ Enregistré sur cet appareil";
  } catch {
    el("status").textContent = "Sauvegarde indisponible";
  }
  render();
}
function drawForm() {
  for (const [name, value] of Object.entries(draft)) {
    if (typeof value === "string")
      (form.elements.namedItem(name) as HTMLInputElement).value = value;
  }
  el("items").replaceChildren();
  draft.items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "line";
    row.innerHTML = `<input aria-label="Description" required placeholder="Prestation">
      <input aria-label="Quantité" required type="number" min="1" max="9999">
      <input aria-label="Prix HT" required type="number" min="0" max="9999999" step=".01">
      <button type="button" aria-label="Supprimer la ligne"><i data-lucide="trash-2"></i></button>`;
    const keys = ["description", "quantity", "price"] as const;
    row.querySelectorAll("input").forEach((field, i) => {
      field.value = item[keys[i]];
      field.oninput = () => {
        item[keys[i]] = field.value;
      };
    });
    const remove = row.querySelector("button")!;
    remove.disabled = draft.items.length === 1;
    remove.onclick = () => {
      draft.items.splice(index, 1);
      drawForm();
      save();
    };
    el("items").append(row);
  });
  createIcons({ icons });
  render();
}
form.oninput = (event) => {
  const field = event.target as HTMLInputElement;
  if (field.name) Object.assign(draft, { [field.name]: field.value });
  save();
};
form.onsubmit = (e) => e.preventDefault();
el("add").onclick = () => {
  draft.items.push(blank());
  drawForm();
  save();
  el("items").lastElementChild!.querySelector("input")!.focus();
};
el("reset").onclick = () => {
  if (
    !confirm(
      "Remplacer le devis actuel ? Seules vos coordonnées seront conservées.",
    )
  )
    return;
  draft = {
    ...sample,
    seller: draft.seller,
    contact: draft.contact,
    client: "",
    address: "",
    date: today(),
    ref: "",
    items: [blank()],
    tax: "0",
    discount: "0",
    notes: "",
  };
  drawForm();
  save();
  (form.elements.namedItem("client") as HTMLInputElement).focus();
};
import { dueDate, state, numberFor } from "./invoices";
type Invoice = {
  quote: typeof sample;
  issued: string;
  due: string;
  paid: boolean;
  id: string;
};
const store = "devisly.invoices.v1";
const issued = el("issued") as HTMLInputElement;
const due = el("due") as HTMLInputElement;
issued.value = today();
function dates() {
  due.min = issued.value;
  due.value = issued.value ? dueDate(issued.value) : "";
}
dates();
issued.onchange = dates;
let selected: Invoice | undefined;
function read(): Invoice[] {
  const records = JSON.parse(localStorage.getItem(store) || "[]");
  if (!Array.isArray(records)) throw Error();
  return records;
}
function total(i: Invoice) {
  const q = i.quote;
  return calculate(q.items, q.discount, q.tax).total;
}
function fr(date: string) {
  return date.split("-").reverse().join("/");
}
function mode(tracking: boolean) {
  el("tracking").hidden = !tracking;
  form.hidden = tracking;
  el("reset").hidden = tracking;
  el("ledger").classList.toggle("active", tracking);
  el("quote").classList.toggle("active", !tracking);
  document.querySelector("h3")!.textContent = tracking ? "FACTURE" : "DEVIS";
}
function openInvoice(id?: string) {
  const rows = read().reverse();
  selected = rows.find((i) => i.id === id) ?? rows[0];
  mode(true);
  const history = el("history");
  history.replaceChildren();
  el("stats").replaceChildren();
  for (const status of ["En attente", "En retard", "Payée"]) {
    const amount = rows
      .filter((i) => state(i, today()) === status)
      .reduce((sum, i) => sum + total(i), 0);
    const card = document.createElement("div");
    const value = document.createElement("b");
    value.textContent = money(amount) + " DH";
    card.append(status, value);
    el("stats").append(card);
  }
  for (const i of rows) {
    const button = document.createElement("button");
    const badge = document.createElement("span");
    badge.textContent = state(i, today());
    badge.className = i.paid ? "green" : i.due < today() ? "red" : "amber";
    button.append(i.id + " · " + i.quote.client, badge);
    button.onclick = () => openInvoice(i.id);
    if (selected === i) button.className = "chosen";
    history.append(button);
  }
  const i = selected;
  el("details").hidden = !i;
  document.querySelector("aside")!.hidden = !i;
  el("print").hidden = !i;
  if (!i) {
    history.textContent = "Créez votre première facture depuis « Mon devis ».";
    return;
  }
  const amount = money(total(i)) + " DH";
  const when = fr(i.due);
  const status = state(i, today());
  el("selected").textContent = i.id + " · " + i.quote.client;
  el("deadline").textContent = "Échéance le " + when + " · " + amount;
  el("paid").textContent = i.paid
    ? "Annuler le règlement"
    : "Marquer comme payée";
  const text = i.paid
    ? "Merci pour votre règlement de " +
      amount +
      " pour la facture " +
      i.id +
      "."
    : status === "En retard"
      ? "Sauf erreur de notre part, la facture " +
        i.id +
        " de " +
        amount +
        ", échue le " +
        when +
        ", reste à régler. Pourriez-vous nous confirmer la date du règlement ?"
      : "Veuillez trouver ci-joint la facture " +
        i.id +
        " de " +
        amount +
        ", à régler avant le " +
        when +
        " inclus.";
  (el("message") as HTMLTextAreaElement).value =
    "Bonjour " +
    i.quote.client +
    ",\n\n" +
    text +
    "\n\nCordialement,\n" +
    i.quote.seller;
  el("copy").textContent = "Copier le message";
  render({
    ...i.quote,
    ref: i.id,
    date: i.issued,
    notes: "Devis " + i.quote.ref + " · Échéance le " + when + " · " + status,
  });
}
function edit() {
  selected = undefined;
  mode(false);
  document.querySelector("aside")!.hidden = false;
  el("print").hidden = false;
  render();
}
function safely(action: () => void) {
  try {
    action();
  } catch {
    alert("Stockage local indisponible. Aucune nouvelle opération confirmée.");
  }
}
el("ledger").onclick = () => safely(() => openInvoice());
el("quote").onclick = edit;
el("convert").onclick = () =>
  safely(() => {
    if (!form.reportValidity()) return;
    if (
      !draft.ref.trim() ||
      !draft.client.trim() ||
      !draft.seller.trim() ||
      draft.items.some((item) => !item.description.trim())
    )
      return alert("Complétez les champs obligatoires.");
    if (issued.value < draft.date || issued.value > today())
      return alert(
        "La date de facture doit être comprise entre la date du devis et aujourd’hui.",
      );
    const rows = read();
    const match = rows.find(
      (i) =>
        i.quote.ref.trim().toLowerCase() === draft.ref.trim().toLowerCase(),
    );
    if (match) {
      alert("Référence déjà facturée. Ouverture de la facture existante.");
      openInvoice(match.id);
      return;
    }
    const invoice = {
      id: numberFor(rows.length),
      quote: structuredClone(draft),
      issued: issued.value,
      due: due.value,
      paid: false,
    };
    localStorage.setItem(store, JSON.stringify([...rows, invoice]));
    openInvoice(invoice.id);
  });
el("paid").onclick = () =>
  safely(() => {
    const rows = read();
    const i = rows.find((row) => row.id === selected?.id);
    if (!i) return;
    i.paid = !i.paid;
    localStorage.setItem(store, JSON.stringify(rows));
    openInvoice(i.id);
  });
el("copy").onclick = async () => {
  const input = el("message") as HTMLTextAreaElement;
  try {
    await navigator.clipboard.writeText(input.value);
    el("copy").textContent = "Message copié ✓";
  } catch {
    input.select();
    el("copy").textContent = "Utilisez Ctrl+C ou Cmd+C";
  }
};
el("print").onclick = () => {
  if (!selected && !form.reportValidity()) return;
  const title = document.title;
  document.title = selected?.id ?? draft.ref;
  window.print();
  document.title = title;
};
let last = today();
setInterval(() => {
  if (last !== today()) {
    last = today();
    if (selected) safely(() => openInvoice(selected?.id));
  }
}, 30000);
drawForm();
edit();
