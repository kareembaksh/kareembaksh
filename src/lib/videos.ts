/** Videos added in the KB Panel. Stored in Firestore, files in Vercel Blob. */
export interface Video {
  id: string;
  title: string;
  text: string;
  kind: "file" | "youtube";
  /** Blob address for a file, the 11-character id for YouTube */
  src: string;
  /** Slug of the blog post it belongs to, or "" for the blog page */
  post: string;
  shown: boolean;
  createdAt: string;
}

export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
export const MAX_VIDEO_MB = 200;

export function youtubeId(link: string): string | null {
  const m = link.trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/);
  return m ? m[1] : null;
}

/** Only files from our own kind of storage may play on the site. */
export function isVideoFile(src: string): boolean {
  try {
    const u = new URL(src);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com") && u.pathname.startsWith("/videos/");
  } catch {
    return false;
  }
}

type Field = { stringValue?: string; booleanValue?: boolean };

/** Read on the server, refreshed at most once a minute. If Firestore can't be reached, the blog simply has no videos. */
export async function loadVideos(): Promise<Video[]> {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/kb_videos?pageSize=300&key=${key}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const data: { documents?: { name: string; fields: Record<string, Field> }[] } = await res.json();
    return (data.documents ?? [])
      .map(d => {
        const s = (k: string) => d.fields[k]?.stringValue ?? "";
        return { id: d.name.split("/").pop()!, title: s("title"), text: s("text"), kind: s("kind") as Video["kind"], src: s("src"), post: s("post"), shown: d.fields.shown?.booleanValue === true, createdAt: s("createdAt") };
      })
      .filter(v => v.shown && v.title && (v.kind === "youtube" ? /^[\w-]{11}$/.test(v.src) : v.kind === "file" && isVideoFile(v.src)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}
