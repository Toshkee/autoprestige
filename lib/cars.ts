// Placeholder data for the UI phase: the 18 cars from the current autoprestige.me.
// `photos` are the original addresses on the old site, only used by scripts/fetch-photos.ts;
// the site shows the copies in public/cars (lib/photos.ts). Moves to D1 + R2 with the admin.
// body / drive / color (and "Automatik" where the version has no manual) were filled in from the photos
// and the model versions, not from the client: to be checked by them in the admin.

const OLD = "https://ljonokcopuigwyihrblt.supabase.co/storage/v1/object/public/vehicle-images/";
const SEED = "https://autoprestige.me/seed/";

export type Badge = "Novo" | "Polovno" | "Performance" | "U dolasku";
export type Body = "Hečbek" | "Limuzina" | "Karavan" | "Kupe" | "SUV";
export type Drive = "Prednji" | "Zadnji" | "4x4";

export type Car = {
  slug: string;
  make: string;
  model: string;
  year: number;
  km: number | null;
  hp: number;
  engine: string;
  fuel: "Dizel" | "Benzin" | "Hibrid" | "Električni";
  transmission?: "Automatik" | "Manuelni";
  body: Body;
  drive?: Drive;
  color?: string;
  /** EUR; null = "Cijena na upit" */
  price: number | null;
  sold: boolean;
  badge?: Badge;
  description?: string;
  photos: string[];
};

/** "~folder/file" = old Supabase bucket, "@name-N" = old /seed/ folder, N from 1 to count */
const sb = (folder: string, files: string[]) => files.map((f) => `${OLD}${folder}/${f}.jpeg`);
const seed = (name: string, count: number) => Array.from({ length: count }, (_, i) => `${SEED}${name}-${i + 1}.jpg`);

const cars: Car[] = [
  {
    slug: "vw-golf-gti-clubsport-2021",
    make: "Volkswagen", model: "Golf GTI Clubsport", year: 2021, km: 40000, hp: 301, engine: "2.0 TSI", fuel: "Benzin",
    transmission: "Automatik", price: 37500, sold: false, badge: "Polovno", body: "Hečbek", drive: "Prednji", color: "Siva",
    photos: sb("b53d3638-a571-4768-82c5-232da967f952", [
      "1779811749059-0", "1779811750864-1", "1779811752392-2", "1779811753689-3", "1779811757434-4", "1779811762915-5", "1779811767674-6",
    ]),
  },
  {
    slug: "ford-mustang-gt-performance-2020",
    make: "Ford", model: "Mustang GT Performance", year: 2020, km: 6000, hp: 450, engine: "5.0 V8", fuel: "Benzin",
    price: 55000, sold: false, badge: "Performance", body: "Kupe", drive: "Zadnji", color: "Crvena",
    description:
      "Ford Mustang GT Performance — 5.0 V8 sa 450 KS, samo 6.000 km. Recaro sportska sjedišta, Performance paket, crne aluminijske felne. Mogućnost kupovine putem lizinga.",
    photos: [...sb("40b77f90-20b5-46bd-a6a8-945527db63b2", ["1777650627016-0"]), ...seed("mustang-gt", 5).slice(1)],
  },
  {
    slug: "audi-s5-tfsi-2024",
    make: "Audi", model: "S5 TFSI", year: 2024, km: 10000, hp: 367, engine: "3.0 V6 TFSI", fuel: "Benzin",
    transmission: "Automatik", price: 84000, sold: false, badge: "Novo", body: "Limuzina", drive: "4x4", color: "Siva",
    description:
      "Audi S5 TFSI — model 12/2024, samo 10.000 km. 3.0 V6 TFSI sa 367 KS, S-line oprema, crveni kožni enterijer sa diamond stitching detaljima. Mogućnost kupovine putem lizinga.",
    photos: seed("audi-s5", 10),
  },
  {
    slug: "mercedes-benz-c200d-2022",
    make: "Mercedes-Benz", model: "C200d", year: 2022, km: 40000, hp: 161, engine: "2.0 CDI", fuel: "Dizel",
    transmission: "Automatik", price: 40500, sold: false, badge: "Polovno", body: "Limuzina", drive: "Zadnji", color: "Crna",
    description:
      "Mercedes-Benz C200d (2022) — elegantna limuzina nove generacije. 2.0 CDI sa 161 KS, ambijentalno osvjetljenje, digitalni kokpit, MBUX multimedija. Mogućnost kupovine putem lizinga.",
    photos: seed("mercedes-c200d", 9),
  },
  {
    slug: "hyundai-i20-n-line-2024",
    make: "Hyundai", model: "i20 N Line", year: 2024, km: 13000, hp: 100, engine: "1.0 T-GDi", fuel: "Benzin",
    transmission: "Automatik", price: 23000, sold: false, badge: "Polovno", body: "Hečbek", drive: "Prednji", color: "Bijela",
    description:
      "Hyundai i20 N Line Automatik (2024) — 1.0 T-GDi sa 100 KS, samo 13.000 km, u garanciji do 2029. N Line sportski paket, digitalni kokpit, automatski mjenjač. Mogućnost kupovine putem lizinga.",
    photos: [...sb("16677496-c5da-47b2-95f5-aa8ea588927b", ["1777651123888-0"]), ...seed("i20-nline", 8)],
  },
  {
    slug: "vw-tiguan-allspace-4motion-2026",
    make: "Volkswagen", model: "Tiguan Allspace 4Motion", year: 2026, km: 180000, hp: 200, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", price: null, sold: true, body: "SUV", drive: "4x4", color: "Bijela",
    photos: sb("d09057c7-73ea-4d50-a7a7-7178f45a79ac", [
      "1790843854592-0", "1790843856959-1", "1790843860476-2", "1790843862338-3", "1790843864535-4", "1790843866553-5",
      "1790843868153-6", "1790843872322-7", "1790843877918-8", "1790843882877-9", "1790843886552-10", "1790843888792-11",
      "1790843890872-12", "1790843894716-13", "1790843905251-14", "1790843913456-15", "1790843920607-16", "1790843929732-17",
      "1790843939492-18", "1790843948214-19", "1790843958256-20", "1790843963076-21", "1790843964448-22", "1790843973892-23",
    ]),
  },
  {
    slug: "vw-tiguan-allspace-2021",
    make: "Volkswagen", model: "Tiguan Allspace", year: 2021, km: 148000, hp: 150, engine: "2.0 TDI", fuel: "Dizel",
    price: 26500, sold: true, body: "SUV", color: "Siva",
    photos: sb("632b5d8a-e89b-4cae-b610-ebf761040fce", [
      "1784658984429-0", "1784658987703-1", "1784659013241-2", "1784659027245-3", "1784659057661-4", "1784659093491-5",
      "1784659104278-6", "1784659125739-7", "1784659130984-8", "1784659136916-9", "1784659147258-10", "1784659157613-11",
      "1784659167735-12", "1784659173655-13", "1784659175648-14", "1784659177069-15", "1784659181753-16", "1784659186668-17",
      "1784659188307-18", "1784659191186-19", "1784659194485-20",
    ]),
  },
  {
    slug: "vw-golf-8-gtd-2022",
    make: "Volkswagen", model: "Golf 8 GTD", year: 2022, km: 178000, hp: 200, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", price: 25950, sold: true, body: "Hečbek", drive: "Prednji", color: "Bijela",
    photos: sb("9db74f72-110b-4f50-93ba-4bdf4f4c557e", [
      "1786279012364-0", "1786279013096-1", "1786279013923-2", "1786279014491-3", "1786279015143-4", "1786279015970-5",
      "1786279017102-6", "1786279019570-7", "1786279020418-8", "1786279020940-9", "1786279021573-10", "1786279022106-11",
      "1786279022593-12",
    ]),
  },
  {
    slug: "audi-a3-s-line-2022",
    make: "Audi", model: "A3 S-Line", year: 2022, km: 178000, hp: 150, engine: "2.0 TDI", fuel: "Dizel",
    price: 24950, sold: true, body: "Hečbek", drive: "Prednji", color: "Crna",
    photos: sb("3e30641d-b3f2-488c-ac67-2c84e8d4182b", [
      "1782728893196-0", "1782728898401-1", "1782728902490-2", "1782728908429-3", "1782728912729-4", "1782728916622-5",
      "1782728922252-6", "1782728927168-7", "1782728930444-8", "1782728931950-9", "1782728933312-10",
    ]),
  },
  {
    slug: "vw-tiguan-2023",
    make: "Volkswagen", model: "Tiguan", year: 2023, km: 124500, hp: 150, engine: "2.0 TDI", fuel: "Dizel",
    price: null, sold: true, body: "SUV", color: "Siva",
    photos: sb("3235b463-d9a4-4c9f-8a95-8a3c7b0b8124", [
      "1780439215765-0", "1780439217812-1", "1780439219648-2", "1780439221516-3", "1780439223350-4", "1780439230298-5",
      "1780439236604-6", "1780439242179-7", "1780439246273-8", "1780439249979-9", "1780439254911-10",
    ]),
  },
  {
    slug: "vw-golf-8-gti-2020",
    make: "Volkswagen", model: "Golf 8 GTI", year: 2020, km: 10500, hp: 245, engine: "2.0 TSI", fuel: "Benzin",
    price: 29900, sold: true, body: "Hečbek", drive: "Prednji", color: "Bijela",
    photos: sb("58f829b6-956d-4ec5-8190-24a5a7c8710e", [
      "1778697946169-0", "1778697947612-1", "1778697949547-2", "1778697950653-3", "1778697951956-4", "1778697952892-5",
      "1778697953852-6", "1778697956535-7", "1778697959615-8", "1778697961693-9", "1778697963933-10",
    ]),
  },
  {
    slug: "vw-golf-8-gtd-2020",
    make: "Volkswagen", model: "Golf 8 GTD", year: 2020, km: 155000, hp: 200, engine: "2.0 TDI", fuel: "Dizel",
    transmission: "Automatik", price: null, sold: true, body: "Hečbek", drive: "Prednji", color: "Crna",
    photos: sb("f48967ca-7918-459f-8146-7690a411cb18", [
      "1779298643055-0", "1779298644955-1", "1779298646790-2", "1779298648504-3", "1779298655290-4", "1779298665024-5",
      "1779298669428-6", "1779298714162-0", "1779298685733-9", "1779298690205-10", "1779298692121-11", "1779298694366-12",
    ]),
  },
  {
    slug: "porsche-cayenne-gts-2026",
    make: "Porsche", model: "Cayenne GTS", year: 2026, km: 0, hp: 500, engine: "4.0 V8", fuel: "Benzin",
    transmission: "Automatik", price: null, sold: true, body: "SUV", drive: "4x4", color: "Crna",
    photos: sb("0eb821dc-a743-4030-9c39-87ea1c35b824", [
      "1777650228185-0", "1777650230038-1", "1777650234379-2", "1777650236068-3", "1777650237736-4", "1777650244972-5",
      "1777650251560-6", "1777650257195-7", "1777650262699-8", "1777650266582-9", "1777650269143-10", "1777650272732-11",
    ]),
  },
  {
    slug: "vw-golf-8-r-20-years-2022",
    make: "Volkswagen", model: "Golf 8 R “20 Years”", year: 2022, km: 30000, hp: 333, engine: "2.0 TSI", fuel: "Benzin",
    transmission: "Automatik", price: null, sold: true, body: "Hečbek", drive: "4x4", color: "Plava",
    description:
      "Golf 8 R “20 Years” Edition — limitirana serija 1/333 komada u svijetu. Najjača serijska verzija Golfa R sa 333 KS, posebnim 20 Years detaljima, R-Performance paketom i ekskluzivnim oznakama. Kolekcionarski primjerak u savršenom stanju.",
    photos: seed("golf-8r-20y", 9),
  },
  {
    slug: "vw-golf-8-gti-cs-2021",
    make: "Volkswagen", model: "Golf 8 GTI CS", year: 2021, km: 130000, hp: 300, engine: "2.0 TSI", fuel: "Benzin",
    transmission: "Automatik", price: null, sold: true, body: "Hečbek", drive: "Prednji", color: "Bijela",
    description:
      "Volkswagen Golf 8 GTI — 2.0 TSI sa 300 KS, sportski karakter i prepoznatljiv GTI dizajn. Mogućnost kupovine putem lizinga.",
    photos: [
      ...sb("7a4f4f64-e5f0-43ca-ab44-acfdf65f4bca", ["1777651025689-0"]),
      ...seed("golf-75-gti", 3),
      ...sb("7a4f4f64-e5f0-43ca-ab44-acfdf65f4bca", ["1777650994608-0", "1777651000481-1", "1777651005290-2"]),
      ...seed("golf-75-gti", 6).slice(3),
    ],
  },
  {
    slug: "vw-golf-7-5-gtd-2019",
    make: "Volkswagen", model: "Golf 7.5 GTD", year: 2019, km: 135000, hp: 184, engine: "2.0 TDI", fuel: "Dizel",
    price: null, sold: true, body: "Hečbek", drive: "Prednji", color: "Zelena",
    photos: sb("eb835ff5-0c6e-49d9-b60d-dafca13e5c70", [
      "1777655619182-0", "1777655622341-1", "1777655625612-2", "1777655635349-3", "1777655638743-4", "1777655654088-5",
      "1777655662170-6", "1777655674631-7", "1777655686944-9", "1777655690563-10",
    ]),
  },
  {
    slug: "audi-a6-avant-2017",
    make: "Audi", model: "A6 Avant", year: 2017, km: 230000, hp: 190, engine: "2.0 TDI", fuel: "Dizel",
    price: 19000, sold: true, body: "Karavan", color: "Siva",
    description:
      "Audi A6 Avant (2017) — 2.0 TDI sa 190 KS, S-line paket, kožni enterijer, MMI navigacija, kamera za vožnju unazad, panorama krov. Mogućnost kupovine putem lizinga.",
    photos: seed("audi-a6", 8),
  },
  {
    slug: "vw-golf-8-gti-clubsport-2021",
    make: "Volkswagen", model: "Golf 8 GTI Clubsport", year: 2021, km: 45000, hp: 300, engine: "2.0 TSI", fuel: "Benzin",
    transmission: "Automatik", price: 38000, sold: true, body: "Hečbek", drive: "Prednji", color: "Crvena",
    description:
      "Volkswagen Golf 8 GTI ClubSport (2021) — 2.0 TSI sa 300 KS, najsportskija GTI varijanta. Crveno/crni kožni enterijer sa GTI detaljima, panorama krov, digitalni kokpit, ClubSport aerodinamički paket. Mogućnost kupovine putem lizinga.",
    photos: seed("golf-8-gti-cs", 9),
  },
];

/** Condition: new if sold as new or never driven */
export const conditionOf = (c: Pick<Car, "badge" | "km">): "Novo" | "Polovno" => (c.badge === "Novo" || c.km === 0 ? "Novo" : "Polovno");

export const allCars = cars;
export const forSale = cars.filter((c) => !c.sold);
export const sold = cars.filter((c) => c.sold);
export const getCar = (slug: string) => cars.find((c) => c.slug === slug);
