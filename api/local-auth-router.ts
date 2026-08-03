import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { localUsers } from "@db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import * as jose from "jose";
import { env } from "./lib/env";
import { TRPCError } from "@trpc/server";

function getJwtSecret() {
  if (!env.appSecret) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Local authentication is not configured",
    });
  }
  return new TextEncoder().encode(env.appSecret);
}

async function signLocalToken(userId: number, role: string): Promise<string> {
  return new jose.SignJWT({ userId, role, type: "local" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function verifyLocalToken(token: string) {
  if (!env.appSecret) return null;

  try {
    const { payload } = await jose.jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      clockTolerance: 60,
    });
    if (
      typeof payload.userId !== "number" ||
      typeof payload.role !== "string" ||
      payload.type !== "local"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role,
      type: payload.type,
    };
  } catch {
    return null;
  }
}

export const localAuthRouter = createRouter({
  register: publicQuery
    .input(
      z.object({
        username: z
          .string()
          .trim()
          .min(3)
          .max(64)
          .regex(/^[a-zA-Z0-9_.-]+$/),
        password: z.string().min(6).max(72),
        displayName: z.string().trim().min(1).max(255).optional(),
        email: z.string().trim().email().max(320).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db.select().from(localUsers).where(eq(localUsers.username, input.username)).limit(1);
      if (existing.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Username already exists",
        });
      }
      const passwordHash = await bcrypt.hash(input.password, 12);
      const result = await db.insert(localUsers).values({
        username: input.username,
        displayName: input.displayName || input.username,
        email: input.email || null,
        passwordHash,
      });
      return { success: true, userId: Number(result[0].insertId) };
    }),

  login: publicQuery
    .input(
      z.object({
        username: z.string().trim().min(1).max(64),
        password: z.string().min(1).max(72),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const users = await db.select().from(localUsers).where(eq(localUsers.username, input.username)).limit(1);
      if (users.length === 0) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid username or password",
        });
      }
      const user = users[0];
      const valid = await bcrypt.compare(input.password, user.passwordHash);
      if (!valid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid username or password",
        });
      }
      const token = await signLocalToken(user.id, user.role);
      return { token, user: { id: user.id, username: user.username, displayName: user.displayName, name: user.displayName || user.username, role: user.role } };
    }),

  me: publicQuery.query(async ({ ctx }) => {
    const token = ctx.req.headers.get("x-local-auth-token");
    if (!token) return null;
    const claim = await verifyLocalToken(token);
    if (!claim) return null;
    const db = getDb();
    const users = await db.select().from(localUsers).where(eq(localUsers.id, claim.userId)).limit(1);
    if (users.length === 0) return null;
    const user = users[0];
    return { id: user.id, username: user.username, displayName: user.displayName, name: user.displayName || user.username, role: user.role };
  }),
});
