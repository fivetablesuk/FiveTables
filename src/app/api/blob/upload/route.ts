import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getMemberSession } from "@/lib/auth";

const ALLOWED_CONTENT_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
  "video/mpeg",
  "video/x-msvideo",
  "video/avi",
];

export async function POST(request: Request): Promise<NextResponse> {
  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      throw new Error(
        "BLOB_READ_WRITE_TOKEN is missing on the server. Add it in Vercel → Settings → Environment Variables (Production) and redeploy.",
      );
    }

    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        const session = await getMemberSession();
        if (!session || session.status !== "approved") {
          throw new Error("Not authenticated. Sign in again and retry.");
        }

        let purpose = "profile";
        try {
          if (clientPayload) {
            purpose =
              (JSON.parse(clientPayload) as { purpose?: string }).purpose ||
              "profile";
          }
        } catch {
          purpose = "profile";
        }

        if (
          (purpose === "past-seating" || purpose === "experience") &&
          session.role !== "admin"
        ) {
          throw new Error("Only admins can upload gallery or experience media.");
        }

        return {
          allowedContentTypes: ALLOWED_CONTENT_TYPES,
          addRandomSuffix: true,
          // Photos + long videos (multipart on the client)
          maximumSizeInBytes: 500 * 1024 * 1024,
          tokenPayload: JSON.stringify({
            memberId: session.id,
            purpose,
          }),
        };
      },
      onUploadCompleted: async () => {
        // Client persists the URL into our DB after upload.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    const message = (error as Error).message || "Upload authorization failed.";
    console.error("[blob/upload]", message);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
