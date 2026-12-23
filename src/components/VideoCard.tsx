import type { Video } from "@/lib/videos";

export default function VideoCard({ video: v }: { video: Video }) {
  return (
    <figure>
      <div className="grid aspect-video place-items-center overflow-hidden rounded-3xl bg-navy">
        {v.kind === "youtube"
          ? <iframe src={`https://www.youtube-nocookie.com/embed/${v.src}`} title={v.title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="h-full w-full" />
          : <video src={`${v.src}#t=0.1`} controls playsInline preload="metadata" aria-label={v.title} className="h-full w-full" />}
      </div>
      <figcaption className="mt-4">
        <p className="text-xl font-medium">{v.title}</p>
        {v.text && <p className="mt-1 text-lg text-navy/80">{v.text}</p>}
      </figcaption>
    </figure>
  );
}
