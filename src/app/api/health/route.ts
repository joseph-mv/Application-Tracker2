import { sql } from "drizzle-orm";

import { db } from "@/lib/db";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ok", db: "up" }, { headers });
  } catch {
    return Response.json({ status: "degraded", db: "down" }, { status: 503, headers });
  }
}
