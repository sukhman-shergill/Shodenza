/**
 * Shodenza Chat API — Custom 100% Offline Edge AI Engine
 * No external APIs used.
 */

import { ShodenzaAI } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // Extract the latest user message
    const lastMessage = messages[messages.length - 1];
    const userQuery = lastMessage?.content || "";

    if (!userQuery) {
      return new Response(JSON.stringify({ error: "No query provided" }), { status: 400 });
    }

    // Process using our custom NLP engine
    const responseText = await ShodenzaAI.chat(userQuery);

    // Return in Vercel AI SDK compatible format so the frontend doesn't break
    // We send it back as a single completed message
    return new Response(
      JSON.stringify(responseText),
      { status: 200, headers: { "Content-Type": "text/plain" } } // Send as raw text to mimic stream end
    );

  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({ error: "AI processing failed. Please try again." }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
