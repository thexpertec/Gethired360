import { pgTable, serial, integer, text, timestamp, boolean } from "drizzle-orm/pg-core";
import { candidateProfilesTable } from "./candidates";

export const supportMessagesTable = pgTable("support_messages", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").references(() => candidateProfilesTable.id),
  senderName: text("sender_name").notNull(),
  senderEmail: text("sender_email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  repliedAt: timestamp("replied_at"),
  createdAt: timestamp("created_at").defaultNow(),
});
