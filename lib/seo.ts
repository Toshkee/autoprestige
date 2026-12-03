import "server-only";
import { bigSrc, type Car, conditionOf } from "./cars";
import { site } from "./site";

// Structured data for Google (schema.org, JSON-LD): who the dealer is, and each car with its price.

const PHONE = site.phoneHref.replace("tel:", "");

export const dealerLd = (base: string) => ({
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  "@id": `${base}/#dealer`,
  name: site.name,
  slogan: site.tagline,
  url: `${base}/`,
  logo: `${base}/img/logo.png`,
  image: `${base}/img/logo.png`,
  telephone: PHONE,
  address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: "ME" },
  areaServed: { "@type": "Country", name: "Crna Gora" },
  sameAs: [site.instagram],
});

export const carLd = (car: Car, base: string) => {
  const url = `${base}/vozila/${car.slug}`;
  const availability = car.sold ? "SoldOut" : car.coming ? "PreOrder" : "InStock";
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${car.make} ${car.model} ${car.year}`,
    url,
    image: car.pics.slice(0, 10).map((p) => base + bigSrc(p.src)),
    ...(car.description ? { description: car.description } : {}),
    brand: { "@type": "Brand", name: car.make },
    model: car.model,
    vehicleModelDate: String(car.year),
    itemCondition: `https://schema.org/${conditionOf(car) === "Novo" ? "NewCondition" : "UsedCondition"}`,
    ...(car.km !== null ? { mileageFromOdometer: { "@type": "QuantitativeValue", value: car.km, unitCode: "KMT" } } : {}),
    fuelType: car.fuel,
    bodyType: car.body,
    ...(car.transmission ? { vehicleTransmission: car.transmission } : {}),
    ...(car.drive ? { driveWheelConfiguration: car.drive } : {}),
    ...(car.color ? { color: car.color } : {}),
    vehicleEngine: {
      "@type": "EngineSpecification",
      name: car.engine,
      enginePower: { "@type": "QuantitativeValue", value: car.hp, unitCode: "BHP" },
    },
    // "Cijena na upit" cars get no offer: Google wants a price in every offer
    ...(car.price !== null
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: car.price,
            priceCurrency: "EUR",
            availability: `https://schema.org/${availability}`,
            seller: { "@id": `${base}/#dealer` },
          },
        }
      : {}),
  };
};
