import { mysqlTable, int, text, timestamp, boolean, varchar } from "drizzle-orm/mysql-core";
import { candidateProfilesTable } from "./candidates";

export const supportMessagesTable = mysqlTable("support_messages", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").references(() => candidateProfilesTable.id),
  senderName: varchar("sender_name", { length: 255 }).notNull(),
  senderEmail: varchar("sender_email", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  repliedAt: timestamp("replied_at"),
  createdAt: timestamp("created_at").defaultNow(),
});
