import Image from "next/image";
import { postAuthor, postDate, postMinutes, type Post } from "@/lib/posts";
import KbMark from "./KbMark";

/** Who wrote a post: round picture, name, date and minutes to read */
export default function Byline({ post, className = "mt-5" }: { post: Post; className?: string }) {
  const a = postAuthor(post);
  return (
    <div className={`flex items-center gap-3 text-left text-base leading-snug ${className}`}>
      {a.photo
        ? <Image src={a.photo} width={48} height={48} alt="" className="h-12 w-12 flex-none rounded-full object-cover" />
        : <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-[#102a43]"><KbMark className="h-9 w-9" /></span>}
      <div>
        <p><span className="sr-only">Written by </span><span className="font-medium">{a.name}</span>{a.role && <span className="text-navy/75">, {a.role}</span>}</p>
        <p className="mt-0.5 text-navy/75"><time dateTime={post.date}>{postDate(post.date)}</time>, {postMinutes(post)} min read</p>
      </div>
    </div>
  );
}
