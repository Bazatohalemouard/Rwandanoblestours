import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const hasSmtp = Boolean(env.smtp.host);

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    })
  : null;

function textToHtml(text) {
  return `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">${text
    .split("\n")
    .map((line) => (line ? `<p style="margin:0 0 10px">${line}</p>` : ""))
    .join("")}</div>`;
}

export async function sendMail({ to, subject, text, html }) {
  if (!to) return { skipped: true };

  if (!transporter) {
    console.log(`[mail:dev] to=${to} subject="${subject}"\n${text}`);
    return { skipped: true };
  }

  return transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html: html || textToHtml(text),
  });
}

function fmtDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toISOString().slice(0, 10);
}

export async function sendBookingEmails(booking, listing) {
  const title = listing?.title || booking.tripTitle || "your booking";
  const summary = [
    `Reference: ${booking.reference}`,
    `Name: ${booking.name}`,
    `Email: ${booking.email}`,
    `Phone: ${booking.phone || "—"}`,
    `Nationality: ${booking.nationality || "—"}`,
    `Listing: ${title}`,
    `Travelers: ${booking.travelers}`,
    `Start date: ${fmtDate(booking.startDate)}`,
    `Accommodation: ${booking.accommodation || "No preference"}`,
    `Dietary needs: ${booking.dietaryNeeds || "None"}`,
    `Special requests: ${booking.specialRequests || "None"}`,
  ].join("\n");

  const tasks = [
    sendMail({
      to: booking.email,
      subject: `Booking received — ${booking.reference}`,
      text: [
        `Hi ${booking.name},`,
        `Thank you for your booking request. We have received it and will confirm shortly.`,
        summary,
        `We will get back to you at ${booking.email}.`,
        `— NOBE Travel`,
      ].join("\n\n"),
    }),
  ];

  if (env.adminNotifyEmail) {
    tasks.push(
      sendMail({
        to: env.adminNotifyEmail,
        subject: `New booking ${booking.reference} — ${title}`,
        text: [`A new booking request was submitted.`, summary].join("\n\n"),
      })
    );
  }

  return Promise.allSettled(tasks);
}

export async function sendMessageEmail(message) {
  if (!env.adminNotifyEmail) return { skipped: true };

  return sendMail({
    to: env.adminNotifyEmail,
    subject: `New contact message from ${message.name}`,
    text: [
      `Name: ${message.name}`,
      `Email: ${message.email}`,
      `Phone: ${message.phone || "—"}`,
      ``,
      message.message,
    ].join("\n"),
  });
}

export async function sendPasswordResetEmail(email, resetUrl) {
  console.log(`[password-reset] ${email} -> ${resetUrl}`);

  return sendMail({
    to: email,
    subject: "Reset your NOBE admin password",
    text: [
      "A password reset was requested for your admin account.",
      `Open this link within 30 minutes to set a new password:`,
      resetUrl,
      `If you did not request this, you can safely ignore this email.`,
    ].join("\n\n"),
  });
}
