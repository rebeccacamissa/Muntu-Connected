import { AnimatedPage } from "@/components/fx/AnimatedPage";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, dashboardFor } from "@/lib/auth";
import { VerifyForm } from "./VerifyForm";

export const metadata: Metadata = { title: "Verify your email" };

async function VerifyPageContent({ searchParams }: PageProps<"/auth/verify">) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (user?.verified) redirect(dashboardFor(user.role));
  const email = (typeof sp.email === "string" ? sp.email : user?.email) ?? "";
  const devCode = process.env.NODE_ENV !== "production" && typeof sp.dev === "string" ? sp.dev : undefined;

  return (
    <div className="mx-auto max-w-md">
      <h1 className="display-heading text-center text-4xl">Check your <span className="text-gradient">email</span></h1>
      <div className="geo-rule mx-auto mt-3 w-28" aria-hidden />
      <VerifyForm email={email} devCode={devCode} />
    </div>
  );
}

export default function VerifyPage(props: PageProps<"/auth/verify">) {
  return (
    <AnimatedPage>
      <VerifyPageContent {...props} />
    </AnimatedPage>
  );
}
