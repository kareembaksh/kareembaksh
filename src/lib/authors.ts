/**
 * Who writes the blog. To show a real person, add them here and set `author` on their posts in posts.ts.
 * Put the picture (square, 200 px or more) in /public/authors. Without one, the KB logo shows.
 * Only add people who work with KB and agree to be shown.
 */
export type Author = { name: string; role?: string; photo?: string; person?: boolean };

export const AUTHORS: Record<string, Author> = {
  kb: { name: "KB Team" },
  // example: { name: "Full name", role: "Amazon ads manager", photo: "/authors/example.webp", person: true },
};
