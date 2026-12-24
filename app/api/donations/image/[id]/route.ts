import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import DonationImage from "@/models/DonationImage";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) return new Response("Image not found.", { status: 404 });

  try {
    await connectToDatabase();
    const image = await DonationImage.findById(id).select("contentType data");
    if (!image) return new Response("Image not found.", { status: 404 });

    const imageBytes = Buffer.from(image.data);
    return new Response(new Uint8Array(imageBytes.buffer, imageBytes.byteOffset, imageBytes.byteLength), {
      headers: {
        "Content-Type": image.contentType,
        "Content-Length": String(imageBytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Image is temporarily unavailable.", { status: 503 });
  }
}
