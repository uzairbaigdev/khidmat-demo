import "server-only";

import { model, models, Schema, type InferSchemaType } from "mongoose";

export const USER_ROLES = ["donor", "volunteer", "family", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];
export const PUBLIC_USER_ROLES = ["donor", "volunteer", "family"] as const;
export type PublicUserRole = (typeof PUBLIC_USER_ROLES)[number];

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, required: true },
    isActive: { type: Boolean, default: true, required: true, index: true },
    lastGeminiMatchAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type UserRecord = InferSchemaType<typeof userSchema>;
const User = models.User || model("User", userSchema);

export default User;

