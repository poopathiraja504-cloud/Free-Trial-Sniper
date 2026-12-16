import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const db = getAdminClient(); const now = new Date();
    const { data: trials, error } = await db.from("trials").select("*, profiles!inner(email, reminder_hours_before)").eq("status", "active").eq("reminder_sent", false).lte("trial_end_date", new Date(now.getTime() + 72 * 3600000).toISOString()).gt("trial_end_date", now.toISOString());
    if (error) throw error; const resend = new Resend(process.env.RESEND_API_KEY); let sent = 0;
    for (const trial of trials || []) { const hours = trial.profiles.reminder_hours_before || 48; if (new Date(trial.trial_end_date).getTime() - now.getTime() > hours * 3600000) continue; await resend.emails.send({ from: process.env.RESEND_FROM_EMAIL!, to: trial.profiles.email, subject: `Action needed: ${trial.service_name} renews soon`, html: `<div style="font-family:Arial;max-width:560px"><p>FREE-TRIAL SNIPER</p><h1>Your ${trial.service_name} trial ends soon.</h1><p>You will be charged <strong>${trial.currency} ${trial.renewal_price ?? "an unknown amount"}</strong> on <strong>${new Date(trial.trial_end_date).toUTCString()}</strong>.</p><p><a href="${trial.cancel_url}" style="background:#10233f;color:white;padding:14px 22px;text-decoration:none;border-radius:8px;display:inline-block">Cancel Now</a></p></div>` }); await db.from("trials").update({ reminder_sent: true }).eq("id", trial.id); sent++; }
    return NextResponse.json({ ok: true, sent });
  } catch (error) { console.error("Reminder cron error", error); return NextResponse.json({ error: "Reminder job failed" }, { status: 500 }); }
}
