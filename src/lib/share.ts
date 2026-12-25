/** The picture social sites show for a page: /public/share/v2/[name].png, 1200 by 630.
    Facebook remembers pictures by address, so put changed ones in a new folder. */
export const shareImage = (name: string, alt: string) => ({ url: `/share/v2/${name}.png`, width: 1200, height: 630, type: "image/png", alt });
