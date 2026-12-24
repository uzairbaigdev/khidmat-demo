# KHIDMAT â€” Food and Welfare

KHIDMAT is a platform concept for connecting food donors, volunteers, and families seeking food or medical assistance.

## Project structure

```text
app/                  Next.js routes, layouts, and route handlers
components/layout/    Shared application layout pieces
components/providers/ Client-side providers such as Framer Motion
components/ui/        Reusable buttons, fields, cards, and headings
data/                 Shared static data and configuration
hooks/                Reusable React hooks
lib/                  Server utilities, including the MongoDB connection
models/               Mongoose data models
public/images/        Optimized, public image assets
types/                Shared TypeScript types
```

## Development

```bash
npm install
npm run dev
```

The app uses Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, and Mongoose. Copy `.env.example` to `.env.local` and provide `MONGODB_URI` before using MongoDB-backed features. Donation photo uploads also require the three Cloudinary credentials shown in `.env.example`. Optional Gemini match assistance uses the server-only `GEMINI_API_KEY` and `GEMINI_MODEL`; a family member must check the consent box before a limited set of matching details is sent to Google. No names, phone numbers, street addresses, or medical details are sent.

## Authentication roles

Public registration supports donors, volunteers, and families. Admin accounts cannot be created from the registration form. To create or promote an administrator, set `KHIDMAT_ADMIN_NAME`, `KHIDMAT_ADMIN_EMAIL`, and `KHIDMAT_ADMIN_PASSWORD` in the process environment and run `node scripts/create-admin.mjs`. The script reads `MONGODB_URI` from `.env.local` and never prints credentials.

Signed-in users receive separate `/dashboard/donor`, `/dashboard/volunteer`, `/dashboard/family`, or `/dashboard/admin` workspaces. Each page checks the signed session and required role on the server. The `authorizeRoles()` helper is available for protecting future role-specific API handlers.

For production, configure `MONGODB_URI` and a unique random `SESSION_SECRET` of at least 32 characters in the hosting provider's environment settings.

```bash
npm run lint
npm run build
```

