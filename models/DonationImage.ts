import "server-only";

import { model, models, Schema } from "mongoose";

const donationImageSchema = new Schema(
  {
    contentType: { type: String, enum: ["image/jpeg", "image/png", "image/webp"], required: true },
    data: { type: Buffer, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

const DonationImage = models.DonationImage || model("DonationImage", donationImageSchema);

export default DonationImage;
