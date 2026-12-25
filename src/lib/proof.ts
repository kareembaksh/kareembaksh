/**
 * What clients said and what changed for them.
 * Only add real reviews and real figures, with the client's permission.
 * A list that is empty shows nothing on the site.
 */
export type Review = { name: string; business?: string; platform: string; service: string; quote: string };

/**
 * One store's own dashboard figures, without the store's name.
 * `daily` is the sales line read off the dashboard's chart, one number a day, to the nearest $10. It is for drawing only.
 */
export type Result = { platform: string; store: string; sales: number; orders: number; buyers: number; daily: number[] };

export const REVIEWS: Review[] = [];

export const RESULTS: Result[] = [
  {
    platform: "Temu", store: "Client store 1 on Temu", sales: 214460, orders: 11989, buyers: 11753,
    daily: [
      30, 240, 730, 1010, 240, 870, 1240, 1840, 1840, 2620, 2040, 1870, 1780, 1670, 1290,
      1100, 620, 830, 890, 480, 760, 1320, 970, 940, 1520, 1630, 1540, 1700, 2120, 2400,
      2530, 2280, 2600, 4180, 3310, 3310, 3330, 3460, 2800, 2490, 2430, 2610, 2460, 2440, 2750,
      3050, 2570, 3150, 3430, 3590, 3870, 3220, 1780, 4210, 4100, 3770, 3790, 6750, 6420, 6220,
      5980, 6200, 4830, 9510, 6300, 6120, 6690, 3250, 1400, 1650, 1830, 1550, 1290, 1430, 1770,
      1730, 2220, 1600, 1880, 1160, 1150, 1390, 1030, 660, 800, 0,
    ],
  },
  {
    platform: "Temu", store: "Client store 2 on Temu", sales: 70522, orders: 5252, buyers: 5199,
    daily: [
      0, 0, 0, 0, 20, 20, 0, 0, 50, 100, 80, 140, 50, 140, 120,
      250, 70, 20, 100, 90, 80, 120, 100, 30, 160, 150, 230, 100, 240, 180,
      230, 290, 140, 450, 410, 490, 430, 590, 950, 1560, 1780, 700, 420, 730, 1020,
      620, 670, 1150, 710, 410, 330, 400, 500, 380, 300, 410, 340, 650, 770, 520,
      1220, 2770, 2570, 2080, 2240, 2730, 4110, 2730, 3790, 5330, 4850, 5360, 6120, 650, 200,
      260, 300, 320, 140, 270, 240, 260, 160, 280, 190, 0,
    ],
  },
];

/** The dates all the figures above cover. The first day of `daily` is the first of these. */
export const RESULTS_PERIOD = "October 1 to December 25, 2026";
