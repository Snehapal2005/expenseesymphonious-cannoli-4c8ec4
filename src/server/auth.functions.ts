import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { db } from '../../db/index.js';
import { users } from '../../db/schema.js';
import { eq } from 'drizzle-orm';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'expense-tracker-dev-secret-change-in-prod'
);

export async function signToken(payload: { userId: number; username: string; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { userId: number; username: string; email: string };
  } catch {
    return null;
  }
}

export const registerUser = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      username: z.string().min(3).max(30),
      email: z.string().email(),
      password: z.string().min(6),
    })
  )
  .handler(async ({ data }) => {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existing.length > 0) {
      throw new Error('Email already registered');
    }

    const usernameExists = await db
      .select()
      .from(users)
      .where(eq(users.username, data.username))
      .limit(1);

    if (usernameExists.length > 0) {
      throw new Error('Username already taken');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const [user] = await db
      .insert(users)
      .values({ username: data.username, email: data.email, passwordHash })
      .returning();

    const token = await signToken({ userId: user.id, username: user.username, email: user.email });
    return { token, user: { id: user.id, username: user.username, email: user.email } };
  });

export const loginUser = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      email: z.string().email(),
      password: z.string().min(1),
    })
  )
  .handler(async ({ data }) => {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (!user) throw new Error('Invalid email or password');

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) throw new Error('Invalid email or password');

    const token = await signToken({ userId: user.id, username: user.username, email: user.email });
    return { token, user: { id: user.id, username: user.username, email: user.email } };
  });
