import { Linking } from "react-native";
import type { Customer, Sale, SaleItem } from "@/shared/types";

export const formatCfa = (value: number) => `${Math.round(value).toLocaleString("fr-FR")} FCFA`;

const cleanPhone = (phone: string) => phone.replace(/[^+\d]/g, "");

export async function openWhatsApp(phone: string, message: string) {
  const normalized = cleanPhone(phone);
  const url = `https://wa.me/${normalized.replace(/^\+/, "")}?text=${encodeURIComponent(message)}`;
  await Linking.openURL(url);
}

export function buildOrderMessage(storeName: string, items: SaleItem[], total: number) {
  const lines = items.map((item) => `• ${item.quantity} × ${item.productName} — ${formatCfa(item.lineTotal)}`);
  return `Bonjour, voici la commande pour ${storeName} :\n${lines.join("\n")}\n\nTotal : ${formatCfa(total)}\nMerci de confirmer la disponibilité.`;
}

export function buildReminderMessage(storeName: string, customer: Customer, sale?: Sale) {
  const due = formatCfa(customer.totalDue);
  return `Bonjour ${customer.name}, petit rappel de ${storeName} : il reste ${due} à régler${sale ? ` pour votre achat du ${new Date(sale.createdAt).toLocaleDateString("fr-FR")}` : ""}. Merci beaucoup.`;
}
