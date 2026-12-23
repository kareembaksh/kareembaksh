/** Stars for approved customer reviews. Shows nothing until there is one. */
export default function Rating({ rating, reviews }: { rating: number; reviews: number }) {
  if (!reviews) return null;
  return (
    <p className="flex items-center gap-1.5 text-sm text-zinc-600">
      <span aria-hidden="true" className="text-amber-500">★</span>
      {rating} from {reviews} {reviews === 1 ? "review" : "reviews"}
    </p>
  );
}
