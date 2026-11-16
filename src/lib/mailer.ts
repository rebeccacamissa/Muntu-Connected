/**
 * Verification email sender.
 *
 * - If RESEND_API_KEY + MAIL_FROM are set, sends via the Resend HTTP API.
 * - Otherwise (local dev) the code is printed to the server console, and in
 *   non-production builds is also returned so the verify screen can show it.
 */
export async function sendVerificationEmail(to: string, name: string, code: string): Promise<{ delivered: boolean; devCode?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  const subject = "Your Muntu Connected verification code";
  const text = `Sawubona ${name},\n\nYour Muntu Connected verification code is ${code}.\nIt expires in 15 minutes. If you didn't sign up, ignore this email.\n`;

  if (key && from) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
    });
    if (!res.ok) throw new Error(`Email provider error ${res.status}`);
    return { delivered: true };
  }

  console.info(`[mailer:dev] verification code for ${to}: ${code}`);
  return { delivered: false, devCode: process.env.NODE_ENV !== "production" ? code : undefined };
}
