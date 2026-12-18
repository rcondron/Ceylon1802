import nodemailer from 'nodemailer';
import { config } from './config';
import { escapeHtml } from './engine/text';

const SMTP_HOST = process.env.SMTP_HOST || '';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const SMTP_FROM = process.env.SMTP_FROM || 'Ceylon 1802 <noreply@ceylon1802.com>';

let transporter: nodemailer.Transporter | null = null;

if (SMTP_HOST && SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export function mailConfigured(): boolean {
  return transporter !== null;
}

export function inviteLink(token: string): string {
  const base = (config.baseUrl || `http://localhost:${config.port}`).replace(/\/+$/, '');
  return `${base}/invite/${encodeURIComponent(token)}`;
}

/** Send an invitation. Returns false if no mail server is configured or sending failed (the keeper can pass the link on by hand). */
export async function sendInviteEmail(email: string, token: string, inviterName: string): Promise<boolean> {
  if (!transporter) return false;
  const link = inviteLink(token);
  const who = inviterName.replace(/[\r\n]/g, ' ').slice(0, 60);
  try {
    await transporter.sendMail({
      from: SMTP_FROM,
      to: email,
      subject: `${who} invited you to Ceylon 1802`,
      text: `${who} has invited you to play Ceylon 1802 — a text adventure in the age of spice.\n\nOpen this link to create your account:\n${link}\n\nThis invitation is for ${email} only.`,
      html: `<p><strong>${escapeHtml(who)}</strong> has invited you to play <strong>Ceylon 1802</strong> — a text adventure in the age of spice.</p>`
        + `<p><a href="${escapeHtml(link)}">Create your account</a></p>`
        + `<p style="color:#888;font-size:12px;">This invitation is for ${escapeHtml(email)} only.</p>`,
    });
    return true;
  } catch (err) {
    console.error('[email] Failed to send an invitation:', err instanceof Error ? err.message : err);
    return false;
  }
}
