// Public contact details of Al-Alamia. Edit here only: the footer, solution pages and payment card all read from this file.
export const CONTACT = {
  whatsapp: "01062002729", // Egyptian mobile, 11 digits (01XXXXXXXXX). Hidden everywhere until it is a valid number.
  email: "alalamia.platform@gmail.com",
  facebook: "https://www.facebook.com/share/1AJPXKAxz5/",
  instagram: "https://www.instagram.com/al.alamiaa",
  tiktok: "https://www.tiktok.com/@al.alamiaa",
};

const EG_MOBILE = /^01[0125]\d{8}$/;
export const whatsappReady = EG_MOBILE.test(CONTACT.whatsapp);

/** wa.me link with an optional prefilled message, or null while the number is not valid. */
export function waLink(message?: string): string | null {
  if (!whatsappReady) return null;
  const base = `https://wa.me/20${CONTACT.whatsapp.slice(1)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
