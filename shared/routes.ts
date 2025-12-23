import { z } from 'zod';
import { insertTranslationSchema, translations } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  translate: {
    process: {
      method: 'POST' as const,
      path: '/api/translate',
      input: z.object({
        url: z.string().url(),
        targetLanguage: z.enum(['es', 'en']),
      }),
      responses: {
        200: z.object({
          originalUrl: z.string(),
          translatedHtml: z.string(),
          title: z.string(),
          detectedLanguage: z.string().optional(),
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
  },
  history: {
    list: {
      method: 'GET' as const,
      path: '/api/history',
      responses: {
        200: z.array(z.custom<typeof translations.$inferSelect>()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
