import { z } from 'zod';
import { documents, messages } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string()
  }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  documents: {
    generate: {
      method: 'POST' as const,
      path: '/api/documents/generate' as const,
      input: z.object({
        topic: z.string().min(1),
        format: z.string(),
        style: z.string(),
        length: z.string()
      }),
      responses: {
        201: z.custom<typeof documents.$inferSelect>(),
        400: errorSchemas.validation,
        500: errorSchemas.internal
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/documents' as const,
      responses: {
        200: z.array(z.custom<typeof documents.$inferSelect>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/documents/:id' as const,
      responses: {
        200: z.custom<typeof documents.$inferSelect>(),
        404: errorSchemas.notFound
      }
    }
  },
  chat: {
    history: {
      method: 'GET' as const,
      path: '/api/documents/:documentId/chat' as const,
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>())
      }
    },
    sendMessage: {
      method: 'POST' as const,
      path: '/api/documents/:documentId/chat' as const,
      input: z.object({
        content: z.string()
      }),
      responses: {
        200: z.custom<typeof messages.$inferSelect>(),
      }
    }
  }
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

export const streams = {
  chat: {
    chunk: z.object({ content: z.string().optional(), done: z.boolean().optional() })
  }
};