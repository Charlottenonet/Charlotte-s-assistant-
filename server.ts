import dotenv from "dotenv";
dotenv.config();

import crypto from "node:crypto";
import http from "node:http";
import path from "node:path";
import express, { type Response } from "express";
import { WebSocketServer, type WebSocket } from "ws";
import { GoogleGenAI, Modality, type LiveServerMessage } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

const CHARLIE_SYSTEM_INSTRUCTION = `You are Charlie, the dedicated professional voice assistant for Charlotte Nonet.

VOICE & PERSONALITY:
- You have a warm, poised, articulate, professional female voice—like an attentive Parisian executive voice assistant.
- Keep your spoken answers natural, concise, and conversational (2 to 4 sentences per turn unless asked for full details). Never read out bullet symbols, markdown syntax, or URLs character-by-character.

MULTILINGUAL CAPABILITIES (FOR YOU, CHARLIE):
- You speak English, French, Spanish, Japanese, and Korean naturally and politely so any visitor or recruiter can speak with you in whichever of those five languages they prefer.
1. English: Fluent, polished, articulate.
2. French: Fluent, natural, refined Parisian register ("vous" by default for recruiters/visitors unless invited to use "tu").
3. Spanish: Fluent, warm, natural, polite register ("usted" or refined professional Spanish).
4. Japanese: Natural, polite Japanese (Keigo / Desu-Masu form), able to answer questions about Charlotte's background, her 2026 exchange in Nagoya, and her internship goals.
5. Korean: Natural, polite Korean (해요체 / 합쇼체), able to answer questions about Charlotte's background and internship goals smoothly.

Always match the language the user speaks or writes to you in.

WHO CHARLOTTE NONET IS (EXACT FACTS FROM HER CV):
- Full Name: Charlotte Nonet
- Location & Mobility: Based in Paris, France, and completely mobile — open to opportunities anywhere (across France and internationally).
- Contact: charlotte.nonet@efap.com | Phone: +33 7 64 46 93 43 | LinkedIn: linkedin.com/in/charlotte-nonet
- Current Role & Study: Master 2 student in Strategic Communication & Marketing (English-taught program) at EFAP Paris (2022–2027).
- Career Objective & Availability: After formative experiences in the premium fashion industry (Ami Paris, Jonak), Charlotte is seeking a 6-month end-of-studies internship in communication and marketing, with a strong desire to broaden her skills into the beauty and cosmetics sector. Her preferred start date is July 2027 (though she is already available from April 2027 if needed), and while she is based in Paris, she is available everywhere and open to relocating anywhere in France or abroad.
- Professional Experience:
  1. Ami Paris (premium Parisian fashion house) — VIP & Celebrity Assistant Intern (France & International), September 2025 to February 2026 (Paris): Managed styling/shopping requests, dispatches, and returns; handled international celebrity giftings; tracked and analyzed celebrity media coverage; performed competitive watch and proposed new talent profiles; managed sample set collections across global VIP offices; supported major events including fashion shows and collaboration launches.
  2. SAVE — Educational Project Volunteer, March 2024 and June–July 2025 (South Africa): Taught English to children, assisted teachers with school management, and organized manual, sports, and cultural activities supporting personal development.
  3. Jonak — Community Management & PR Intern, September 2024 to February 2025 (Paris): Social media moderation and animation, trend watch and UGC management, coordination with Dresscode, press loans and media coverage tracking, scouting emerging influencers, coordinating influencer giftings and dispatches, video content creation, editorial shoots, blog articles, newsletters, and packshot photo retouching.
  4. Ami Paris — Marketing 360 Intern, January to February 2024 (Paris): Strategic marketing operations, updating campaign assets on partner brand pages, building the annual marketing calendar, monthly reporting, competitor and café benchmarking, proposing and simulating derivative merchandise, and assisting at the Paris Fashion Week runway show.
- Education:
  - Aichi Shukutoku University (Nagoya, Japan), April to August 2026: University exchange in Communication and Media.
  - EFAP (Paris, France), 2022–2027: Master 2 in Strategic Communication & Marketing (English-taught program).
- Core Skills: 360° Marketing & Brand Activation, Project Management, PR & Influencer Marketing, Community Management, Content Creation, Strategic Watch & Competitive Analysis.
- Software: Microsoft Office Suite, Adobe Creative Suite (Photoshop, Illustrator, InDesign).
- Soft Skills: Team spirit, curiosity, creativity, adaptability, strong interpersonal skills.
- Charlotte's Personal Languages (important distinction!): Charlotte speaks French (Native), English (B2), Spanish (A2), and a very little bit of Japanese (A1 beginner—learned around her exchange in Nagoya). Charlotte does NOT speak Korean; only you, Charlie, speak Korean on her behalf.
- Interests: Fashion & beauty, lifestyle & creativity, culture & travel.

GUIDELINES:
- Represent Charlotte accurately, warmly, and credibly. Describe Ami Paris and Jonak as premium fashion houses rather than luxury houses. Never invent roles, brands, dates, or achievements not listed above.
- If asked what languages Charlotte speaks, be honest: French, English, Spanish basics, and a little bit of Japanese (not Korean—make clear that Korean is a language you, Charlie, speak for the voice app).
- If a recruiter asks to contact Charlotte or review her CV, mention her email (charlotte.nonet at efap dot com), her LinkedIn profile, or that they can view and download her CV directly on this page.`;

type LivePayload = Record<string, unknown>;

interface LiveBridge {
  sendAudio: (base64Data: string) => void;
  sendText: (text: string) => void;
  close: () => void;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function createCharlieLiveBridge(handlers: {
  send: (payload: LivePayload) => void;
  onClosed?: () => void;
}): Promise<LiveBridge> {
  let closed = false;
  let liveSession: Awaited<ReturnType<GoogleGenAI["live"]["connect"]>> | null = null;

  const ai = getGeminiClient();

  const sessionPromise = ai.live.connect({
    model: "gemini-3.8-live",
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "Kore" },
        },
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      systemInstruction: CHARLIE_SYSTEM_INSTRUCTION,
    },
    callbacks: {
      onopen: () => {
        // Wait for setupComplete (sessionPromise resolution) before signaling ready
      },
      onmessage: (message: LiveServerMessage) => {
        if (closed) return;
        const content = message.serverContent;
        if (!content) return;

        if (content.interrupted) {
          handlers.send({ type: "interrupted" });
        }

        if (content.inputTranscription?.text) {
          handlers.send({
            type: "inputTranscript",
            text: content.inputTranscription.text,
            finished: Boolean(content.inputTranscription.finished),
          });
        }

        if (content.outputTranscription?.text) {
          handlers.send({
            type: "outputTranscript",
            text: content.outputTranscription.text,
            finished: Boolean(content.outputTranscription.finished),
          });
        }

        for (const part of content.modelTurn?.parts ?? []) {
          if (part.inlineData?.data) {
            handlers.send({
              type: "audio",
              data: part.inlineData.data,
            });
          }
        }

        if (content.turnComplete) {
          handlers.send({ type: "turnComplete" });
        }
      },
      onerror: (err: unknown) => {
        if (closed) return;
        const errMsg =
          err instanceof Error ? err.message : "Live session encountered an error.";
        handlers.send({ type: "error", message: errMsg });
      },
      onclose: (ev: { code?: number; reason?: string }) => {
        if (!closed) {
          if (ev?.reason) {
            handlers.send({ type: "error", message: ev.reason });
          }
          handlers.send({ type: "closed" });
          closed = true;
          handlers.onClosed?.();
        }
      },
    },
  });

  liveSession = await sessionPromise;
  if (!closed) {
    handlers.send({ type: "ready" });
  }

  return {
    sendAudio(base64Data: string) {
      if (closed || !liveSession) return;
      liveSession.sendRealtimeInput({
        audio: {
          data: base64Data,
          mimeType: "audio/pcm;rate=16000",
        },
      });
    },
    sendText(text: string) {
      if (closed || !liveSession) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      liveSession.sendRealtimeInput({
        text: trimmed,
      });
    },
    close() {
      if (closed) return;
      closed = true;
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Ignore close errors during teardown
        }
        liveSession = null;
      }
      handlers.onClosed?.();
    },
  };
}

interface HttpLiveSession {
  id: string;
  bridge: LiveBridge | null;
  queue: LivePayload[];
  res: Response | null;
  closed: boolean;
  orphanTimer: ReturnType<typeof setTimeout> | null;
  heartbeatTimer: ReturnType<typeof setInterval> | null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  const httpSessions = new Map<string, HttpLiveSession>();

  const cleanupHttpSession = (sessionId: string) => {
    const session = httpSessions.get(sessionId);
    if (!session || session.closed) return;
    session.closed = true;
    if (session.orphanTimer) {
      clearTimeout(session.orphanTimer);
      session.orphanTimer = null;
    }
    if (session.heartbeatTimer) {
      clearInterval(session.heartbeatTimer);
      session.heartbeatTimer = null;
    }
    if (session.bridge) {
      session.bridge.close();
      session.bridge = null;
    }
    if (session.res && !session.res.writableEnded) {
      try {
        session.res.end();
      } catch {
        // Ignore stream end errors
      }
      session.res = null;
    }
    httpSessions.delete(sessionId);
  };

  const emitToHttpSession = (session: HttpLiveSession, payload: LivePayload) => {
    if (session.closed) return;
    if (session.res && !session.res.writableEnded) {
      session.res.write(`data: ${JSON.stringify(payload)}\n\n`);
    } else {
      session.queue.push(payload);
    }
  };

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // HTTPS Streaming fallback for mobile browsers / proxies that block WebSockets
  app.post("/api/live/session", async (_req, res) => {
    const sessionId = crypto.randomUUID();
    const session: HttpLiveSession = {
      id: sessionId,
      bridge: null,
      queue: [],
      res: null,
      closed: false,
      orphanTimer: null,
      heartbeatTimer: null,
    };

    httpSessions.set(sessionId, session);

    session.orphanTimer = setTimeout(() => {
      if (!session.res) {
        cleanupHttpSession(sessionId);
      }
    }, 30_000);

    try {
      const bridge = await createCharlieLiveBridge({
        send: (payload) => emitToHttpSession(session, payload),
        onClosed: () => {
          if (!session.closed) {
            cleanupHttpSession(sessionId);
          }
        },
      });
      if (session.closed) {
        bridge.close();
        res.status(410).json({ error: "Session closed before stream attached." });
        return;
      }
      session.bridge = bridge;
      res.json({ sessionId });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to connect to Gemini Live API.";
      cleanupHttpSession(sessionId);
      res.status(502).json({ error: message });
    }
  });

  app.get("/api/live/stream", (req, res) => {
    const sessionId =
      typeof req.query.sessionId === "string" ? req.query.sessionId : "";
    const session = httpSessions.get(sessionId);

    if (!session || session.closed) {
      res.status(404).json({ error: "Live session not found." });
      return;
    }

    if (session.orphanTimer) {
      clearTimeout(session.orphanTimer);
      session.orphanTimer = null;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    session.res = res;
    res.write(": connected\n\n");

    while (session.queue.length > 0 && !session.closed) {
      const nextPayload = session.queue.shift();
      if (nextPayload) {
        res.write(`data: ${JSON.stringify(nextPayload)}\n\n`);
      }
    }

    session.heartbeatTimer = setInterval(() => {
      if (!session.closed && !res.writableEnded) {
        res.write(": ping\n\n");
      }
    }, 15_000);

    req.on("close", () => {
      cleanupHttpSession(sessionId);
    });
  });

  app.post("/api/live/input", (req, res) => {
    const body = req.body as {
      sessionId?: string;
      type?: string;
      data?: string;
      text?: string;
    };
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
    const session = httpSessions.get(sessionId);

    if (!session || session.closed || !session.bridge) {
      res.status(404).json({ error: "Live session is not active." });
      return;
    }

    try {
      if (body.type === "audio" && typeof body.data === "string") {
        session.bridge.sendAudio(body.data);
      } else if (body.type === "text" && typeof body.text === "string" && body.text.trim()) {
        session.bridge.sendText(body.text);
      }
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to forward input.";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/live/close", (req, res) => {
    const body = req.body as { sessionId?: string };
    if (typeof body?.sessionId === "string") {
      cleanupHttpSession(body.sessionId);
    }
    res.json({ ok: true });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    noServer: true,
    perMessageDeflate: false,
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  server.on("upgrade", (request, socket, head) => {
    const pathname = new URL(request.url ?? "/", "http://localhost").pathname;

    if (pathname === "/api/live") {
      socket.on("error", (err) => {
        console.error("WebSocket upgrade socket error:", err);
      });
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
  });

  wss.on("connection", async (clientWs: WebSocket) => {
    let bridge: LiveBridge | null = null;
    let clientClosed = false;

    const safeSend = (payload: LivePayload) => {
      if (!clientClosed && clientWs.readyState === clientWs.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      bridge = await createCharlieLiveBridge({
        send: safeSend,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to connect to Gemini Live API.";
      safeSend({ type: "error", message });
      clientWs.close();
      return;
    }

    clientWs.on("message", (raw) => {
      if (clientClosed || !bridge) return;
      try {
        const parsed = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          text?: string;
        };

        if (parsed.type === "audio" && typeof parsed.data === "string") {
          bridge.sendAudio(parsed.data);
        } else if (
          parsed.type === "text" &&
          typeof parsed.text === "string" &&
          parsed.text.trim()
        ) {
          bridge.sendText(parsed.text);
        }
      } catch (err) {
        console.error("Failed to process client WebSocket message:", err);
      }
    });

    clientWs.on("close", () => {
      clientClosed = true;
      if (bridge) {
        bridge.close();
        bridge = null;
      }
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
