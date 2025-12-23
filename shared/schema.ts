import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import Auth Models
export * from "./models/auth";

// === TABLE DEFINITIONS ===

export const translations = pgTable("translations", {
  id: serial("id").primaryKey(),
  userId: text("user_id"), // Optional: link to auth user if logged in
  originalUrl: text("original_url").notNull(),
  originalLanguage: text("original_language"), // e.g., 'zh', 'ko', 'hi'
  targetLanguage: text("target_language").notNull(), // 'es' or 'en'
  translatedTitle: text("translated_title"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === BASE SCHEMAS ===
export const insertTranslationSchema = createInsertSchema(translations).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Translation = typeof translations.$inferSelect;
export type InsertTranslation = z.infer<typeof insertTranslationSchema>;

export type CreateTranslationRequest = {
  url: string;
  targetLanguage: 'es' | 'en';
};

export type TranslateResponse = {
  originalUrl: string;
  translatedHtml: string;
  title: string;
  detectedLanguage?: string;
};
