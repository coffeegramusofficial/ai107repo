import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// AI Request Schema with message history
export const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
});

export const aiRequestSchema = z.object({
  messages: z.array(messageSchema).min(1, "Messages cannot be empty"),
});

export type Message = z.infer<typeof messageSchema>;
export type AIRequest = z.infer<typeof aiRequestSchema>;

export interface AIResponse {
  response: string;
}

// Feedback Schema
export const feedbackSchema = z.object({
  prompt: z.string(),
  response: z.string(),
  rating: z.enum(["helpful", "not_helpful"]),
});

export type Feedback = z.infer<typeof feedbackSchema>;
