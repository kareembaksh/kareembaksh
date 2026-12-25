/**
 * What clients said and what changed for them.
 * Only add real reviews and real figures, with the client's permission.
 * A list that is empty shows nothing on the site.
 */
export type Review = { name: string; business?: string; platform: string; service: string; quote: string };

/** `image` is a dashboard screenshot in /public/results, with private details covered */
export type Result = { platform: string; service: string; headline: string; period: string; image: string; width: number; height: number };

export const REVIEWS: Review[] = [];

export const RESULTS: Result[] = [];
