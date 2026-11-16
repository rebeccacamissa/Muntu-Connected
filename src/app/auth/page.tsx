import { AnimatedPage } from "@/components/fx/AnimatedPage";
import type { Metadata } from "next";
import { AuthForms } from "./AuthForms";

export const metadata: Metadata = { title: "Log in or sign up" };

async function AuthPageContent({ searchParams }: PageProps<"/auth">) {
  const sp = await searchParams;
  const mode = sp.mode === "signup" ? "signup" : "login";
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="display-heading text-center text-4xl sm:text-5xl">{mode === "signup" ? <>Join <span className="text-gradient">Muntu Connected</span></> : <>Welcome <span className="text-gradient">back</span></>}</h1>
      <div className="geo-rule mx-auto mt-3 w-28" aria-hidden />
      <AuthForms initialMode={mode} showDemo={process.env.NODE_ENV !== "production"} />
    </div>
  );
}

export default function AuthPage(props: PageProps<"/auth">) {
  return (
    <AnimatedPage>
      <AuthPageContent {...props} />
    </AnimatedPage>
  );
}
