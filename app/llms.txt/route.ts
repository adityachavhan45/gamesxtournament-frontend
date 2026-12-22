import { llmsTxt } from "@/lib/server/llmsTxt";

/** /llms.txt: a plain-language map of the site for AI assistants (ChatGPT, Claude, Perplexity, Gemini). */
export async function GET() {
  return new Response(await llmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
