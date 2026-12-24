import "server-only";

import { model, models, Schema, type InferSchemaType } from "mongoose";

export const MEDICAL_SUPPORT_TYPES = ["consultation", "medicines", "tests", "mobility", "other"] as const;
export const MEDICAL_REQUEST_URGENCIES = ["standard", "urgent"] as const;
export const MEDICAL_REQUEST_STATUSES = ["pending", "reviewing", "approved", "fulfilled", "declined", "cancelled"] as const;

const medicalAssistanceRequestSchema = new Schema(
  {
    familyId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    supportType: { type: String, enum: MEDICAL_SUPPORT_TYPES, required: true },
    summary: { type: String, required: true, trim: true, minlength: 10, maxlength: 800 },
    urgency: { type: String, enum: MEDICAL_REQUEST_URGENCIES, required: true, default: "standard" },
    location: {
      area: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
      city: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    },
    contactPhone: { type: String, required: true, trim: true, minlength: 7, maxlength: 25 },
    coordinationNotes: { type: String, trim: true, maxlength: 500, default: "" },
    status: { type: String, enum: MEDICAL_REQUEST_STATUSES, default: "pending", required: true, index: true },
  },
  { timestamps: true },
);

medicalAssistanceRequestSchema.index({ familyId: 1, createdAt: -1 });

export type MedicalAssistanceRequestRecord = InferSchemaType<typeof medicalAssistanceRequestSchema>;
const MedicalAssistanceRequest = models.MedicalAssistanceRequest || model("MedicalAssistanceRequest", medicalAssistanceRequestSchema);

export default MedicalAssistanceRequest;
