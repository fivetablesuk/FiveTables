import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getMemberSession } from "@/lib/auth";

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        const session = await getMemberSession();
        if (!session || session.status !== "approved") {
          throw new Error("Not authenticated");
        }

        let purpose = "profile";
        try {
          if (clientPayload) {
            purpose = (JSON.parse(clientPayload) as { purpose?: string })
              .purpose || "profile";
          }
        } catch {
          purpose = "profile";
        }

        if (purpose === "past-seating" && session.role !== "admin") {
          throw new Error("Only admins can upload past seating media");
        }

        return {
          access: "public",
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "video/mp4",
            "video/webm",
            "video/quicktime",
          ],
          addRandomSuffix: true,
          maximumSizeInBytes: 50 * 1024 * 1024,
          tokenPayload: JSON.stringify({
            memberId: session.id,
            purpose,
          }),
        };
      },
      onUploadCompleted: async () => {
        // Client saves URL into our DB after upload.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 },
    );
  }
}
