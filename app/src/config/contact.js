// Snekart's contact details, in one place. Change the WhatsApp number here and every
// WhatsApp link on the site (floating button, footer, Corporate page) follows.
export const WHATSAPP_NUMBER  = '919235050796'      // country code + number, digits only
export const WHATSAPP_DISPLAY = '+91 92350 50796'
export const CONTACT_EMAIL    = 'team@snekart.in'

// Opens a WhatsApp chat with Snekart, with `message` already typed in.
export function whatsappLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}
