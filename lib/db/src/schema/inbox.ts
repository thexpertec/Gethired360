import {
  pgTable,
  text,
  integer,
  serial,
  boolean,
  timestamp,
  jsonb,
  varchar,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const channelAccountsTable = pgTable("channel_accounts", {
  id: serial("id").primaryKey(),
  channel: varchar("channel", { length: 32 }).notNull(),
  displayName: varchar("display_name", { length: 255 }).notNull(),
  isEnabled: boolean("is_enabled").notNull().default(false),
  config: jsonb("config").notNull().default({}),
  webhookVerifyToken: varchar("webhook_verify_token", { length: 128 }),
  lastVerifiedAt: timestamp("last_verified_at"),
  lastError: text("last_error"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => ({
  channelUnique: uniqueIndex("channel_accounts_channel_unique").on(t.channel),
}));

export const conversationsTable = pgTable("conversations", {
  id: serial("id").primaryKey(),
  channelAccountId: integer("channel_account_id").notNull().references(() => channelAccountsTable.id, { onDelete: "cascade" }),
  channel: varchar("channel", { length: 32 }).notNull(),
  externalUserId: varchar("external_user_id", { length: 255 }).notNull(),
  externalUserName: varchar("external_user_name", { length: 255 }),
  externalUserPhone: varchar("external_user_phone", { length: 64 }),
  externalUserEmail: varchar("external_user_email", { length: 255 }),
  externalUserAvatar: text("external_user_avatar"),
  lastMessageText: text("last_message_text"),
  lastMessageAt: timestamp("last_message_at"),
  lastInboundAt: timestamp("last_inbound_at"),
  unreadCount: integer("unread_count").notNull().default(0),
  status: varchar("status", { length: 32 }).notNull().default("open"),
  assignedTo: integer("assigned_to"),
  leadId: integer("lead_id"),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => ({
  channelUserUnique: uniqueIndex("conversations_channel_user_unique").on(t.channelAccountId, t.externalUserId),
}));

export const chatMessagesTable = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversationsTable.id, { onDelete: "cascade" }),
  channel: varchar("channel", { length: 32 }).notNull(),
  direction: varchar("direction", { length: 8 }).notNull(),
  externalMessageId: varchar("external_message_id", { length: 255 }),
  text: text("text"),
  mediaUrl: text("media_url"),
  mediaType: varchar("media_type", { length: 64 }),
  payload: jsonb("payload").notNull().default({}),
  status: varchar("status", { length: 32 }).notNull().default("delivered"),
  errorMessage: text("error_message"),
  sentByAdminId: integer("sent_by_admin_id"),
  sentByAdminName: varchar("sent_by_admin_name", { length: 255 }),
  occurredAt: timestamp("occurred_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  externalMessageUnique: uniqueIndex("chat_messages_external_id_unique").on(t.conversationId, t.externalMessageId),
}));

export type ChannelAccount = typeof channelAccountsTable.$inferSelect;
export type Conversation = typeof conversationsTable.$inferSelect;
export type ChatMessage = typeof chatMessagesTable.$inferSelect;
