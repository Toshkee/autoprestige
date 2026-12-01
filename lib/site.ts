export const site = {
  name: "Auto Prestige",
  tagline: "Vožnja bez ograničenja",
  city: "Podgorica",
  phone: "069 331 330",
  phoneHref: "tel:+38269331330",
  whatsapp: "38269331330",
  instagram: "https://www.instagram.com/autoprestige.me/",
  instagramHandle: "@autoprestige.me",
  url: "https://autoprestige.me",
};

/** WhatsApp chat link, optionally with a message already typed in */
export const waLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
