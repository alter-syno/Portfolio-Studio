export interface AdminWelcomeEmailInput {
  toEmail: string;
  toName: string;
  username: string;
  roleName: string;
  invitedByName: string;
}

const ROLE_DISPLAY: Record<string, string> = {
  SUPER_ADMIN: "Owner (Full Access)",
  EDITOR: "Editor (Content Only)",
  VIEWER: "Viewer (Read Only)",
};

export class BrevoEmailService {
  private readonly apiKey: string | undefined;
  private readonly senderEmail: string | undefined;
  private readonly senderName: string;
  private readonly siteUrl: string;

  constructor() {
    this.apiKey = process.env.BREVO_API_KEYS || process.env.BREVO_API_KEY;
    this.senderEmail = process.env.BREVO_SENDER_EMAIL;
    this.senderName = process.env.BREVO_SENDER_NAME || "Jhon Ladines";
    this.siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://www.jhonladines.top"
    ).replace(/\/+$/, "");
  }

  public renderEditorialLayout(params: {
    eyebrow: string;
    heading: string;
    headingItalic?: string;
    bodyHtml: string;
    ctaLabel?: string;
    ctaUrl?: string;
    footerNote: string;
  }): string {
    const starIconUrl = `${this.siteUrl}/icons/home.png?v=2`;
    const flowerIconUrl = `${this.siteUrl}/icons/about.png?v=2`;
    const ctaBlock =
      params.ctaLabel && params.ctaUrl
        ? `<div style="margin-top:12px;"><a href="${params.ctaUrl}" style="display:inline-block;background:#161513;color:#ece5da;text-decoration:none;font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;letter-spacing:0.03em;padding:7px 14px;border:1px solid #161513;">${this.escapeHtml(params.ctaLabel)} &rarr;</a></div>`
        : "";

    return `<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<style>
@media only screen and (max-width:480px){
  .mail-wrap{padding:10px 6px !important;}
  .mail-card{padding:14px 12px !important;box-shadow:3px 4px 0 #161513 !important;}
  .mail-h1{font-size:18px !important;line-height:1.2 !important;}
  .mail-kv td{display:block !important;width:100% !important;text-align:left !important;padding:1px 0 !important;}
  .mail-kv tr td:first-child{padding-top:4px !important;font-size:9.5px !important;text-transform:uppercase !important;}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:#ece5da;">
  <div class="mail-wrap" style="margin:0;padding:16px 10px;background-color:#ece5da;background-image:linear-gradient(to right,rgba(22,21,19,0.045) 1px,transparent 1px),linear-gradient(to bottom,rgba(22,21,19,0.045) 1px,transparent 1px);background-size:32px 32px;color:#161513;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:440px;margin:0 auto;">
      <tr>
        <td style="padding-bottom:6px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="font-family:Georgia,'Times New Roman',serif;font-size:14px;color:#161513;line-height:1;">
                <img src="${starIconUrl}" width="16" height="16" alt="" style="display:inline-block;vertical-align:middle;margin-right:6px;border:0;" /><span style="vertical-align:middle;">Jhon <em style="font-style:italic;">Ladines</em></span>
              </td>
              <td align="right" style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;color:#787166;">
                ${this.escapeHtml(params.eyebrow)}
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td class="mail-card" style="background:#f3ede2;border:1px solid #161513;box-shadow:4px 5px 0 #161513;padding:16px 16px;">
          <div style="height:2px;width:28px;background:#c15f3c;margin-bottom:9px;"></div>
          <h1 class="mail-h1" style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:19px;line-height:1.18;font-weight:400;letter-spacing:-0.015em;color:#161513;">
            ${this.escapeHtml(params.heading)}${
              params.headingItalic
                ? ` <em style="font-style:italic;color:#35523e;">${this.escapeHtml(params.headingItalic)}</em>`
                : ""
            }
          </h1>
          <div style="height:1px;background:rgba(22,21,19,0.16);margin:8px 0 10px;"></div>
          ${params.bodyHtml}
          ${ctaBlock}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;border-top:1px solid rgba(22,21,19,0.16);padding-top:8px;">
            <tr>
              <td style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:9.5px;color:#787166;line-height:1.4;">
                <img src="${flowerIconUrl}" width="14" height="14" alt="" style="display:inline-block;vertical-align:middle;margin-right:4px;border:0;" /><span style="vertical-align:middle;">${this.escapeHtml(params.footerNote)}</span>
              </td>
              <td align="right" style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:9.5px;color:#787166;">
                <a href="${this.siteUrl}" style="color:#161513;text-decoration:underline;">jhonladines.top</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </div>
</body>
</html>`;
  }

  public async sendAdminWelcomeEmail(
    input: AdminWelcomeEmailInput
  ): Promise<{ sent: boolean; reason?: string }> {
    if (!this.apiKey || !this.senderEmail) {
      return { sent: false, reason: "Email service not configured." };
    }

    const roleLabel = ROLE_DISPLAY[input.roleName] ?? input.roleName;
    const loginUrl = `${this.siteUrl}/admin/login`;

    const bodyHtml = `
      <p style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11.5px;line-height:1.55;color:#3f3b35;margin:0 0 10px;">
        ${this.escapeHtml(input.invitedByName)} invited you to collaborate inside Portfolio Studio.
      </p>
      <table class="mail-kv" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;background:#ece5da;border:1px solid rgba(22,21,19,0.2);padding:6px 10px;">
        <tr>
          <td style="padding:3px 0;color:#787166;">Username</td>
          <td align="right" style="padding:3px 0;color:#161513;"><strong>@${this.escapeHtml(input.username)}</strong></td>
        </tr>
        <tr>
          <td style="padding:3px 0;color:#787166;">Email</td>
          <td align="right" style="padding:3px 0;color:#161513;word-break:break-all;">${this.escapeHtml(input.toEmail)}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;color:#787166;">Access</td>
          <td align="right" style="padding:3px 0;color:#35523e;"><strong>${this.escapeHtml(roleLabel)}</strong></td>
        </tr>
      </table>
      <p style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;line-height:1.55;color:#3f3b35;margin:10px 0 0;">
        Sign in with your username or email and password, or continue with Google.
      </p>
    `;

    const htmlContent = this.renderEditorialLayout({
      eyebrow: "STUDIO INVITE",
      heading: "Welcome to Studio,",
      headingItalic: input.toName,
      bodyHtml,
      ctaLabel: "Open Portfolio Studio",
      ctaUrl: loginUrl,
      footerNote: "Portfolio Studio · Team Access",
    });

    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": this.apiKey,
        },
        body: JSON.stringify({
          sender: { name: this.senderName, email: this.senderEmail },
          to: [{ email: input.toEmail, name: input.toName }],
          subject: "You have been added to Portfolio Studio",
          htmlContent,
        }),
      });

      if (!res.ok) {
        return { sent: false, reason: `Brevo returned ${res.status}` };
      }
      return { sent: true };
    } catch {
      return { sent: false, reason: "Network error sending email" };
    }
  }

  public async sendContactEmails(input: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<{ ownerNotified: boolean; senderConfirmed: boolean }> {
    if (!this.apiKey || !this.senderEmail) {
      return { ownerNotified: false, senderConfirmed: false };
    }

    const ownerEmail = "contact@jhonladines.top";

    const ownerBody = `
      <table class="mail-kv" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;background:#ece5da;border:1px solid rgba(22,21,19,0.2);padding:6px 10px;margin-bottom:10px;">
        <tr>
          <td style="padding:2.5px 0;color:#787166;">Sender</td>
          <td align="right" style="padding:2.5px 0;color:#161513;"><strong>${this.escapeHtml(input.name)}</strong></td>
        </tr>
        <tr>
          <td style="padding:2.5px 0;color:#787166;">Reply-To</td>
          <td align="right" style="padding:2.5px 0;color:#161513;word-break:break-all;">${this.escapeHtml(input.email)}</td>
        </tr>
      </table>
      <div style="border-left:2px solid #c15f3c;padding:8px 10px;background:#ece5da;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11.5px;line-height:1.55;color:#161513;white-space:pre-wrap;word-break:break-word;">${this.escapeHtml(input.message)}</div>
    `;

    const ownerHtml = this.renderEditorialLayout({
      eyebrow: "NEW INQUIRY",
      heading: input.subject,
      bodyHtml: ownerBody,
      ctaLabel: `Reply to ${input.name}`,
      ctaUrl: `mailto:${encodeURIComponent(input.email)}?subject=${encodeURIComponent(`Re: ${input.subject}`)}`,
      footerNote: "Portfolio Inbox",
    });

    const senderBody = `
      <p style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11.5px;line-height:1.55;color:#3f3b35;margin:0 0 10px;">
        Your message regarding <strong>${this.escapeHtml(input.subject)}</strong> was received. I will reply directly to ${this.escapeHtml(input.email)}.
      </p>
      <div style="border-left:2px solid #35523e;padding:8px 10px;background:#ece5da;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;line-height:1.55;color:#3f3b35;white-space:pre-wrap;word-break:break-word;">${this.escapeHtml(input.message)}</div>
    `;

    const senderHtml = this.renderEditorialLayout({
      eyebrow: "RECEIVED",
      heading: "Thanks for reaching out,",
      headingItalic: input.name,
      bodyHtml: senderBody,
      ctaLabel: "Visit Portfolio",
      ctaUrl: this.siteUrl,
      footerNote: ownerEmail,
    });

    const postEmail = async (
      payload: Record<string, unknown>
    ): Promise<boolean> => {
      try {
        const res = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-key": this.apiKey!,
          },
          body: JSON.stringify(payload),
        });
        return res.ok;
      } catch {
        return false;
      }
    };

    const [ownerNotified, senderConfirmed] = await Promise.all([
      postEmail({
        sender: { name: this.senderName, email: this.senderEmail },
        to: [{ email: ownerEmail, name: "Jhon Ladines" }],
        replyTo: { email: input.email, name: input.name },
        subject: `[Portfolio Contact] ${input.subject}`,
        htmlContent: ownerHtml,
      }),
      postEmail({
        sender: { name: this.senderName, email: this.senderEmail },
        to: [{ email: input.email, name: input.name }],
        replyTo: { email: ownerEmail, name: "Jhon Ladines" },
        subject: `We received your message: ${input.subject}`,
        htmlContent: senderHtml,
      }),
    ]);

    return { ownerNotified, senderConfirmed };
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
}

export const brevoEmailService = new BrevoEmailService();
