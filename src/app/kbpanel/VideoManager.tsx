"use client";

import { useEffect, useRef, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, setDoc } from "firebase/firestore";
import { uploadPresigned } from "@vercel/blob/client";
import { db, getFirebaseAuth } from "@/lib/firebase";
import { POSTS } from "@/lib/posts";
import { MAX_VIDEO_MB, VIDEO_TYPES, youtubeId, type Video } from "@/lib/videos";

const VIDEOS_COL = "kb_videos";
const EXT: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
const input = "w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-base bg-white focus:outline-none focus:ring-2 focus:ring-rose-400";

const authHeader = async () => ({ Authorization: `Bearer ${await getFirebaseAuth().currentUser!.getIdToken()}` });

function explain(e: unknown): string {
  const { code, name, message } = e as { code?: string; name?: string; message?: string };
  if (name === "AbortError") return "Upload stopped.";
  if (code === "permission-denied") return "The database refused to save this. Its rules must allow admins to write to kb_videos.";
  return message || "Something went wrong. Please try again.";
}

export default function VideoManager({ showToast }: { showToast: (msg: string) => void }) {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [ready, setReady] = useState<boolean | null>(null);
  const [mode, setMode] = useState<"youtube" | "file">("youtube");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [post, setPost] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [percent, setPercent] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const stop = useRef<AbortController | null>(null);

  useEffect(() => {
    fetch("/api/videos").then(r => r.json()).then(d => setReady(d.ready === true)).catch(() => setReady(false));
    return onSnapshot(
      collection(db, VIDEOS_COL),
      snap => setVideos(snap.docs.map(d => ({ ...(d.data() as Video), id: d.id })).sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
      e => { setVideos([]); setError(explain(e)); },
    );
  }, []);

  const removeFile = async (src: string) => {
    const res = await fetch("/api/videos", { method: "DELETE", headers: { ...(await authHeader()), "Content-Type": "application/json" }, body: JSON.stringify({ src }) });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "The video file could not be deleted.");
  };

  const choose = (f: File | undefined) => {
    setError("");
    if (!f) return;
    if (!VIDEO_TYPES.includes(f.type)) { setError("Choose an MP4, MOV or WebM video."); return; }
    if (f.size > MAX_VIDEO_MB * 1024 * 1024) { setError(`This video is ${Math.round(f.size / 1048576)} MB. The limit is ${MAX_VIDEO_MB} MB, so put it on YouTube and add the link.`); return; }
    setFile(f);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim()) { setError("Give the video a title."); return; }
    const yt = youtubeId(link);
    if (mode === "youtube" && !yt) { setError("Paste a full YouTube link, such as https://youtu.be/…"); return; }
    if (mode === "file" && !file) { setError("Choose a video first."); return; }
    setBusy(true);
    let uploaded = "";
    try {
      const id = crypto.randomUUID();
      if (mode === "file") {
        stop.current = new AbortController();
        setPercent(0);
        const blob = await uploadPresigned(`videos/${id}.${EXT[file!.type]}`, file!, {
          access: "public",
          contentType: file!.type,
          handleUploadUrl: "/api/videos",
          headers: await authHeader(),
          multipart: file!.size > 20 * 1024 * 1024,
          abortSignal: stop.current.signal,
          onUploadProgress: p => setPercent(Math.round(p.percentage)),
        });
        uploaded = blob.url;
      }
      const video: Omit<Video, "id"> = { title: title.trim(), text: text.trim(), kind: mode, src: uploaded || yt!, post, shown: true, createdAt: new Date().toISOString() };
      await setDoc(doc(db, VIDEOS_COL, id), video);
      showToast("Video added. It shows on the site in about a minute.");
      setTitle(""); setText(""); setLink(""); setFile(null); setPost("");
      if (picker.current) picker.current.value = "";
    } catch (err) {
      setError(explain(err));
      // Don't leave a file behind that no page shows
      if (uploaded) await removeFile(uploaded).catch(() => {});
    } finally {
      setBusy(false);
      setPercent(null);
      stop.current = null;
    }
  };

  const toggle = async (v: Video) => {
    try {
      await setDoc(doc(db, VIDEOS_COL, v.id), { shown: !v.shown }, { merge: true });
      showToast(v.shown ? "Video hidden from the site." : "Video is shown on the site.");
    } catch (e) { setError(explain(e)); }
  };

  const remove = async (v: Video) => {
    setAsking(null);
    try {
      if (v.kind === "file") await removeFile(v.src);
      await deleteDoc(doc(db, VIDEOS_COL, v.id));
      showToast("Video deleted.");
    } catch (e) { setError(explain(e)); }
  };

  const tab = (on: boolean) => `min-h-11 flex-1 rounded-xl px-4 text-sm font-semibold transition-colors ${on ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"}`;

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Videos</h1>
        <p className="mt-1 text-sm text-zinc-500">Videos appear on the <a href="/blog" target="_blank" className="underline">blog page</a>, or inside a post you choose.</p>
      </div>

      <form onSubmit={save} className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
        <div role="group" aria-label="Where the video comes from" className="flex gap-2">
          <button type="button" aria-pressed={mode === "youtube"} disabled={busy} onClick={() => { setMode("youtube"); setError(""); }} className={tab(mode === "youtube")}>YouTube link</button>
          <button type="button" aria-pressed={mode === "file"} disabled={busy} onClick={() => { setMode("file"); setError(""); }} className={tab(mode === "file")}>Upload a file</button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            {mode === "youtube" ? (
              <label className="block text-sm font-semibold text-zinc-700">YouTube link
                <input value={link} onChange={e => setLink(e.target.value)} disabled={busy} placeholder="https://youtu.be/…" inputMode="url" className={`mt-1.5 font-normal ${input}`} />
              </label>
            ) : ready === false ? (
              <div className="rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
                <p className="font-semibold">Video storage isn’t connected yet.</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5">
                  <li>Open this project in Vercel and choose Storage.</li>
                  <li>Create a Blob store, set its access to Public, and connect it to this project.</li>
                  <li>Open Deployments and redeploy the newest one.</li>
                </ol>
                <p className="mt-2">YouTube links work without this.</p>
              </div>
            ) : (
              <label className="block text-sm font-semibold text-zinc-700">Video file
                <input ref={picker} type="file" accept={VIDEO_TYPES.join(",")} disabled={busy} onChange={e => choose(e.target.files?.[0])} className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-zinc-300 p-4 text-sm font-normal file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:font-semibold file:text-white" />
                <span className="mt-1.5 block font-normal text-zinc-500">Up to {MAX_VIDEO_MB} MB. MP4 plays in every browser.</span>
              </label>
            )}
          </div>
          <label className="block text-sm font-semibold text-zinc-700">Title
            <input value={title} onChange={e => setTitle(e.target.value)} disabled={busy} maxLength={120} className={`mt-1.5 font-normal ${input}`} />
          </label>
          <label className="block text-sm font-semibold text-zinc-700">Show it in
            <select value={post} onChange={e => setPost(e.target.value)} disabled={busy} className={`mt-1.5 font-normal ${input}`}>
              <option value="">The blog page</option>
              {POSTS.map(p => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-zinc-700 md:col-span-2">Short text under the video (optional)
            <textarea value={text} onChange={e => setText(e.target.value)} disabled={busy} rows={2} maxLength={400} className={`mt-1.5 font-normal ${input}`} />
          </label>
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
        {percent !== null && (
          <div className="mt-4">
            <div role="progressbar" aria-label="Upload" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-zinc-200"><div className="h-full rounded-full bg-rose-500 transition-[width]" style={{ width: `${percent}%` }} /></div>
            <p className="mt-1.5 text-sm text-zinc-600">{percent}% uploaded. Keep this page open.</p>
          </div>
        )}
        <div className="mt-5 flex gap-3">
          <button type="submit" disabled={busy || (mode === "file" && ready !== true)} className="min-h-11 rounded-xl bg-rose-500 px-6 text-sm font-bold text-white transition-colors hover:bg-rose-600 disabled:opacity-50">{busy ? "Adding…" : "Add video"}</button>
          {percent !== null && <button type="button" onClick={() => stop.current?.abort()} className="min-h-11 rounded-xl border border-zinc-300 px-5 text-sm font-semibold text-zinc-600">Stop upload</button>}
        </div>
      </form>

      <section className="rounded-2xl border border-zinc-200 bg-white">
        <h2 className="border-b border-zinc-100 px-5 py-4 font-bold text-zinc-900">Your videos</h2>
        {videos === null ? <p className="p-5 text-sm text-zinc-500">Loading…</p> : videos.length === 0 ? <p className="p-5 text-sm text-zinc-500">No videos yet. Add the first one above.</p> : (
          <ul className="divide-y divide-zinc-100">
            {videos.map(v => (
              <li key={v.id} className="flex flex-wrap items-center gap-4 p-4 sm:px-5">
                <div className="aspect-video w-32 flex-none overflow-hidden rounded-lg bg-zinc-900">
                  {v.kind === "youtube"
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={`https://i.ytimg.com/vi/${v.src}/mqdefault.jpg`} alt="" className="h-full w-full object-cover" />
                    : <video src={`${v.src}#t=0.1`} preload="metadata" muted playsInline className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-40 flex-1">
                  <p className="font-semibold text-zinc-900">{v.title}</p>
                  <p className="text-sm text-zinc-500">{POSTS.find(p => p.slug === v.post)?.title ?? "Blog page"}{v.shown ? "" : ", hidden"}</p>
                </div>
                {asking === v.id ? (
                  <div className="flex gap-2">
                    <button onClick={() => remove(v)} className="min-h-11 rounded-xl bg-red-500 px-4 text-sm font-bold text-white">Delete for good</button>
                    <button onClick={() => setAsking(null)} className="min-h-11 rounded-xl border border-zinc-300 px-4 text-sm font-semibold text-zinc-600">Keep</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => toggle(v)} className="min-h-11 rounded-xl border border-zinc-300 px-4 text-sm font-semibold text-zinc-600 hover:bg-zinc-50">{v.shown ? "Hide" : "Show"}</button>
                    <button onClick={() => setAsking(v.id)} className="min-h-11 rounded-xl border border-zinc-300 px-4 text-sm font-semibold text-red-600 hover:bg-red-50">Delete</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
