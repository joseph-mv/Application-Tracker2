import { apiRequest } from "@/lib/api";

import type { LoginInput, SignupInput } from "./schemas";
import type { SafeUser } from "./service";

export async function signup(input: SignupInput): Promise<SafeUser> {
  return apiRequest<{ user: SafeUser }>("/api/auth/signup", {
    method: "POST",
    body: input,
  }).then((data) => data.user);
}

export async function login(input: LoginInput): Promise<SafeUser> {
  return apiRequest<{ user: SafeUser }>("/api/auth/login", {
    method: "POST",
    body: input,
  }).then((data) => data.user);
}

export async function logout(): Promise<void> {
  return apiRequest<{ loggedOut: boolean }>("/api/auth/logout", { method: "POST" }).then(
    () => undefined,
  );
}
