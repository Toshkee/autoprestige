// Cars posted on Instagram (@autoprestige.me) from 27 Sep to 30 Nov 2026, and the pinned ones still for sale, taken from the captions.
// Gearbox is filled in only where the version has no manual; colour and body read from the photos.
// `post` is the Instagram post code (instagram.com/p/<post>/); its photos keep the post's order.

export type ImportCar = {
  post: string;
  /** When it was posted (UTC): newest first on the site */
  posted: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  km: number | null;
  hp: number;
  engine: string;
  fuel: "Benzin" | "Dizel";
  transmission: "Automatik" | "Manuelni" | null;
  body: "Hečbek" | "Limuzina" | "Karavan" | "Kupe" | "SUV" | "Kombi";
  drive: "Prednji" | "Zadnji" | "4x4" | null;
  color: string | null;
  price: number | null;
  sold: boolean;
  badge: "Novo" | "Polovno" | "Performance" | null;
  description: string;
};

export const importCars: ImportCar[] = [
  {
    post: "DgXnFySjMMz", posted: "2026-11-30 12:00:00", slug: "audi-rs3-sedan-2023",
    make: "Audi", model: "RS3 Sedan", year: 2023, km: 58000, hp: 400, engine: "2.5 TFSI", fuel: "Benzin",
    transmission: "Automatik", body: "Limuzina", drive: "4x4", color: "Zelena", price: 51900, sold: false, badge: "Performance",
    description:
      "Audi RS3 Sedan (2023) — 2.5 TFSI sa 400 KS, pogon 4x4, 58.000 km. Individual boja Kyalami Green, Matrix LED farovi, panorama krov, električna i grijana sjedišta, RS Torque Splitter, Park Assist, adaptivni tempomat. Kupljen nov u Crnoj Gori. Cijena po dogovoru, bez kompenzacija. Mogućnost kupovine putem lizinga.",
  },
  {
    post: "DgOCDuHDL39", posted: "2026-11-26 12:00:00", slug: "volkswagen-tiguan-r-line-4motion-2022",
    make: "Volkswagen", model: "Tiguan R-Line 4Motion", year: 2022, km: 191500, hp: 200, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", body: "SUV", drive: "4x4", color: "Bijela", price: 27400, sold: false, badge: "Polovno",
    description:
      "Volkswagen Tiguan R-Line 4Motion (2022) — 2.0 TDI sa 200 KS, pogon 4x4, 191.500 km. IQ Light farovi i stopovi, panorama krov, virtuelna tabla, ambijentalno osvjetljenje, grijanje sjedišta i volana, električna kuka, Park Assist, adaptivni tempomat. Bez kompenzacija. Mogućnost kupovine putem lizinga.",
  },
  {
    post: "Df-SA6TDEMK", posted: "2026-11-20 12:00:00", slug: "volkswagen-golf-8-5-r-line-2026-2",
    make: "Volkswagen", model: "Golf 8.5 R-Line", year: 2026, km: 13060, hp: 150, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", body: "Hečbek", drive: "Prednji", color: "Siva", price: 31890, sold: false, badge: "Polovno",
    description:
      "Volkswagen Golf 8.5 R-Line (2026) — 2.0 TDI sa 150 KS, 13.060 km, 4 godine fabričke garancije. IQ farovi, ambijentalno osvjetljenje, grijanje sjedišta, rikverc kamera, senzori 360°, adaptivni tempomat sa regulatorom razmaka, Front i Side Assist. Mogućnost kupovine putem lizinga.",
  },
  {
    post: "Dfzw06gDH0M", posted: "2026-11-16 12:00:00", slug: "audi-q3-35-tdi-s-line-2022",
    make: "Audi", model: "Q3 35 TDI S-Line", year: 2022, km: 154000, hp: 150, engine: "2.0 TDI", fuel: "Dizel",
    transmission: null, body: "SUV", drive: "Prednji", color: "Crna", price: null, sold: true, badge: "Polovno",
    description:
      "Audi Q3 35 TDI S-Line (2022) — 2.0 TDI sa 150 KS, 154.000 km. S-line spoljašnjost i enterijer, Black paket, Matrix farovi, ambijentalno osvjetljenje, grijanje sjedišta, rikverc kamera, senzori 360°, adaptivni tempomat.",
  },
  {
    post: "Dfrp_LoDAKk", posted: "2026-11-13 12:00:00", slug: "volkswagen-golf-7-5-r-line-2017",
    make: "Volkswagen", model: "Golf 7.5 R-Line", year: 2017, km: 213000, hp: 116, engine: "1.6 TDI", fuel: "Dizel",
    transmission: null, body: "Hečbek", drive: "Prednji", color: "Siva", price: null, sold: true, badge: "Polovno",
    description:
      "Volkswagen Golf 7.5 R-Line (2017) — 1.6 TDI sa 116 KS, 213.000 km. Matrix LED farovi, panorama krov, grijanje sjedišta, paljenje bez ključa, rikverc kamera, Park Assist, adaptivni tempomat.",
  },
  {
    post: "De9FRXMjDD7", posted: "2026-10-26 12:01:00", slug: "volkswagen-caddy-2017",
    make: "Volkswagen", model: "Caddy", year: 2017, km: 213500, hp: 102, engine: "2.0 TDI", fuel: "Dizel",
    transmission: null, body: "Kombi", drive: "Prednji", color: "Bijela", price: 12400, sold: false, badge: "Polovno",
    description:
      "Volkswagen Caddy (2017) — 2.0 TDI sa 102 KS, 213.500 km. Na ime kupca. Mogućnost kupovine putem lizinga.",
  },
  {
    post: "De8-QirDP_d", posted: "2026-10-26 12:00:00", slug: "volkswagen-golf-8-gti-2021",
    make: "Volkswagen", model: "Golf 8 GTI", year: 2021, km: 105000, hp: 245, engine: "2.0 TSI", fuel: "Benzin",
    transmission: null, body: "Hečbek", drive: "Prednji", color: "Bijela", price: 31900, sold: false, badge: "Polovno",
    description:
      "Volkswagen Golf 8 GTI (2021) — 2.0 TSI sa 245 KS, 105.000 km. IQ farovi i stopovi, senzori 360°, grijanje sjedišta i volana, praćenje trake, prepoznavanje znakova, adaptivni tempomat.",
  },
  {
    post: "De4Wm0ejD_B", posted: "2026-10-24 12:00:00", slug: "volkswagen-tiguan-allspace-4motion-2022",
    make: "Volkswagen", model: "Tiguan Allspace 4Motion", year: 2022, km: 179500, hp: 200, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", body: "SUV", drive: "4x4", color: "Bijela", price: null, sold: true, badge: "Polovno",
    description:
      "Volkswagen Tiguan Allspace 4Motion (2022) — 2.0 TDI sa 200 KS, pogon 4x4, 179.500 km. IQ Light farovi, virtuelna tabla, head-up displej, ambijentalno osvjetljenje, grijanje sjedišta i volana, električna kuka, adaptivni tempomat.",
  },
  {
    post: "DemaBrbjDOj", posted: "2026-10-17 12:00:00", slug: "volkswagen-tiguan-2026",
    make: "Volkswagen", model: "Tiguan", year: 2026, km: 14066, hp: 150, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", body: "SUV", drive: "Prednji", color: "Bijela", price: 37490, sold: false, badge: "Polovno",
    description:
      "Volkswagen Tiguan (2026) — 2.0 TDI sa 150 KS, 14.066 km, 4 godine fabričke garancije. IQ farovi i stop svjetla, 5 modova vožnje, ambijentalno osvjetljenje, grijanje sjedišta i volana, rikverc kamera, senzori 360°, Park Assist, adaptivni tempomat. Mogućnost kupovine putem lizinga.",
  },
  {
    post: "DekAqtrDE60", posted: "2026-10-16 12:01:00", slug: "audi-q5-s-line-2026",
    make: "Audi", model: "Q5 S-Line", year: 2026, km: 6557, hp: 204, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", body: "SUV", drive: "4x4", color: "Crna", price: 58200, sold: false, badge: "Polovno",
    description:
      "Audi Q5 S-Line (2026) — 2.0 TDI sa 204 KS, pogon 4x4, 6.557 km, 4 godine fabričke garancije. 5 modova vožnje, ambijentalno osvjetljenje, grijanje sjedišta, rikverc kamera, senzori 360°, Park Assist, adaptivni tempomat. Mogućnost kupovine putem lizinga.",
  },
  {
    post: "DejmZNfjAAI", posted: "2026-10-16 12:00:00", slug: "volkswagen-golf-8-5-r-line-2026",
    make: "Volkswagen", model: "Golf 8.5 R-Line", year: 2026, km: 12050, hp: 150, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", body: "Hečbek", drive: "Prednji", color: "Plava", price: 31890, sold: false, badge: "Polovno",
    description:
      "Volkswagen Golf 8.5 R-Line (2026) — 2.0 TDI sa 150 KS, 12.050 km, 4 godine fabričke garancije. IQ farovi, ambijentalno osvjetljenje, rikverc kamera, senzori 360°, adaptivni tempomat sa regulatorom razmaka, Front i Side Assist. Mogućnost kupovine putem lizinga.",
  },
  {
    post: "DeJ6rlRDMzK", posted: "2026-10-06 12:00:00", slug: "volkswagen-golf-8-r-akrapovic-2024",
    make: "Volkswagen", model: "Golf 8 R Akrapovič", year: 2024, km: 19000, hp: 333, engine: "2.0 TSI", fuel: "Benzin",
    transmission: "Automatik", body: "Hečbek", drive: "4x4", color: "Bijela", price: null, sold: true, badge: "Performance",
    description:
      "Volkswagen Golf 8 R (12/2024) — 2.0 TSI sa 333 KS, pogon 4x4, 19.000 km. Akrapovič izduvni sistem, Night paket, IQ farovi i stopovi, ambijentalno osvjetljenje, grijanje sjedišta i volana, rikverc kamera, adaptivni tempomat.",
  },
  {
    post: "Dd6-dneDDqj", posted: "2026-09-30 12:00:00", slug: "mercedes-benz-c220d-amg-4matic-2021",
    make: "Mercedes-Benz", model: "C220d AMG 4Matic", year: 2021, km: 50000, hp: 200, engine: "2.0 CDI", fuel: "Dizel",
    transmission: "Automatik", body: "Limuzina", drive: "4x4", color: "Crna", price: 42000, sold: false, badge: "Polovno",
    description:
      "Mercedes-Benz C220d AMG 4Matic (2021) — 2.0 dizel sa 200 KS, pogon 4x4, 50.000 km. Dupla panorama, Digital Light farovi, crveni pojasevi, ambijentalno osvjetljenje, 360° kamere i senzori, paljenje bez ključa. Mogućnost kupovine putem lizinga.",
  },
  {
    // The post gives no year: 2010 is a placeholder (558 KS = the 2009–2013 facelift). Check with the client.
    post: "DdzGT3hjCHk", posted: "2026-09-27 12:00:00", slug: "bentley-flying-spur-2010",
    make: "Bentley", model: "Flying Spur", year: 2010, km: 74000, hp: 558, engine: "6.0 Bi-Turbo", fuel: "Benzin",
    transmission: "Automatik", body: "Limuzina", drive: "4x4", color: "Bijela", price: 38000, sold: false, badge: "Polovno",
    description: "Bentley Flying Spur — 6.0 Bi-Turbo sa 558 KS, pogon 4x4, 74.000 km.",
  },
  {
    // Older, but pinned on the profile: still for sale
    post: "DZqF0TojO_U", posted: "2026-06-16 12:00:00", slug: "audi-sq8-competition-2023",
    make: "Audi", model: "SQ8 Competition", year: 2023, km: 22000, hp: 507, engine: "4.0 TFSI", fuel: "Benzin",
    transmission: "Automatik", body: "SUV", drive: "4x4", color: "Crna", price: 128000, sold: false, badge: "Performance",
    description: "Audi SQ8 Competition Facelift (12/2023) — 4.0 TFSI V8 sa 507 KS, pogon 4x4, 22.000 km. Mogućnost kupovine putem lizinga.",
  },
  {
    // Pinned on the profile, sold
    post: "DY5AdK9DEl4", posted: "2026-05-28 12:00:00", slug: "audi-a6-s-line-quattro-2026",
    make: "Audi", model: "A6 S-Line Quattro", year: 2026, km: 500, hp: 204, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", body: "Limuzina", drive: "4x4", color: "Crna", price: null, sold: true, badge: "Polovno",
    description: "Audi A6 S-Line Quattro limuzina (2026) — 2.0 TDI sa 204 KS, pogon 4x4, 500 km.",
  },
];
