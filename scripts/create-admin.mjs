import fs from "node:fs";
import mongoose from "mongoose";
import { hash } from "bcryptjs";

function loadLocalEnvironment() {
  if (!fs.existsSync(".env.local")) return;
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const separator = line.indexOf("=");
    if (separator < 1 || line.trimStart().startsWith("#")) continue;
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}

loadLocalEnvironment();

const { MONGODB_URI, KHIDMAT_ADMIN_NAME, KHIDMAT_ADMIN_EMAIL, KHIDMAT_ADMIN_PASSWORD } = process.env;
if (!MONGODB_URI || !KHIDMAT_ADMIN_NAME || !KHIDMAT_ADMIN_EMAIL || !KHIDMAT_ADMIN_PASSWORD) {
  console.error("Set KHIDMAT_ADMIN_NAME, KHIDMAT_ADMIN_EMAIL, and KHIDMAT_ADMIN_PASSWORD in the process environment, then retry.");
  process.exit(1);
}

const email = KHIDMAT_ADMIN_EMAIL.trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("KHIDMAT_ADMIN_EMAIL must be a valid email address.");
if (KHIDMAT_ADMIN_NAME.trim().length < 2 || KHIDMAT_ADMIN_NAME.trim().length > 80) throw new Error("KHIDMAT_ADMIN_NAME must contain 2–80 characters.");
if (Buffer.byteLength(KHIDMAT_ADMIN_PASSWORD, "utf8") < 8 || Buffer.byteLength(KHIDMAT_ADMIN_PASSWORD, "utf8") > 72) throw new Error("KHIDMAT_ADMIN_PASSWORD must contain 8–72 UTF-8 bytes.");

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["donor", "volunteer", "family", "admin"], required: true },
}, { timestamps: true });
const User = mongoose.models.User || mongoose.model("User", schema);

try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
  await User.updateOne(
    { email },
    { $set: { name: KHIDMAT_ADMIN_NAME.trim(), email, passwordHash: await hash(KHIDMAT_ADMIN_PASSWORD, 12), role: "admin" } },
    { upsert: true, runValidators: true },
  );
  console.log("KHIDMAT admin account provisioned. No credentials were printed.");
} finally {
  await mongoose.disconnect();
}
