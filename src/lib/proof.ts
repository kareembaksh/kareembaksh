/**
 * What clients said and what changed for them.
 * Only add real reviews and real figures, with the client's permission.
 * A list that is empty shows nothing on the site.
 */
export type Review = { name: string; business?: string; platform: string; service: string; quote: string };

/**
 * One client store. `image` is the real dashboard in /public/results, with the store's name and code covered.
 * `figures` repeat the dashboard in large type, because the picture is hard to read on a phone.
 */
export type Result = {
  platform: string;
  headline: { value: string; unit: string };
  period: string;
  figures: { label: string; value: string }[];
  image: string;
  width: number;
  height: number;
};

export const REVIEWS: Review[] = [];

export const RESULTS: Result[] = [
  {
    platform: "Temu", headline: { value: "$214,460", unit: "in sales" }, period: "October 1 to December 25, 2026",
    figures: [{ label: "Orders", value: "11,989" }, { label: "Buyers", value: "11,753" }],
    image: "/results/temu-client-1.webp", width: 2285, height: 797,
  },
  {
    platform: "Temu", headline: { value: "$70,522", unit: "in sales" }, period: "October 1 to December 25, 2026",
    figures: [{ label: "Orders", value: "5,252" }, { label: "Buyers", value: "5,199" }],
    image: "/results/temu-client-2.webp", width: 2281, height: 786,
  },
];
