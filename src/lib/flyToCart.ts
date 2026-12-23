/** Sends a copy of a product photo from where it is to the cart button. */
export function flyToCart(from: HTMLElement | null) {
  const target = document.querySelector<HTMLElement>("[data-cart-button]");
  const img = from?.querySelector("img");
  if (!from || !target || !img) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const ghost = document.createElement("img");
  ghost.src = img.currentSrc || img.src;
  ghost.alt = "";
  Object.assign(ghost.style, {
    position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    objectFit: "cover", borderRadius: "12px", zIndex: "100", pointerEvents: "none",
  });
  // An open dialog sits above the page, so the copy has to live inside it
  (from.closest("dialog") ?? document.body).appendChild(ghost);

  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const end = 28 / a.width;
  ghost
    .animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(${(1 + end) / 2.6}) rotate(-8deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(${end}) rotate(6deg)`, opacity: 0.6 },
      ],
      { duration: 650, easing: "cubic-bezier(0.4, 0, 0.3, 1)" }
    )
    .finished.finally(() => ghost.remove());
}
