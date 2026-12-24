"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Auth, Field } from "@/components/auth";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      if (reset) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/reset-password/",
        });
        if (resetError) throw resetError;
        setMessage("If an account exists for this email, a password reset link has been sent.");
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;
      if (!data.session) {
        throw new Error("Login response received, but no active session was saved. Please try again.");
      }

      // Confirm persistence before leaving the login screen (important in Android WebView).
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) {
        throw new Error("Your login session could not be saved on this device. Please update the app and try again.");
      }

      router.replace("/dashboard/");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Login failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Auth
      title={reset ? "Reset your password" : "Welcome back"}
      sub={reset ? "We will email you a secure password reset link." : "Continue your Hifz journey"}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" type="email" value={email} set={setEmail} />
        {!reset && <Field label="Password" type="password" value={password} set={setPassword} />}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-emerald-900 p-3 font-bold text-white disabled:opacity-60">
          {busy ? (reset ? "Sending…" : "Signing in…") : (reset ? "Send reset link" : "Sign in")}
        </button>
      </form>
      <button
        type="button"
        onClick={() => { setReset((value) => !value); setError(""); setMessage(""); }}
        className="mt-4 block w-full text-center text-sm font-semibold text-emerald-800"
      >
        {reset ? "Back to sign in" : "Forgot password?"}
      </button>
      <p className="mt-5 text-center text-sm text-slate-500">
        New here? <Link className="font-bold text-emerald-800" href="/register">Create account</Link>
      </p>
    </Auth>
  );
}
