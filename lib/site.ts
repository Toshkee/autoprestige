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

/** Share-preview basics every page starts from */
export const siteOg = { siteName: site.name, locale: "sr_ME", type: "website" } as const;

/** The picture shown when the site's link is shared (WhatsApp, Instagram, Facebook...); cars use their own cover photo */
export const shareImage = { url: "/img/share.jpg", width: 1200, height: 630, alt: "Auto Prestige — uvoz i prodaja automobila, Podgorica" };

/** WhatsApp chat link, optionally with a message already typed in */
export const waLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
