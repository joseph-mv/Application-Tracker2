import "server-only";

import { hash, verify } from "@node-rs/argon2";

// `Algorithm.Argon2id` is a const enum, which `isolatedModules` (required by
// Next.js's per-file transpilation) won't allow importing as a value.
const ARGON2ID = 2;

const HASH_OPTIONS = {
  algorithm: ARGON2ID,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

export function hashPassword(password: string): Promise<string> {
  return hash(password, HASH_OPTIONS);
}

export function verifyPassword(hashedPassword: string, password: string): Promise<boolean> {
  return verify(hashedPassword, password);
}
