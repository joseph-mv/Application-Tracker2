import { EmailInUseError, createUser, signupSchema } from "@/features/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ errors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  try {
    const user = await createUser(parsed.data);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof EmailInUseError) {
      return Response.json({ message: error.message }, { status: 409 });
    }
    throw error;
  }
}
