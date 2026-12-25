import type { Metadata } from "next";
import Link from "next/link";
import Cover from "@/components/Cover";
import Letters from "@/components/Letters";
import VideoCard from "@/components/VideoCard";
import { POSTS, postDate, postMinutes } from "@/lib/posts";
import { loadVideos } from "@/lib/videos";

export const metadata: Metadata = {
  title: "Blog",
  description: "Practical guides for ecommerce sellers: LLC setup, wholesale approval, listings, ads and account problems.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const videos = (await loadVideos()).filter(v => !v.post || !POSTS.some(p => p.slug === v.post));
  const [first, ...rest] = POSTS;
  return (
    <main>
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-28 lg:pt-20">
        <h1 className="letters-now t1 max-w-3xl max-lg:mx-auto max-lg:text-center"><Letters>Guides for online sellers</Letters></h1>
        <p className="rise-1 mt-5 max-w-lg text-lg text-navy/80 max-lg:mx-auto max-lg:text-center">Short, practical answers to the problems sellers bring to us.</p>

        <article className="group rise-2 relative mt-12 grid items-center gap-6 lg:grid-cols-2 lg:gap-14">
          <Cover id={first.service} className="lift h-72 lg:h-96" />
          <div>
            <h2 className="t2"><Link href={`/blog/${first.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{first.title}</Link></h2>
            <p className="mt-4 max-w-lg text-lg text-navy/80">{first.summary}</p>
            <p className="mt-4 text-navy/70">{postDate(first.date)}, {postMinutes(first)} min read</p>
          </div>
        </article>

        <div className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2">
          {rest.map(p => (
            <article key={p.slug} data-rise="" className="group relative">
              <Cover id={p.service} className="lift h-64" />
              <h2 className="t3 mt-5"><Link href={`/blog/${p.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{p.title}</Link></h2>
              <p className="mt-3 text-lg text-navy/80">{p.summary}</p>
              <p className="mt-3 text-navy/70">{postDate(p.date)}, {postMinutes(p)} min read</p>
            </article>
          ))}
        </div>
      </div>

      {videos.length > 0 && (
        <section id="videos" className="scroll-mt-18 bg-paper py-16 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 data-rise="" data-letters="" className="t2"><Letters>Videos</Letters></h2>
            <div className={`mt-10 grid gap-10 ${videos.length > 1 ? "md:grid-cols-2" : "max-w-4xl"}`}>{videos.map(v => <VideoCard key={v.id} video={v} />)}</div>
          </div>
        </section>
      )}
    </main>
  );
}
