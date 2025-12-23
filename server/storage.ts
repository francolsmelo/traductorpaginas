import { translations, type InsertTranslation, type Translation } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createTranslation(translation: InsertTranslation): Promise<Translation>;
  getTranslationsByUser(userId: string): Promise<Translation[]>;
}

export class DatabaseStorage implements IStorage {
  async createTranslation(insertTranslation: InsertTranslation): Promise<Translation> {
    const [translation] = await db
      .insert(translations)
      .values(insertTranslation)
      .returning();
    return translation;
  }

  async getTranslationsByUser(userId: string): Promise<Translation[]> {
    return await db
      .select()
      .from(translations)
      .where(eq(translations.userId, userId))
      .orderBy(desc(translations.createdAt));
  }
}

export const storage = new DatabaseStorage();
