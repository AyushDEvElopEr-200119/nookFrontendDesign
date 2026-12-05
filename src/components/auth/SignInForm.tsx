"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, MailCheck } from "lucide-react";
import { account } from "@/lib/account";
import { Divider, Field, inputClass, isEmail, PasswordInput, SocialButtons, SubmitButton, wait } from "./fields";

type Mode = "signin" | "forgot" | "sent" | "done";

export default function SignInForm({ next }: { next: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [who, setWho] = useState("");

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = {
      email: isEmail(email) ? undefined : "Enter a valid email address.",
      password: password.length >= 6 ? undefined : "Password must be at least 6 characters.",
    };
    setErrors(errs);
    if (errs.email || errs.password) return;
    setBusy("form");
    await wait(900);
    setBusy(null);
    setWho(email.split("@")[0]);
    account.signIn({ name: email.split("@")[0], email });
    setMode("done");
  };

  const social = async (p: string) => {
    setBusy(p);
    await wait(900);
    setBusy(null);
    setWho(`your ${p} account`);
    account.signIn({ name: `${p} traveller`, email: `traveller@${p.toLowerCase()}.example` });
    setMode("done");
  };

  const sendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setErrors({ email: "Enter a valid email address." });
    setErrors({});
    setBusy("form");
    await wait(900);
    setBusy(null);
    setMode("sent");
  };

  if (mode === "done") {
    return (
      <div className="animate-fade-up text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-good/15 text-good">
          <CheckCircle2 className="size-9" />
        </span>
        <h1 className="mt-5 text-3xl font-semibold">Welcome back!</h1>
        <p className="mt-2 text-muted">
          You&apos;re signed in as <b className="text-ink">{who}</b>. Member prices are now unlocked.
        </p>
        <Link href={next} className="mt-8 block rounded-2xl bg-brand py-3.5 font-semibold text-white hover:bg-brand-dark">
          Continue
        </Link>
        <p className="mt-4 text-xs text-muted">Demo sign-in — no account was checked.</p>
      </div>
    );
  }

  if (mode === "forgot" || mode === "sent") {
    return (
      <div className="animate-fade-up">
        <button onClick={() => setMode("signin")} className="mb-8 flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Back to sign in
        </button>
        <span className="grid size-14 place-items-center rounded-2xl bg-lavender text-brand">
          {mode === "sent" ? <MailCheck className="size-7" /> : <KeyRound className="size-7" />}
        </span>
        {mode === "sent" ? (
          <>
            <h1 className="mt-5 text-3xl font-semibold">Check your inbox</h1>
            <p className="mt-2 text-muted">
              If an account exists for <b className="text-ink">{email}</b>, we&apos;ve sent a link to reset your password. It expires in 30 minutes.
            </p>
            <button onClick={() => setMode("forgot")} className="mt-8 w-full rounded-2xl border border-ink/15 py-3.5 font-semibold hover:bg-cream">
              Use a different email
            </button>
          </>
        ) : (
          <form onSubmit={sendReset} noValidate>
            <h1 className="mt-5 text-3xl font-semibold">Forgot your password?</h1>
            <p className="mt-2 text-muted">Enter your email and we&apos;ll send you a link to set a new one.</p>
            <div className="mt-8 space-y-5">
              <Field label="Email" error={errors.email}>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} autoComplete="email" placeholder="you@example.com" className={inputClass} />
              </Field>
              <SubmitButton busy={busy === "form"}>Send reset link</SubmitButton>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand">Welcome back</p>
      <h1 className="mt-2 text-4xl font-semibold leading-tight">Sign in to Nook</h1>
      <p className="mt-2 text-muted">
        New here?{" "}
        <Link href={`/signup${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand hover:underline">
          Create a free account
        </Link>
      </p>

      <div className="mt-8">
        <SocialButtons onPick={social} busy={busy} />
      </div>
      <Divider>or sign in with email</Divider>

      <form onSubmit={signIn} noValidate className="space-y-5">
        <Field label="Email" error={errors.email}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} autoComplete="email" placeholder="you@example.com" className={inputClass} />
        </Field>
        <Field
          label="Password"
          error={errors.password}
          hint={
            <button type="button" onClick={() => setMode("forgot")} className="text-xs font-semibold text-brand hover:underline">
              Forgot password?
            </button>
          }
        >
          <PasswordInput value={password} onChange={setPassword} invalid={!!errors.password} autoComplete="current-password" />
        </Field>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-brand" />
          Keep me signed in
        </label>

        <SubmitButton busy={busy === "form"}>Sign in</SubmitButton>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        By signing in you agree to our <a className="underline">Terms</a> and <a className="underline">Privacy Policy</a>.
      </p>
    </div>
  );
}
