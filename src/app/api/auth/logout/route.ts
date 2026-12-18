import { clearSession } from "@/features/auth";
import { apiSuccess } from "@/lib/api-response";

export async function POST() {
  await clearSession();

  return apiSuccess({ loggedOut: true }, { status: 200 });
}
