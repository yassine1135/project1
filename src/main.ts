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
const money = (value: number) =>
  (value / 100).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function render() {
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
el("print").onclick = () => {
  if (!form.reportValidity()) return;
  const title = document.title;
  document.title = draft.ref + " - " + draft.client;
  window.print();
  document.title = title;
};
drawForm();
