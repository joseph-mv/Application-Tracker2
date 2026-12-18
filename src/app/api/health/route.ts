import { sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/api-response";

export const GET = withErrorHandling(async () => {
  const headers = { "Cache-Control": "no-store" };
  try {
    await db.execute(sql`select 1`);
    return apiSuccess({ status: "ok", db: "up" }, { headers });
  } catch {
    return apiError("SERVICE_UNAVAILABLE", "Database is unreachable.", { status: 503, headers });
  }
});
