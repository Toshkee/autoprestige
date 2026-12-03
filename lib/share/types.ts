/** What the share sheet and the PDF need to know about a car (sent to the browser) */
export type ShareCarData = {
  slug: string;
  make: string;
  model: string;
  year: number;
  km: number | null;
  hp: number;
  engine: string;
  fuel: string;
  transmission: string | null;
  price: number | null;
  sold: boolean;
  coming: boolean;
  description: string | null;
  /** Photo addresses (the 1280px copies), cover first */
  photos: string[];
};
