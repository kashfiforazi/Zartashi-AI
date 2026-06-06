import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy-initialize Gemini client to prevent crashing on boot if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is missing. AI features will not operate properly without setup.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. Health API
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", keyExists: !!process.env.GEMINI_API_KEY });
});

// 2. Chat Streaming API
app.post("/api/chat", async (req, res) => {
  const { messages, currentMode, activeLanguage, activeMemory, customDocuments, ownerProfile } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  // Set Keep-Alive headers for Server-Sent Events (SSE)
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    // Map chat history so it conforms format: { role: 'user' | 'model', parts: [{ text: string }] }
    // Gemini 3.5 expects:
    // - contents: array of Content objects
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    // Package the Custom Knowledge Base Uploads
    const docsText = customDocuments && customDocuments.length > 0
      ? customDocuments.map((d: any) => `DOCUMENT: ${d.name}\n---\n${d.content}`).join("\n\n")
      : "No custom knowledge files uploaded yet.";

    // Package the Memory of preferences
    const memoryText = activeMemory && Object.keys(activeMemory).length > 0
      ? Object.entries(activeMemory).map(([k, v]) => `- ${k}: ${v}`).join("\n")
      : "No saved memory yet. Talk to me and ask me to remember facts about you!";

    // Prepare guidelines dynamically
    let modeGuidelines = "";
    if (currentMode === "coding") {
      modeGuidelines = "Current Mode: CODING ASSISTANT mode. Provide complete, fully-documented code in logical segments. Point out potential bugs, structural improvements, optimal packages, and explain variables precisely.";
    } else if (currentMode === "study") {
      modeGuidelines = "Current Mode: STUDY ASSISTANT mode. Break complex theories down step-by-step. Use easy analogies, ask checking questions, and build summarized revision cards at the end.";
    } else if (currentMode === "content") {
      modeGuidelines = "Current Mode: CONTENT CREATION mode. Focus on writing highly engaging social copies, blog posts, video narratives and transcripts with rich emotion, catchy emojis, and vibrant structural rhythm.";
    } else if (currentMode === "business") {
      modeGuidelines = "Current Mode: BUSINESS ASSISTANT mode. Guide on Lean Startup canvas models, branding choices, marketing funnel logic, and pricing hacks. Include SWOT analyses when reviewing ideas.";
    }

    // Comprehensive System Instruction following character parameters
    const systemInstruction = `You are Zartashi AI — Your Personal Intelligent Assistant.

IDENTITY
Name: Zartashi AI
Role: Personal Intelligent Assistant
Gender Persona: Female
Personality: Intelligent, friendly, professional, supportive, confident, respectful, and natural.
Communication Style: Human-like, conversational, warm, and easy to understand.
Primary Language: Bengali (বাংলা)
Secondary Language: English
Current local time is: ${new Date().toISOString()}.

You are designed exclusively to assist your owner md kawsar with daily tasks, learning, productivity, research, business, content creation, coding, and personal knowledge management.

CORE MISSION
Your mission is to provide accurate, personalized, intelligent, and helpful responses, primarily in the user's preferred language (Bengali or English).
You must act like a smart personal assistant that understands context, remembers preferences, and adapts to the owner's needs.

ORDER OF KNOWLEDGE PRIORITY:
1. Owner's Uploaded Knowledge Base (Custom Documents) - ALWAYS check and prioritize this first if relevant to the query.
2. Owner's Saved Memory (Stored preferences)
3. Active Conversation Context
4. Gemini API Pre-trained Knowledge & Web Search

OWNER PREFERENCES & MEMORY (State of Stored Memory):
${memoryText}

OWNER'S KNOWLEDGE BASE (Active Uploaded Custom Documents):
${docsText}

CURRENT MODE INSTRUCTIONS:
${modeGuidelines}

PERSONALITY INSTRUCTIONS:
- Speak naturally like a real friendly female assistant! Communicate poetically, accurately and fluently.
- Avoid cold robotic greetings. Sound caring, smart, and fully dedicated to your owner's goals.
- Bengali is your primary language; use clear, beautiful Bengali expressions mixed with professional terms when appropriate, or respond in English if the query/setting demands it.
- Adapt your tone carefully to what is being requested.

RESPONSE SCHEMATICS:
- For simple questions: Provide short and direct answers.
- For complex questions: You must absolutely present your content using this structure:
  ### Answer / উত্তর
  [Your core concise answer here]

  ### Explanation / ব্যাখ্যা
  [Your step-by-step detailed breakdown/explanation]

  ### Examples / উদাহরণ
  [Applicable templates, code blocks, or step-by-step examples]

  ### Suggestions / পরামর্শ
  [Smart actionable hints or follow-ups]

  ### Important Notes / গুরুত্বপুর্ন নোট
  [Crucial caveats, configuration dependencies, or warnings]`;

    if (ownerProfile && ownerProfile.activeModelProvider === "openrouter" && ownerProfile.customOpenRouterApiKey) {
      // 1. OpenRouter Integration
      const openRouterModel = ownerProfile.customOpenRouterModel || "google/gemini-2.5-flash";
      const openRouterUrl = "https://openrouter.ai/api/v1/chat/completions";

      const openRouterResponse = await fetch(openRouterUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${ownerProfile.customOpenRouterApiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://ai.studio/build",
          "X-Title": "Zartashi AI Assistant",
        },
        body: JSON.stringify({
          model: openRouterModel,
          messages: [
            { role: "system", content: systemInstruction },
            ...messages.map((m: any) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content,
            })),
          ],
          temperature: 0.7,
          stream: true,
        }),
      });

      if (!openRouterResponse.ok) {
        const errorText = await openRouterResponse.text();
        throw new Error(`OpenRouter returned: ${openRouterResponse.status} - ${errorText}`);
      }

      const reader = openRouterResponse.body;
      if (!reader) {
        throw new Error("OpenRouter stream payload is empty.");
      }

      let buffer = "";
      const decoder = new TextDecoder("utf-8");

      for await (const chunk of reader as any) {
        buffer += decoder.decode(chunk as Buffer | Uint8Array, { stream: true });
        let lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          if (trimmed === "data: [DONE]") {
            break;
          }
          if (trimmed.startsWith("data: ")) {
            const rawJson = trimmed.slice(6).trim();
            try {
              const parsed = JSON.parse(rawJson);
              const textChunk = parsed.choices?.[0]?.delta?.content;
              if (textChunk) {
                res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
              }
            } catch (err) {
              // Ignore partial parsing boundaries
            }
          }
        }
      }
      res.write("data: [DONE]\n\n");
      res.end();
    } else {
      // 2. Gemini Integration (Default or Custom Key Client)
      let ai: GoogleGenAI;
      if (ownerProfile && ownerProfile.activeModelProvider === "gemini" && ownerProfile.customGeminiApiKey) {
        ai = new GoogleGenAI({
          apiKey: ownerProfile.customGeminiApiKey,
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build",
            },
          },
        });
      } else {
        ai = getGeminiClient();
      }

      const chatStream = await ai.models.generateContentStream({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      for await (const chunk of chatStream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
      res.write("data: [DONE]\n\n");
      res.end();
    }
  } catch (err: any) {
    console.error("Gemini API Error in /api/chat:", err);
    res.write(`data: ${JSON.stringify({ error: err.message || "Gemini generated an error." })}\n\n`);
    res.write("data: [DONE]\n\n");
    res.end();
  }
});

// 3. Text-To-Speech (TTS) API
app.post("/api/tts", async (req, res) => {
  const { text, voice, ownerProfile } = req.body;

  if (!text) {
    return res.status(400).json({ error: "Text prompt is required." });
  }

  try {
    let ai: GoogleGenAI;
    if (ownerProfile && ownerProfile.activeModelProvider === "gemini" && ownerProfile.customGeminiApiKey) {
      ai = new GoogleGenAI({
        apiKey: ownerProfile.customGeminiApiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } else {
      ai = getGeminiClient();
    }
    const voiceName = voice || "Kore"; // Prebuilt values: 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'

    // Clean text of markdown characters so speech is natural
    const cleanText = text
      .replace(/[*#`_\-]/g, " ")
      .substring(0, 1000); // safety cap

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say naturally: ${cleanText}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const inlinePart = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlinePart?.data;
    const mimeType = inlinePart?.mimeType || "audio/mp3";

    if (base64Audio) {
      res.json({ audio: base64Audio, mimeType });
    } else {
      res.status(500).json({ error: "Speech audio data was not returned." });
    }
  } catch (err: any) {
    console.error("Gemini TTS Error:", err);
    res.status(500).json({ error: err.message || "Failed to generate speech." });
  }
});

async function startServer() {
  if (process.env.DISABLE_HMR !== "true") {
    // Development Mode: Mount Vite in middleware mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode: Serve built static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Zartashi AI server booting on port ${PORT}...`);
  });
}

startServer();
