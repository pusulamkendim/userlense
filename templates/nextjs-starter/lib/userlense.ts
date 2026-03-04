import { createUserlenseClient } from "@userlense/client";

// TODO: Set NEXT_PUBLIC_API_URL in your .env.local
export const authClient = createUserlenseClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001",
});
