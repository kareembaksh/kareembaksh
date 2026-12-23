import Link from "next/link";
import BudgetPicker from "@/components/BudgetPicker";
import CategoryPanels from "@/components/CategoryPanels";
import DeliveryRoute from "@/components/DeliveryRoute";
import HeroSlider from "@/components/HeroSlider";
import NewsletterSection from "@/components/NewsletterSection";
import ProductCard from "@/components/ProductCard";
import { getProductsServer, getCategoriesServer, getCategoryMetaServer } from "@/lib/serverProducts";

export const dynamic = "force-dynamic";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80";
const WRAP = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export default async function Home() {
  const [products, categories, meta] = await Promise.all([
    getProductsServer(),
    getCategoriesServer(),
    getCategoryMetaServer(),
  ]);

  const featured = products
    .filter(p => p.badge === "Hot" || p.badge === "Popular")
    .sort((a, b) => {
      const order = (a.sortOrder ?? 999999) - (b.sortOrder ?? 999999);
      if (order !== 0) return order;
      return a.id > 1000 && b.id > 1000 ? b.id - a.id : 0;
    })
    .slice(0, 8);

  const panels = categories.filter(c => c !== "All").map(name => {
    const m = meta[name];
    return { name, desc: m?.desc ?? "View products", media: m ? [m.image, ...(m.media ?? [])].filter(Boolean) : [FALLBACK_IMAGE] };
  });

  return (
    <main>
      <HeroSlider />

      {panels.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className={WRAP}>
            <h2 className="display mb-8 text-3xl sm:text-4xl">Shop by category</h2>
            <CategoryPanels panels={panels} />
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="bg-rose-50 py-16 lg:py-24">
          <div className={WRAP}><BudgetPicker products={products} /></div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="overflow-hidden py-16 lg:py-24">
          <div className={WRAP}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="display text-3xl sm:text-4xl">Our picks right now</h2>
              <Link href="/products" className="py-2 font-semibold underline underline-offset-4">See all {products.length} products</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {featured.map(p => <div key={p.id} className="rise"><ProductCard product={p} /></div>)}
            </div>
          </div>
        </section>
      )}

      <section className="on-colour bg-zinc-900 py-16 text-white lg:py-24">
        <div className={WRAP}>
          <h2 className="display mb-6 text-3xl sm:text-4xl">Free delivery to your door</h2>
          <DeliveryRoute />
          <p className="mt-10 border-t border-zinc-700 pt-6 text-zinc-300">
            Changed your mind? You have 30 days to return it. <Link href="/returns" className="font-semibold text-white underline underline-offset-4">How returns work</Link>
          </p>
        </div>
      </section>

      <NewsletterSection />
    </main>
  );
}
