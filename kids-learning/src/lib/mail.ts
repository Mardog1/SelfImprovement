import "server-only";
import nodemailer from "nodemailer";

// Mail goes out through a Gmail account made for the site (GMAIL_USER and a Google "app password").
// Another service can take over with SMTP_URL (smtps://user:password@host) and MAIL_FROM.

const from = () => process.env.MAIL_FROM || process.env.GMAIL_USER || "";

/** False until the owner has set up an account: then the owner makes the links by hand in /admin. */
export const mailReady = () => Boolean(from() && (process.env.SMTP_URL || (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)));

export async function sendMail(to: string, subject: string, text: string) {
  // Google shows the password in groups of four; the spaces are not part of it.
  const transport = process.env.SMTP_URL
    ? nodemailer.createTransport(process.env.SMTP_URL)
    : nodemailer.createTransport({ service: "gmail", auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "") } });
  await transport.sendMail({ from: { name: "Тоглоод сурцгаая", address: from() }, to: { name: "", address: to }, subject, text });
}
