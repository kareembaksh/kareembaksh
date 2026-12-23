import { del, issueSignedToken } from "@vercel/blob";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { SITE } from "@/lib/site";
import { isVideoFile, MAX_VIDEO_MB, VIDEO_TYPES } from "@/lib/videos";

const storageReady = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

/** Checks the Firebase sign-in on the server and that its email is on the KB Panel's admin list. */
async function isAdmin(request: Request): Promise<boolean> {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return false;
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  try {
    const account = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: SITE.url },
      body: JSON.stringify({ idToken: token }),
      cache: "no-store",
    });
    if (!account.ok) return false;
    const user = (await account.json()).users?.[0];
    if (!user?.email || user.disabled) return false;
    const list = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/kb_admins/whitelist`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!list.ok) return false;
    const emails: { stringValue?: string }[] = (await list.json()).fields?.emails?.arrayValue?.values ?? [];
    return emails.some(e => e.stringValue?.toLowerCase() === user.email.toLowerCase());
  } catch {
    return false;
  }
}

/** Tells the panel whether video storage has been connected in Vercel. */
export async function GET() {
  return NextResponse.json({ ready: storageReady() }, { headers: { "Cache-Control": "no-store" } });
}

/** Gives the admin's browser a one-hour address to send one video to. The file doesn't pass through this server. */
export async function POST(request: Request) {
  if (!(await isAdmin(request))) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (!storageReady()) return NextResponse.json({ error: "Video storage is not connected" }, { status: 503 });
  try {
    const body = (await request.json()) as HandleUploadPresignedBody;
    // No upload-completed calls are requested, so nothing else is expected here
    if (body.type !== "blob.generate-presigned-url") return NextResponse.json({ error: "Unexpected request" }, { status: 400 });
    const limits = { allowedContentTypes: VIDEO_TYPES, maximumSizeInBytes: MAX_VIDEO_MB * 1024 * 1024 };
    const result = await handleUploadPresigned({
      body,
      request,
      // The SDK insists on a key even though it only uses it for those calls
      webhookPublicKey: process.env.BLOB_WEBHOOK_PUBLIC_KEY || "not-used",
      getSignedToken: async pathname => {
        if (!/^videos\/[\w-]+\.(mp4|webm|mov)$/.test(pathname)) throw new Error("Unexpected file name");
        return { token: await issueSignedToken({ pathname, operations: ["put"], ...limits }), urlOptions: { ...limits, allowOverwrite: false } };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdmin(request))) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const src = String((await request.json().catch(() => ({}))).src ?? "");
  if (!isVideoFile(src)) return NextResponse.json({ error: "Not a video from this site" }, { status: 400 });
  try {
    await del(src);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
