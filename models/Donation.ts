import "server-only";

import { model, models, Schema, type InferSchemaType } from "mongoose";

export const DONATION_UNITS = ["meals", "servings", "packages", "boxes", "kg"] as const;
export const DONATION_STATUSES = ["available", "claimed", "picked_up", "delivered", "cancelled"] as const;

const donationStatusEventSchema = new Schema(
  {
    status: { type: String, enum: DONATION_STATUSES, required: true },
    changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    changedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
);

const donationSchema = new Schema(
  {
    donorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    volunteerId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    familyRequestId: { type: Schema.Types.ObjectId, ref: "FamilyFoodRequest", default: null, index: true },
    foodName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    quantity: { type: Number, required: true, min: 1, max: 100_000 },
    unit: { type: String, enum: DONATION_UNITS, required: true },
    imageUrl: { type: String, required: true, maxlength: 2048 },
    imagePublicId: { type: String, required: true, maxlength: 255 },
    location: {
      address: { type: String, required: true, trim: true, maxlength: 200 },
      area: { type: String, required: true, trim: true, maxlength: 100 },
      city: { type: String, required: true, trim: true, maxlength: 100 },
    },
    pickupStartsAt: { type: Date, required: true },
    pickupEndsAt: { type: Date, required: true },
    status: { type: String, enum: DONATION_STATUSES, default: "available", required: true, index: true },
    statusHistory: { type: [donationStatusEventSchema], default: [] },
    claimedAt: { type: Date, default: null },
    pickedUpAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
  },
  { timestamps: true },
);

donationSchema.index({ status: 1, pickupStartsAt: 1 });
donationSchema.index({ volunteerId: 1, status: 1, createdAt: -1 });

export type DonationRecord = InferSchemaType<typeof donationSchema>;
const Donation = models.Donation || model("Donation", donationSchema);

export default Donation;
