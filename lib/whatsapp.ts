// ⚠️ Reemplazá este número por el WhatsApp real del dueño
export const WHATSAPP_NUMBER = "584246187569";

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
