import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { config } from '../config.js';

let mailer = null;
if (config.smtp.host) {
  mailer = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.password } : undefined,
  });
}

let smsClient = null;
if (config.twilio.sid && config.twilio.token) {
  smsClient = twilio(config.twilio.sid, config.twilio.token);
}

export async function sendEmail(to, subject, text) {
  if (!mailer) return false;
  const info = await mailer.sendMail({ from: config.smtp.from, to, subject, text });
  return info.messageId != null;
}

export async function sendSms(to, body) {
  if (!smsClient || !config.twilio.from) return false;
  const msg = await smsClient.messages.create({ from: config.twilio.from, to, body });
  return !!msg.sid;
}
