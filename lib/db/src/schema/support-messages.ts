import { pgTable, serial, integer, text, timestamp, boolean, varchar } from "drizzle-orm/pg-core";
import { candidateProfilesTable } from "./candidates.ts";

export const supportMessagesTable = pgTable("support_messages", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").references(() => candidateProfilesTable.id),
  senderName: varchar("sender_name", { length: 255 }).notNull(),
  senderEmail: varchar("sender_email", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  repliedAt: timestamp("replied_at"),
  createdAt: timestamp("created_at").defaultNow(),
});
