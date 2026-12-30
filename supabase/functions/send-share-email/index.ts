// TerraVault — send-share-email
// Emails a named-person share invitation straight to the recipient's inbox.
// Only the person who created the share (or an administrator) can trigger it.
// Secrets (set in Supabase -> Edge Functions -> Secrets, never in the repo):
//   Option A (Google Apps Script, uses your Gmail):
//     APPS_SCRIPT_URL      the Web App URL (ends in /exec)
//     APPS_SCRIPT_SECRET   a long random text, the same as in the script
//   Option B (Brevo):
//     BREVO_API_KEY, MAIL_FROM_EMAIL (a sender verified in Brevo)
//   MAIL_FROM_NAME     optional, defaults to "TerraVault by Terraviva"
//   SITE_URL           optional, defaults to https://terra-vault-zeta.vercel.app
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const apiKey = Deno.env.get("BREVO_API_KEY");
    const fromEmail = Deno.env.get("MAIL_FROM_EMAIL");
    const gsUrl = Deno.env.get("APPS_SCRIPT_URL");
    const gsSecret = Deno.env.get("APPS_SCRIPT_SECRET");
    const useScript = !!(gsUrl && gsSecret);
    if (!useScript && !(apiKey && fromEmail)) return json({ error: "not_configured" }, 503);

    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: u } = await admin.auth.getUser(jwt);
    const user = u?.user;
    if (!user) return json({ error: "Please sign in again." }, 401);

    const { share_id, lang } = await req.json();
    if (typeof share_id !== "string") return json({ error: "Invalid request." }, 400);

    const { data: share } = await admin.from("shares").select("*").eq("id", share_id).maybeSingle();
    if (!share || !share.shared_with_email || share.revoked_at) return json({ error: "Share not found." }, 404);
    const { data: me } = await admin.from("profiles").select("full_name,email,role").eq("id", user.id).maybeSingle();
    const isAdm = me && ["super_admin", "org_admin"].includes(me.role);
    if (share.created_by !== user.id && !isAdm) return json({ error: "Not allowed." }, 403);
    if (Date.now() - new Date(share.created_at).getTime() > 24 * 3600 * 1000) {
      return json({ error: "This share is too old to email. Create a new one." }, 400);
    }

    let title = "a file";
    if (share.asset_id) {
      const { data } = await admin.from("assets").select("title").eq("id", share.asset_id).maybeSingle();
      if (data?.title) title = data.title;
    } else if (share.collection_id) {
      const { data } = await admin.from("collections").select("name").eq("id", share.collection_id).maybeSingle();
      if (data?.name) title = data.name;
    }

    const site = (Deno.env.get("SITE_URL") || "https://terra-vault-zeta.vercel.app").replace(/\/+$/, "");
    const link = `${site}/#/s/${share.token}`;
    const sender = me?.full_name || me?.email || "A Terraviva colleague";
    const sw = lang === "sw";
    const ends = share.expires_at
      ? new Date(share.expires_at).toISOString().slice(0, 10)
      : null;

    const T = sw
      ? { subj: `${sender} amekushirikisha: ${title}`, hi: "Habari,", line: `${esc(sender)} amekushirikisha <b>${esc(title)}</b> kupitia TerraVault ya Terraviva.`,
          btn: "Fungua ufikiaji", sign: "Ingia kwa barua pepe hii (" + esc(share.shared_with_email) + ") ili kufungua. Ikiwa huna akaunti, tafadhali tuandikie.",
          exp: ends ? `Ufikiaji unaisha: ${ends}.` : "", note: "Ujumbe", foot: "Kulinda Mazingira, Kuwezesha Jamii." }
      : { subj: `${sender} shared with you: ${title}`, hi: "Hello,", line: `${esc(sender)} shared <b>${esc(title)}</b> with you on Terraviva's TerraVault.`,
          btn: "Open shared item", sign: "Sign in with this email address (" + esc(share.shared_with_email) + ") to open it. If you do not have an account yet, please reply to this email.",
          exp: ends ? `Access ends on ${ends}.` : "", note: "Message", foot: "Protecting Nature, Empowering Communities." };

    const noteHtml = share.note
      ? `<p style="background:#f1f7f4;border-left:4px solid #006E70;padding:10px 14px;margin:16px 0"><b>${T.note}:</b> ${esc(share.note)}</p>` : "";
    const htmlBody = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#1c2b2b">
      <div style="background:#006E70;color:#FEFFF1;padding:18px 22px;border-radius:10px 10px 0 0;font-size:20px;font-weight:bold">TerraVault by Terraviva</div>
      <div style="border:1px solid #dfe8e4;border-top:0;padding:22px;border-radius:0 0 10px 10px;line-height:1.55">
        <p>${T.hi}</p><p>${T.line}</p>${noteHtml}
        <p style="margin:24px 0"><a href="${esc(link)}" style="background:#006E70;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold">${T.btn}</a></p>
        <p style="font-size:14px">${T.sign}</p>
        ${T.exp ? `<p style="font-size:14px">${T.exp}</p>` : ""}
        <p style="font-size:12px;color:#6a7b77;word-break:break-all">${esc(link)}</p>
        <hr style="border:0;border-top:1px solid #dfe8e4"><p style="font-size:12px;color:#6a7b77">${T.foot}</p>
      </div></div>`;

    if (useScript) {
      const r = await fetch(gsUrl!, {
        method: "POST",
        redirect: "follow",
        headers: { "content-type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          secret: gsSecret,
          to: share.shared_with_email,
          subject: T.subj,
          html: htmlBody,
          replyTo: me?.email || "",
          fromName: Deno.env.get("MAIL_FROM_NAME") || "TerraVault by Terraviva",
        }),
      });
      const out = await r.json().catch(() => ({}));
      if (!r.ok || !out.ok) {
        console.error("apps-script", r.status, JSON.stringify(out));
        return json({ error: "send_failed" }, 502);
      }
    } else {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": apiKey!, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          sender: { email: fromEmail, name: Deno.env.get("MAIL_FROM_NAME") || "TerraVault by Terraviva" },
          to: [{ email: share.shared_with_email }],
          replyTo: me?.email ? { email: me.email, name: sender } : undefined,
          subject: T.subj,
          htmlContent: htmlBody,
        }),
      });
      if (!r.ok) {
        console.error("brevo", r.status, await r.text());
        return json({ error: "send_failed" }, 502);
      }
    }
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "Unexpected error." }, 500);
  }
});
