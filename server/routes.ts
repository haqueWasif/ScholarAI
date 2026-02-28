import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.SESSION_SECRET || "dummy", // Fallback to avoid crash if secret not set yet
  baseURL: "https://openrouter.ai/api/v1",
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Documents
  app.get(api.documents.list.path, async (req, res) => {
    const docs = await storage.getDocuments();
    res.json(docs);
  });

  app.get(api.documents.get.path, async (req, res) => {
    const doc = await storage.getDocument(Number(req.params.id));
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }
    res.json(doc);
  });

  app.post(api.documents.generate.path, async (req, res) => {
    try {
      const input = api.documents.generate.input.parse(req.body);
      
      // Step 1: Agent 1 - Prompt Engineering
      const promptEngineeringResponse = await openai.chat.completions.create({
        model: "arcee-ai/trinity-large-preview:free",
        messages: [
          {
            role: "system",
            content: "You are an expert prompt engineer. Your task is to take a user's request for an academic or professional paper and generate an incredibly detailed and specific prompt that will guide a high-quality LLM to produce the best possible research content. Do not write the paper, only write the prompt."
          },
          {
            role: "user",
            content: `Format: ${input.format}\nStyle: ${input.style}\nLength: ${input.length}\nTopic: ${input.topic}`
          }
        ]
      });
      
      const engineeredPrompt = promptEngineeringResponse.choices[0]?.message?.content || input.topic;
      
      // Step 2: Agent 2 - Content Generation
      const generationResponse = await openai.chat.completions.create({
        model: "arcee-ai/trinity-large-preview:free",
        messages: [
          {
            role: "system",
            content: "You are an expert academic and professional writer. You follow the given prompt precisely to write exceptional, well-structured, formatted content in Markdown."
          },
          {
            role: "user",
            content: engineeredPrompt
          }
        ]
      });
      
      const content = generationResponse.choices[0]?.message?.content || "Generation failed.";
      
      const doc = await storage.createDocument({
        topic: input.topic,
        format: input.format,
        style: input.style,
        length: input.length,
        content,
      });
      res.status(201).json(doc);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Chat
  app.get(api.chat.history.path, async (req, res) => {
    const messages = await storage.getMessages(Number(req.params.documentId));
    res.json(messages);
  });

  app.post(api.chat.sendMessage.path, async (req, res) => {
    try {
      const documentId = Number(req.params.documentId);
      const input = api.chat.sendMessage.input.parse(req.body);
      const doc = await storage.getDocument(documentId);
      
      if (!doc) {
        return res.status(404).json({ message: "Document not found" });
      }

      await storage.createMessage({
        documentId,
        role: "user",
        content: input.content
      });

      const history = await storage.getMessages(documentId);
      
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const chatMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        {
          role: "system",
          content: `You are ScholarBot, an AI assistant helping a user understand their generated document.
Context Document:
Format: ${doc.format}
Style: ${doc.style}
Topic: ${doc.topic}
Content:
${doc.content}

Keep your answers concise and directly related to the document.`
        },
        ...history.map(m => ({
          role: m.role as "user" | "assistant",
          content: m.content
        }))
      ];

      const stream = await openai.chat.completions.create({
        model: "arcee-ai/trinity-large-preview:free",
        messages: chatMessages,
        stream: true,
      });

      let fullResponse = "";
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      await storage.createMessage({
        documentId,
        role: "assistant",
        content: fullResponse
      });

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      console.error(err);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ message: "Failed to send message" });
      }
    }
  });

  return httpServer;
}