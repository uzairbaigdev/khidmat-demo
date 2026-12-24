import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";
import { authorizeRoles } from "@/lib/auth/currentUser";
import { readRequestBytes } from "@/lib/http/requestBody";
import { connectToDatabase } from "@/lib/mongodb";
import DonationImage from "@/models/DonationImage";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_MULTIPART_BYTES = MAX_IMAGE_BYTES + 64 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function getCloudinaryClient() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return cloudinary;
}

function sniffImageType(buffer: Buffer): string | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  const access = await authorizeRoles(["donor", "admin"]);
  if (!access.authorized) return NextResponse.json({ error: "Only donors and admins can upload donation images." }, { status: access.status });
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data;")) return NextResponse.json({ error: "Upload the image as multipart form data." }, { status: 415 });

  const rawBody = await readRequestBytes(request, MAX_MULTIPART_BYTES);
  if (!rawBody.ok) return NextResponse.json({ error: rawBody.error }, { status: rawBody.status });
  let formData: FormData;
  try {
    const boundedRequest = new Request(request.url, { method: "POST", headers: request.headers, body: Buffer.from(rawBody.value) });
    formData = await boundedRequest.formData();
  } catch {
    return NextResponse.json({ error: "Could not read the uploaded image." }, { status: 400 });
  }

  const entries = [...formData.entries()];
  const image = formData.get("image");
  if (entries.length !== 1 || !(image instanceof File) || image.size === 0) return NextResponse.json({ error: "Choose one image to upload." }, { status: 400 });
  if (image.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "Choose an image smaller than 4 MB." }, { status: 413 });
  if (!ALLOWED_IMAGE_TYPES.has(image.type)) return NextResponse.json({ error: "Use a JPG, PNG, or WebP image." }, { status: 415 });

  const buffer = Buffer.from(await image.arrayBuffer());
  if (sniffImageType(buffer) !== image.type) return NextResponse.json({ error: "The file contents don’t match the selected image type." }, { status: 415 });
  const client = getCloudinaryClient();
  if (!client) {
    try {
      await connectToDatabase();
      const storedImage = await DonationImage.create({ contentType: image.type, data: buffer, uploadedBy: access.user.id });
      const imageId = String(storedImage._id);
      return NextResponse.json({ imageUrl: `/api/donations/image/${imageId}`, imagePublicId: `khidmat/donations/${imageId}` });
    } catch {
      return NextResponse.json({ error: "The image could not be saved. Please try again." }, { status: 503 });
    }
  }

  try {
    const uploaded = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      client.uploader.upload_stream({
        folder: "khidmat/donations",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [{ width: 1600, height: 1600, crop: "limit" }, { quality: "auto:good", fetch_format: "auto" }],
      }, (error, result) => {
        if (error || !result) reject(error ?? new Error("Upload failed"));
        else resolve({ secure_url: result.secure_url, public_id: result.public_id });
      }).end(buffer);
    });
    return NextResponse.json({ imageUrl: uploaded.secure_url, imagePublicId: uploaded.public_id });
  } catch {
    return NextResponse.json({ error: "The image upload failed. Please try again." }, { status: 502 });
  }
}
