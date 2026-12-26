import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transport;
export const mailConfigured = () => Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

export async function sendMail({ to, subject, text, replyTo }) {
  if (!mailConfigured() || !to) return false;
  transport ||= nodemailer.createTransport({
    host: env.smtp.host, port: env.smtp.port, secure: env.smtp.port === 465,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
  await transport.sendMail({ from: env.smtp.from, to, subject, text, replyTo });
  return true;
}
