// Arma el link directo a WhatsApp a partir de un teléfono argentino (acepta +54 9 362 400-0000, 3624000000, etc.)
export function buildWhatsappUrl(phone: string, message = ''): string {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (!digits.startsWith('54')) digits = `549${digits.replace(/^0+/, '')}`;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}

