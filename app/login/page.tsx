"use client";

import { FormEvent, useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  const [email, setEmail] = useState(""); const [message, setMessage] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); setLoading(true); const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/dashboard` } }); setMessage(error?.message || "Check your inbox for your magic link."); setLoading(false); }
  async function google() { await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/dashboard` } }); }
  return <main className="grain flex min-h-screen items-center justify-center p-6"><div className="w-full max-w-md"><a href="/" className="text-sm font-bold text-ink/60"><ArrowLeft className="mr-1 inline h-4 w-4" /> Back home</a><div className="mt-7 rounded-3xl border border-ink/10 bg-white p-8 shadow-xl"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint"><Mail /></div><h1 className="mt-6 text-3xl font-black">Your trial radar awaits.</h1><p className="mt-2 text-ink/60">Sign in to get your unique forwarding address.</p><button onClick={google} className="mt-8 w-full rounded-xl border border-ink/15 py-3 font-bold hover:bg-ink/5">Continue with Google</button><div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-ink/35"><span className="h-px flex-1 bg-ink/10" /> or <span className="h-px flex-1 bg-ink/10" /></div><form onSubmit={submit}><label className="label">Email address</label><input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="input" /><button disabled={loading} className="mt-3 w-full rounded-xl bg-ink py-3 font-bold text-white disabled:opacity-50">{loading ? "Sending…" : "Send magic link"}</button></form>{message && <p className="mt-4 rounded-xl bg-mint p-3 text-sm font-bold">{message}</p>}</div></div></main>;
}
