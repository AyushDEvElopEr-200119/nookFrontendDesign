import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import SignUpForm from "@/components/auth/SignUpForm";
import { footerCtaImage } from "@/lib/data";
import { safeNext } from "@/lib/query";

export const metadata: Metadata = { title: "Create an account | Nook" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SignUpPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  return (
    <AuthShell
      image={footerCtaImage}
      eyebrow="Free forever · No spam"
      quote={{ text: "The price alert pinged me the night before our trip — same hotel, 18% cheaper. I'm never booking without it again.", name: "Daniel K.", trip: "Family trip to Dubai" }}
    >
      <SignUpForm next={next} />
    </AuthShell>
  );
}
