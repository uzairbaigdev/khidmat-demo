import "server-only";

import { model, models, Schema, type InferSchemaType } from "mongoose";

export const FOOD_REQUEST_URGENCIES = ["standard", "urgent"] as const;
export const FOOD_REQUEST_STATUSES = ["pending", "reviewing", "approved", "fulfilled", "declined", "cancelled"] as const;

const familyFoodRequestSchema = new Schema(
  {
    familyId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    householdSize: { type: Number, required: true, min: 1, max: 30 },
    mealsRequested: { type: Number, required: true, min: 1, max: 500 },
    urgency: { type: String, enum: FOOD_REQUEST_URGENCIES, required: true, default: "standard" },
    location: {
      area: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
      city: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    },
    deliveryAddress: { type: String, required: true, trim: true, minlength: 5, maxlength: 200 },
    contactPhone: { type: String, required: true, trim: true, minlength: 7, maxlength: 25 },
    deliveryDonationId: { type: Schema.Types.ObjectId, ref: "Donation", default: null, index: true },
    dietaryNotes: { type: String, trim: true, maxlength: 500, default: "" },
    notes: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: FOOD_REQUEST_STATUSES, default: "pending", required: true, index: true },
  },
  { timestamps: true },
);

familyFoodRequestSchema.index({ familyId: 1, createdAt: -1 });

export type FamilyFoodRequestRecord = InferSchemaType<typeof familyFoodRequestSchema>;
const FamilyFoodRequest = models.FamilyFoodRequest || model("FamilyFoodRequest", familyFoodRequestSchema);

export default FamilyFoodRequest;
