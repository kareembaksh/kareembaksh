/** The picture social sites show for a page: /public/share/[name].png, 1200 by 630 */
export const shareImage = (name: string, alt: string) => ({ url: `/share/${name}.png`, width: 1200, height: 630, type: "image/png", alt });
