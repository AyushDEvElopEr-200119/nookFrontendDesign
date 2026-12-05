import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import SignInForm from "@/components/auth/SignInForm";
import { featureImages } from "@/lib/data";
import { safeNext } from "@/lib/query";

export const metadata: Metadata = { title: "Sign in | Nook" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SignInPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  return (
    <AuthShell
      image={featureImages.reserve}
      eyebrow="Members save up to 10%"
      quote={{ text: "Signed in, unlocked a member rate and saved $64 on our Lisbon weekend. Took two minutes.", name: "Priya S.", trip: "4 nights in Lisbon" }}
    >
      <SignInForm next={next} />
    </AuthShell>
  );
}
