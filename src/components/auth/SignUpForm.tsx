"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, MailCheck, PartyPopper } from "lucide-react";
import { account } from "@/lib/account";
import { Divider, Field, inputClass, isEmail, PasswordInput, SocialButtons, SubmitButton, wait } from "./fields";

const RULES = [
  { label: "8+ characters", test: (p: string) => p.length >= 8 },
  { label: "A number", test: (p: string) => /\d/.test(p) },
  { label: "An uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "A symbol", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];
const LEVELS = [
  { label: "Too weak", color: "bg-red-500" },
  { label: "Weak", color: "bg-red-500" },
  { label: "Fair", color: "bg-amber-500" },
  { label: "Good", color: "bg-good" },
  { label: "Strong", color: "bg-good" },
];

type Errors = { name?: string; email?: string; password?: string; terms?: string };

export default function SignUpForm({ next }: { next: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [deals, setDeals] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<null | "email" | string>(null);
  const [resent, setResent] = useState(false);

  const passed = RULES.filter((r) => r.test(password)).length;
  const level = LEVELS[password ? passed : 0];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {
      name: name.trim().length >= 2 ? undefined : "Tell us your name.",
      email: isEmail(email) ? undefined : "Enter a valid email address.",
      password: passed >= 3 ? undefined : "Choose a stronger password.",
      terms: terms ? undefined : "Please accept the terms to continue.",
    };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setBusy("form");
    await wait(1000);
    setBusy(null);
    account.signIn({ name: name.trim(), email });
    setDone("email");
  };

  const social = async (p: string) => {
    setBusy(p);
    await wait(900);
    setBusy(null);
    account.signIn({ name: `${p} traveller`, email: `traveller@${p.toLowerCase()}.example` });
    setDone(p);
  };

  if (done) {
    const first = name.trim().split(" ")[0];
    return (
      <div className="animate-fade-up text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-lavender text-brand">
          {done === "email" ? <MailCheck className="size-8" /> : <PartyPopper className="size-8" />}
        </span>
        <h1 className="mt-5 text-3xl font-semibold">{done === "email" ? `Almost done${first ? `, ${first}` : ""}!` : "You're in!"}</h1>
        <p className="mt-2 text-muted">
          {done === "email" ? (
            <>
              We sent a confirmation link to <b className="text-ink">{email}</b>. Open it to activate your account.
            </>
          ) : (
            <>Your Nook account is linked to {done}. Member prices are unlocked.</>
          )}
        </p>

        <div className="mt-6 rounded-2xl bg-cream p-5 text-left text-sm">
          <p className="font-semibold">Your member perks</p>
          <ul className="mt-3 space-y-2">
            {["Member prices on thousands of hotels", "Price-drop alerts for saved stays", "One list for all your trips"].map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Check className="size-4 text-good" /> {p}
              </li>
            ))}
          </ul>
        </div>

        <Link href={next} className="mt-6 block rounded-2xl bg-brand py-3.5 font-semibold text-white hover:bg-brand-dark">
          Start exploring
        </Link>
        {done === "email" && (
          <button onClick={() => setResent(true)} disabled={resent} className="mt-4 text-sm font-semibold text-brand disabled:text-muted">
            {resent ? "Email sent again ✓" : "Didn't get it? Resend email"}
          </button>
        )}
        <p className="mt-4 text-xs text-muted">Demo sign-up — no account was created.</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand">Join for free</p>
      <h1 className="mt-2 text-4xl font-semibold leading-tight">Create your account</h1>
      <p className="mt-2 text-muted">
        Already a member?{" "}
        <Link href={`/signin${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>

      <div className="mt-8">
        <SocialButtons onPick={social} busy={busy} />
      </div>
      <Divider>or sign up with email</Divider>

      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Full name" error={errors.name}>
          <input value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} autoComplete="name" placeholder="Alex Morgan" className={inputClass} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} autoComplete="email" placeholder="you@example.com" className={inputClass} />
        </Field>
        <Field label="Password" error={errors.password}>
          <PasswordInput value={password} onChange={setPassword} invalid={!!errors.password} autoComplete="new-password" />
        </Field>

        {/* Strength */}
        <div aria-live="polite">
          <div className="flex gap-1.5">
            {RULES.map((_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full transition ${password && i < passed ? level.color : "bg-ink/10"}`} />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            {password && <b className="mr-auto">{level.label}</b>}
            {RULES.map((r) => {
              const ok = r.test(password);
              return (
                <span key={r.label} className={`flex items-center gap-1 ${ok ? "text-good" : "text-muted"}`}>
                  <Check className={`size-3 ${ok ? "" : "opacity-30"}`} /> {r.label}
                </span>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 size-4 accent-brand" />
            <span>
              I agree to Nook&apos;s <a className="font-semibold underline">Terms</a> and <a className="font-semibold underline">Privacy Policy</a>.
            </span>
          </label>
          {errors.terms && <p className="-mt-1 pl-6 text-xs text-red-600">{errors.terms}</p>}
          <label className="flex cursor-pointer items-start gap-2.5">
            <input type="checkbox" checked={deals} onChange={(e) => setDeals(e.target.checked)} className="mt-0.5 size-4 accent-brand" />
            <span className="text-muted">Send me deals and travel inspiration. Unsubscribe any time.</span>
          </label>
        </div>

        <SubmitButton busy={busy === "form"}>Create account</SubmitButton>
      </form>
    </div>
  );
}
