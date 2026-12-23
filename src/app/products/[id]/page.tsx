import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import AddToCartSection from "./AddToCartSection";
import Rating from "@/components/Rating";
import ReviewForm from "./ReviewForm";
import ImageGallery from "./ImageGallery";
import { getProductByIdServer, getProductsServer } from "@/lib/serverProducts";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductByIdServer(Number(id));
  if (!product) return { title: "Product | Kareem Baksh Store" };

  return {
    title: `${product.name} | Kareem Baksh Store`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [{ url: product.image, width: 600, height: 600, alt: product.name }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description,
      images: [product.image],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);

  const [product, allProducts] = await Promise.all([
    getProductByIdServer(productId),
    getProductsServer(),
  ]);

  if (!product) return notFound();

  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <main>
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center gap-2 text-sm text-zinc-500">
          <Link href="/" className="hover:text-zinc-600">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-zinc-600">Products</Link>
          <span>/</span>
          <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-zinc-600">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-zinc-700 truncate max-w-[200px]">{product.name}</span>
        </nav>
      </div>

      {/* Product detail */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Images */}
          <ImageGallery images={product.images ?? [product.image]} name={product.name} badge={product.badge} />

          {/* Product Info */}
          <div className="flex flex-col">
            <h1 className="text-3xl lg:text-4xl font-bold text-zinc-900 leading-tight mb-3">
              {product.name}
            </h1>

            <div className="mb-5"><Rating rating={product.rating} reviews={product.reviews} /></div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-4xl font-bold text-zinc-900">${product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <>
                  <span className="text-xl text-zinc-400 line-through">${product.originalPrice.toFixed(2)}</span>
                  <span className="bg-rose-100 text-rose-600 text-sm font-bold px-2.5 py-1 rounded-full">
                    -{discount}%
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-zinc-600 leading-relaxed mb-6">{product.description}</p>

            <dl className="mb-6 divide-y divide-zinc-200 border-y border-zinc-200">
              {[
                ["Delivery", "Free, 7–15 business days after 1–3 days to pack"],
                ["Returns", "Within 30 days of delivery"],
                ["Payment", "Secure card checkout by Stripe"],
              ].map(([term, text]) => (
                <div key={term} className="grid grid-cols-[6rem_1fr] gap-4 py-3">
                  <dt className="font-semibold">{term}</dt>
                  <dd className="text-zinc-600">{text}</dd>
                </div>
              ))}
            </dl>

            {/* Add to cart (client) */}
            <AddToCartSection product={product} />

            <Link
              href="/products"
              className="mt-4 flex items-center justify-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Continue Shopping
            </Link>

            {/* Review form (client) */}
            <ReviewForm productId={product.id} productName={product.name} />
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="bg-rose-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="display text-3xl text-zinc-900 mb-8">You may also like</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
