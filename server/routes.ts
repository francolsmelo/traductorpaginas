import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";
import * as cheerio from "cheerio";
import OpenAI from "openai";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth FIRST
  await setupAuth(app);
  registerAuthRoutes(app);

  app.post(api.translate.process.path, async (req, res) => {
    try {
      const { url, targetLanguage } = api.translate.process.input.parse(req.body);
      const user = req.user as any;

      // 1. Fetch the URL content
      // Note: In a real prod environment, we'd need a robust proxy or headless browser.
      // For MVP, axios + cheerio works for static sites.
      const response = await axios.get(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 10000 // 10s timeout
      });
      
      const html = response.data;
      const $ = cheerio.load(html);

      // 2. Extract meaningful text (Headlines, Paragraphs) to translate
      // We limit to main content to avoid token limits and noise
      const title = $('title').text().trim();
      
      // Select P, H1-H6, LI within body, excluding scripts/styles
      $('script').remove();
      $('style').remove();
      $('nav').remove(); // Optional: remove navs to focus on content? Maybe keep for full page feel.
      $('footer').remove();

      // We will translate text nodes. 
      // Strategy: Extract distinct text blocks, translate them, and reconstruct or just return the text blocks.
      // For a "page translation" feel, we might want to replace text in place.
      // But for speed/simplicity MVP: Let's extract the main text content and translate it.
      
      // Better approach for "Translating the page":
      // Iterate over text nodes of interesting elements and collect them.
      const textNodes: { index: number; text: string; el: any }[] = [];
      let textCounter = 0;
      
      $('body').find('h1, h2, h3, p, li, span, a').each((i, el) => {
        const text = $(el).text().trim();
        if (text.length > 10) { // Filter out tiny bits
             textNodes.push({ index: i, text, el });
             textCounter += text.length;
        }
      });

      // Limit to ~2000 characters for MVP to avoid timeouts/limits
      const maxChars = 3000;
      let currentChars = 0;
      const textToTranslate: string[] = [];
      const nodesToUpdate: any[] = [];

      for (const node of textNodes) {
          if (currentChars + node.text.length > maxChars) break;
          textToTranslate.push(node.text);
          nodesToUpdate.push(node.el);
          currentChars += node.text.length;
      }

      if (textToTranslate.length === 0) {
          return res.json({ 
              originalUrl: url, 
              translatedHtml: "<div>No translateable content found or site blocked.</div>", 
              title, 
              detectedLanguage: "unknown" 
          });
      }

      // 3. Translate with OpenAI
      const prompt = `Translate the following ${textToTranslate.length} text segments from their original language (likely Chinese, Korean, or Hindi) to ${targetLanguage === 'es' ? 'Spanish' : 'English'}. Return a JSON object with a key "translations" containing an array of strings corresponding strictly to the input order.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
            { role: "system", content: "You are a helpful translator. Output JSON only." },
            { role: "user", content: prompt + "\n\nInput segments:\n" + JSON.stringify(textToTranslate) }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(completion.choices[0].message.content || "{}");
      const translatedTexts = result.translations || [];

      // 4. Inject translated text back (in memory cheerio DOM) or just return the list
      // For the UI, a list of translated paragraphs might be cleaner than a broken HTML structure.
      // But the user asked for "desplegar la misma página web".
      // Let's try to update the cheerio nodes.
      
      translatedTexts.forEach((transText: string, idx: number) => {
          if (nodesToUpdate[idx]) {
              $(nodesToUpdate[idx]).text(transText);
          }
      });

      // Add a banner saying it's translated
      $('body').prepend(`<div style="background: #f0fdf4; color: #166534; padding: 1rem; text-align: center; border-bottom: 1px solid #bbf7d0; font-family: sans-serif;">Translated to ${targetLanguage === 'es' ? 'Spanish' : 'English'} by Traductorpáginas</div>`);

      const finalHtml = $.html();

      // 5. Store history if user is logged in
      if (user && user.claims && user.claims.sub) {
          await storage.createTranslation({
              userId: user.claims.sub,
              originalUrl: url,
              originalLanguage: 'auto',
              targetLanguage,
              translatedTitle: title,
          });
      }

      res.json({
        originalUrl: url,
        translatedHtml: finalHtml,
        title,
        detectedLanguage: "auto"
      });

    } catch (err: any) {
      console.error("Translation error:", err);
      // Fallback for Zod errors or other
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to process translation. The URL might be blocked or inaccessible." });
    }
  });

  app.get(api.history.list.path, async (req, res) => {
      const user = req.user as any;
      if (!user || !user.claims || !user.claims.sub) {
          return res.status(401).json({ message: "Unauthorized" });
      }
      const history = await storage.getTranslationsByUser(user.claims.sub);
      res.json(history);
  });

  return httpServer;
}
