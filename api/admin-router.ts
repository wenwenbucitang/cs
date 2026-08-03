import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { users, localUsers, contacts, guestbookEntries, chatMessages } from "@db/schema";
import { sql } from "drizzle-orm";

export const adminRouter = createRouter({
  stats: adminQuery.query(async () => {
    const db = getDb();
    const [
      [userCount],
      [localUserCount],
      [contactCount],
      [guestbookCount],
      [chatCount],
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(users),
      db.select({ count: sql<number>`count(*)` }).from(localUsers),
      db.select({ count: sql<number>`count(*)` }).from(contacts),
      db.select({ count: sql<number>`count(*)` }).from(guestbookEntries),
      db.select({ count: sql<number>`count(*)` }).from(chatMessages),
    ]);

    return {
      oauthUsers: Number(userCount?.count ?? 0),
      localUsers: Number(localUserCount?.count ?? 0),
      contacts: Number(contactCount?.count ?? 0),
      guestbookEntries: Number(guestbookCount?.count ?? 0),
      chatMessages: Number(chatCount?.count ?? 0),
      totalUsers:
        Number(userCount?.count ?? 0) + Number(localUserCount?.count ?? 0),
    };
  }),

  users: adminQuery.query(async () => {
    const db = getDb();
    const oauthUsers = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      type: sql<string>`'oauth'`.as("type"),
    }).from(users);

    const localUsersList = await db.select({
      id: localUsers.id,
      name: localUsers.displayName,
      email: localUsers.email,
      role: localUsers.role,
      createdAt: localUsers.createdAt,
      type: sql<string>`'local'`.as("type"),
    }).from(localUsers);

    return [...oauthUsers, ...localUsersList];
  }),
});
