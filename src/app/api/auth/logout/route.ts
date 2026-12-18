import { clearSession } from "@/features/auth";
import { apiSuccess, withErrorHandling } from "@/lib/api-response";

export const POST = withErrorHandling(async () => {
  await clearSession();

  return apiSuccess({ loggedOut: true }, { status: 200 });
});
