import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { guestbookEntries } from "@db/schema";
import { desc } from "drizzle-orm";

export const guestbookRouter = createRouter({
  create: publicQuery
    .input(
      z.object({
        name: z.string().trim().min(1).max(255),
        email: z.string().trim().email().max(320),
        message: z.string().trim().min(1).max(2_000),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.insert(guestbookEntries).values({
        name: input.name,
        email: input.email,
        message: input.message,
      });
      return { success: true };
    }),

  list: publicQuery.query(async () => {
    const db = getDb();
    return db
      .select()
      .from(guestbookEntries)
      .orderBy(desc(guestbookEntries.createdAt))
      .limit(50);
  }),
});
