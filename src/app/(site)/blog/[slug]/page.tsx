import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdCalculator from "@/components/AdCalculator";
import BookButton from "@/components/BookButton";
import Byline from "@/components/Byline";
import Cover from "@/components/Cover";
import VideoCard from "@/components/VideoCard";
import { POSTS, postAuthor, type Block } from "@/lib/posts";
import { shareImage } from "@/lib/share";
import { SERVICES, SITE } from "@/lib/site";
import { loadVideos } from "@/lib/videos";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map(p => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = POSTS.find(x => x.slug === slug);
  if (!p) return {};
  const images = [shareImage(slug, p.title)];
  return { title: p.title, description: p.summary, alternates: { canonical: `/blog/${slug}` }, openGraph: { type: "article", siteName: "KB Ecommerce", url: `/blog/${slug}`, images, title: p.title, description: p.summary, publishedTime: p.date }, twitter: { card: "summary_large_image", images } };
}

function Piece({ block }: { block: Block }) {
  if (typeof block === "string") return <p className="mt-4">{block}</p>;
  if (Array.isArray(block)) return <ul className="mt-4 grid list-disc gap-2 pl-6 marker:text-brand">{block.map(x => <li key={x} className="pl-1">{x}</li>)}</ul>;
  if ("steps" in block) return <ol className="mt-4 grid list-decimal gap-3 pl-7 marker:font-medium">{block.steps.map(x => <li key={x} className="pl-1.5">{x}</li>)}</ol>;
  return <AdCalculator />;
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = POSTS.find(p => p.slug === slug);
  if (!post) notFound();
  const service = SERVICES.find(s => s.id === post.service)!;
  const videos = (await loadVideos()).filter(v => v.post === slug);
  const at = POSTS.indexOf(post);
  const more = [1, 2].map(n => POSTS[(at + n) % POSTS.length]);
  const author = postAuthor(post);
  const data = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.summary, datePublished: post.date, url: `${SITE.url}/blog/${slug}`, author: author.person ? { "@type": "Person", name: author.name, jobTitle: author.role } : { "@type": "Organization", name: SITE.legalName, url: SITE.url } };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <article className="mx-auto max-w-3xl px-4 pb-16 pt-8 text-lg leading-relaxed sm:px-6 lg:pt-14 lg:text-xl lg:leading-relaxed">
        <Link href="/blog" className="inline-block py-2 text-base font-medium underline underline-offset-4">All guides</Link>
        <h1 className="t2 rise-1 mt-4">{post.title}</h1>
        <Byline post={post} className="mt-6" />
        <Cover id={post.service} className="mt-8 h-72 sm:h-80" />
        <div className="mt-8">{post.intro.map(t => <p key={t} className="mt-4">{t}</p>)}</div>
        {videos.map(v => <div key={v.id} className="mt-10"><VideoCard video={v} /></div>)}
        {post.sections.map(s => (
          <section key={s.heading} className="mt-12">
            <h2 className="t3">{s.heading}</h2>
            {s.body.map((b, i) => <Piece key={i} block={b} />)}
          </section>
        ))}
        {post.sources && (
          <aside className="mt-12 border-t border-navy/15 pt-5 text-base">
            <h2 className="font-medium">Sources</h2>
            <ul className="mt-2 grid gap-1">{post.sources.map(s => <li key={s.url}><a href={s.url} rel="noopener" target="_blank" className="inline-block py-1 underline underline-offset-4">{s.label}</a></li>)}</ul>
          </aside>
        )}
      </article>

      <section className="sky px-4 py-14 text-center text-cream lg:py-20">
        <h2 data-rise="" className="t2 mx-auto max-w-2xl">Want us to do this with you?</h2>
        <p data-rise="" className="mx-auto mt-4 max-w-lg text-lg">{service.work}</p>
        <div data-rise="" className="mt-7 flex flex-wrap justify-center gap-3">
          <BookButton look="light" />
          <Link href={`/services#${service.id}`} className="inline-grid min-h-12 place-items-center rounded-xl border border-cream px-5 font-medium transition-colors hover:bg-cream hover:text-navy">See {service.name}</Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <h2 className="t3">Read next</h2>
        <div className="mt-8 grid gap-10 md:grid-cols-2">
          {more.map(p => (
            <article key={p.slug} data-rise="" className="group relative border-t border-navy/15 pt-5">
              <h3 className="t4"><Link href={`/blog/${p.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{p.title}</Link></h3>
              <p className="mt-2 text-lg text-navy/80">{p.summary}</p>
              <Byline post={p} className="mt-4" />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
