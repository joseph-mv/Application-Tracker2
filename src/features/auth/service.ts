import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

import { hashPassword, verifyPassword } from "./password";
import type { LoginInput, SignupInput } from "./schemas";

export class EmailInUseError extends Error {
  constructor(email: string) {
    super(`A user with email "${email}" already exists.`);
    this.name = "EmailInUseError";
  }
}

export interface SafeUser {
  id: number;
  name: string;
  email: string;
}

function toSafeUser(user: { id: number; name: string; email: string }): SafeUser {
  return { id: user.id, name: user.name, email: user.email };
}

export async function createUser(input: SignupInput): Promise<SafeUser> {
  const existing = await db.query.users.findFirst({
    where: eq(users.email, input.email),
    columns: { id: true },
  });

  if (existing) {
    throw new EmailInUseError(input.email);
  }

  const hashed_password = await hashPassword(input.password);

  const [created] = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email,
      hashed_password,
    })
    .returning({ id: users.id, name: users.name, email: users.email });

  if (!created) {
    throw new Error("Failed to create user.");
  }

  return toSafeUser(created);
}

// Precomputed so a lookup for a non-existent email still pays the cost of a
// verify call, instead of returning immediately and leaking timing info.
const DUMMY_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$N32OvDu6AB3BneLNBPbuiw$09GX8IbN/lvFo49NC46ycN+MNPtruD5ZwQl1sJkmE3o";

export async function verifyCredentials(input: LoginInput): Promise<SafeUser | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.email, input.email),
  });

  const isValid = await verifyPassword(user?.hashed_password ?? DUMMY_HASH, input.password);

  if (!user || !isValid) {
    return null;
  }

  return toSafeUser(user);
}
