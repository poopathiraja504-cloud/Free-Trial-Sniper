import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { fallbackCancelUrl, parseTrialEmail } from "@/lib/parser";
import { getAdminClient } from "@/lib/supabase/admin";

function validSignature(request: NextRequest, raw: string) { const secret = process.env.INBOUND_WEBHOOK_SECRET; if (!secret) return false; const signature = request.headers.get("x-inbound-signature") || ""; const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex"); return signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected)); }

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validSignature(request, raw)) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  try {
    const payload = JSON.parse(raw) as { to?: string | string[]; subject?: string; text?: string; html?: string; received_at?: string };
    const recipient = Array.isArray(payload.to) ? payload.to[0] : payload.to;
    const address = recipient?.match(/[\w.+-]+@[\w.-]+/i)?.[0]?.toLowerCase();
    if (!address) return NextResponse.json({ error: "Recipient is required" }, { status: 400 });
    const supabase = getAdminClient();
    const { data: profile } = await supabase.from("profiles").select("id").eq("forwarding_address", address).maybeSingle();
    if (!profile) return NextResponse.json({ error: "Unknown forwarding address" }, { status: 404 });
    const subject = payload.subject || "Forwarded trial email"; const body = payload.text || payload.html?.replace(/<[^>]+>/g, " ") || ""; const receivedAt = new Date(payload.received_at || Date.now());
    const parsed = await parseTrialEmail(subject, body, receivedAt);
    if (!parsed.is_trial_email || !parsed.service_name || !parsed.trial_end_date) return NextResponse.json({ ok: true, ignored: true, message: "Email was not recognized as a trial." });
    const { error } = await supabase.from("trials").insert({ user_id: profile.id, service_name: parsed.service_name, trial_end_date: parsed.trial_end_date, renewal_price: parsed.renewal_price, currency: parsed.currency || "USD", cancel_url: parsed.cancel_url || fallbackCancelUrl(parsed.service_name), raw_email_subject: subject });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) { console.error("Inbound email error", error); return NextResponse.json({ error: "Unable to process email" }, { status: 500 }); }
}
