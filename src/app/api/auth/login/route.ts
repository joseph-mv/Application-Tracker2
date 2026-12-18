import { loginSchema, verifyCredentials } from "@/features/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ errors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const user = await verifyCredentials(parsed.data);

  if (!user) {
    return Response.json({ message: "Invalid email or password." }, { status: 401 });
  }

  return Response.json({ user }, { status: 200 });
}
