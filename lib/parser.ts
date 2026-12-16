import OpenAI from "openai";

export type ParsedTrial = { service_name: string | null; trial_end_date: string | null; renewal_price: number | null; currency: string | null; cancel_url: string | null; is_trial_email: boolean; confidence: number; };
const schema = { type: "object", additionalProperties: false, properties: { service_name: { type: ["string", "null"] }, trial_end_date: { type: ["string", "null"] }, renewal_price: { type: ["number", "null"] }, currency: { type: ["string", "null"] }, cancel_url: { type: ["string", "null"] }, is_trial_email: { type: "boolean" }, confidence: { type: "number" } }, required: ["service_name", "trial_end_date", "renewal_price", "currency", "cancel_url", "is_trial_email", "confidence"] } as const;

export async function parseTrialEmail(subject: string, body: string, receivedAt: Date): Promise<ParsedTrial> {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0, response_format: { type: "json_schema", json_schema: { name: "trial_email", strict: true, schema } }, messages: [{ role: "system", content: `Extract a free-trial or subscription confirmation. Use ISO 8601 for trial_end_date. If the body says a relative duration such as 7 days, calculate it from received_at. Return is_trial_email false for unrelated mail. Never invent a price or cancellation URL. received_at=${receivedAt.toISOString()}` }, { role: "user", content: `Subject: ${subject}\n\n${body.slice(0, 30000)}` }] });
  return JSON.parse(completion.choices[0]?.message.content || "{}");
}

export function fallbackCancelUrl(service: string) { return `https://www.google.com/search?q=${encodeURIComponent(`${service} cancel subscription`)}`; }
