import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookButton from "@/components/BookButton";
import { TIPS } from "@/lib/tips";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => TIPS.map(t => ({ slug: t.slug }));

const picture = (slug: string) => `/share/tips/${slug}.png`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const t = TIPS.find(x => x.slug === slug);
  if (!t) return {};
  const url = `/tips/${slug}`;
  const images = [{ url: picture(slug), width: 1200, height: 630, type: "image/png", alt: t.title }];
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "KB Ecommerce", url, title: t.title, description: t.description, images },
    twitter: { card: "summary_large_image", images },
  };
}

export default async function TipPage({ params }: Props) {
  const { slug } = await params;
  const at = TIPS.findIndex(t => t.slug === slug);
  if (at < 0) notFound();
  const tip = TIPS[at];
  const more = [1, 2, 3].map(n => TIPS[(at + n) % TIPS.length]);

  return (
    <main>
      <article className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6 lg:pb-24 lg:pt-16">
        <h1 className="t2 rise-1">{tip.title}</h1>
        <p className="mt-4 text-lg text-navy/80">{tip.description}</p>
        <a href={picture(slug)} target="_blank" className="mt-8 block">
          <Image src={picture(slug)} width={1200} height={630} priority alt={`Picture: ${tip.description}`} className="h-auto w-full rounded-2xl ring-1 ring-navy/10 sm:rounded-3xl" />
        </a>
        <div className="mt-8 grid max-w-2xl gap-5 text-lg leading-relaxed lg:text-xl lg:leading-relaxed">
          {tip.text.map(p => <div key={p} className="grid gap-2">{p.split("\n").map(line => <Line key={line} text={line} />)}</div>)}
        </div>
        <div className="mt-10 max-w-2xl rounded-3xl bg-[#e6f4ec] p-6 sm:p-8">
          <p className="t4">{tip.ask}</p>
          <div className="mt-5"><BookButton /></div>
        </div>
      </article>

      <section className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="t3">More tips</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3 md:gap-6">
            {more.map(t => (
              <li key={t.slug} className="group relative">
                <Image src={picture(t.slug)} width={1200} height={630} alt="" sizes="(min-width: 768px) 33vw, 100vw" className="lift h-auto w-full rounded-2xl ring-1 ring-navy/10" />
                <h3 className="t4 mt-4"><Link href={`/tips/${t.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{t.title}</Link></h3>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

/** A line that starts with an emoji keeps its text in a column of its own */
function Line({ text }: { text: string }) {
  const [, emoji, rest] = text.match(/^([^\p{L}\s$"]*[^\x00-\x7f]) (.+)$/u) ?? [];
  return emoji ? <p className="flex gap-3"><span className="w-7 flex-none text-center">{emoji}</span><span>{rest}</span></p> : <p>{text}</p>;
}
