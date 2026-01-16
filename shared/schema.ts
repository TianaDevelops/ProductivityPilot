import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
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

export const todos = pgTable("todos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type", { enum: ["productive", "busy"] }).notNull(),
  difficulty: text("difficulty", { enum: ["easy", "medium", "hard"] }).notNull(),
  timeEstimate: integer("time_estimate").notNull(),
  assignee: text("assignee", { enum: ["me", "ai", "delegate"] }).notNull(),
  status: text("status", { enum: ["pending", "in-progress", "completed"] }).notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTodoSchema = createInsertSchema(todos, {
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  type: z.enum(["productive", "busy"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  timeEstimate: z.number().int().positive("Time estimate must be positive"),
  assignee: z.enum(["me", "ai", "delegate"]),
  status: z.enum(["pending", "in-progress", "completed"]).default("pending"),
}).omit({
  id: true,
  createdAt: true,
});

export const updateTodoSchema = insertTodoSchema.partial();

export type InsertTodo = z.infer<typeof insertTodoSchema>;
export type Todo = typeof todos.$inferSelect;
export type UpdateTodo = z.infer<typeof updateTodoSchema>;
