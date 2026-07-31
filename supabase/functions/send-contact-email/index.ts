import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * Forwards a contact form submission to pkrishnan0704@gmail.com via
 * Resend. The message itself is persisted by the frontend into the
 * `contact_messages` table, so this function is purely a mailer — if
 * delivery fails, the message is not lost.
 *
 * Setup (one-time):
 *   1. Sign up at https://resend.com
 *   2. Create an API key
 *   3. Set it as a Supabase function secret:
 *        supabase secrets set RESEND_API_KEY=re_xxx
 *   4. Until a custom domain is verified with Resend, the sender must be
 *      `onboarding@resend.dev` — free tier delivers from that address.
 *      Once a domain is verified, update TO_FROM below to something like
 *      `Pranav Krishnan <hello@yourdomain.com>`.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const TO_EMAIL = "pkrishnan0704@gmail.com";
const TO_FROM = "Portfolio <onboarding@resend.dev>";

const escapeHtml = (input: string) =>
  input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const apiKey = Deno.env.get("RESEND_API_KEY");

    // If Resend isn't configured yet, soft-succeed — the message is
    // already in the database, so the admin can retrieve it by hand.
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          success: true,
          delivered: false,
          note: "RESEND_API_KEY not set; message stored but not emailed.",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const safeName = escapeHtml(String(name));
    const safeEmail = escapeHtml(String(email));
    const safeMessage = escapeHtml(String(message)).replace(/\n/g, "<br/>");

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
        <p style="color: #666; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase; margin: 0 0 16px;">— Portfolio</p>
        <h1 style="font-family: Georgia, serif; font-size: 22px; margin: 0 0 24px; color: #111;">New message from ${safeName}</h1>
        <div style="font-size: 15px; line-height: 1.7; color: #222; white-space: pre-wrap;">${safeMessage}</div>
        <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;" />
        <p style="font-size: 12px; color: #888; margin: 0;">
          Reply directly to this email to reach <a href="mailto:${safeEmail}" style="color: #555;">${safeEmail}</a>.
        </p>
      </div>
    `;

    const text = `New message from ${name} <${email}>\n\n${message}\n\n— Reply to ${email}`;

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: TO_FROM,
        to: [TO_EMAIL],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        html,
        text,
      }),
    });

    if (!resendRes.ok) {
      const detail = await resendRes.text();
      return new Response(
        JSON.stringify({
          success: true,
          delivered: false,
          error: `Resend error: ${detail}`,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({ success: true, delivered: true }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
