import { Resend } from "resend";
import { getAppUrl } from "@/lib/app-url";
import { assertResendSent } from "@/lib/resend-result";
import {
  applicationInviteHtml,
  applicationInviteText,
  applicationReceivedAdminHtml,
  applicationReceivedAdminText,
  memberApprovedHtml,
  memberApprovedText,
  memberInviteHtml,
  memberInviteText,
  memberPendingHtml,
  memberPendingText,
  memberSignupAdminHtml,
  memberSignupAdminText,
  passwordResetHtml,
  passwordResetText,
} from "@/lib/email-templates-members";

function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set.");
  return new Resend(apiKey);
}

function getFromAddress() {
  return process.env.EMAIL_FROM ?? "Five Tables <info@fivetables.co.uk>";
}

function getAdminInbox() {
  return process.env.WAITLIST_NOTIFY_EMAIL ?? "info@fivetables.co.uk";
}

export async function sendMemberSignupEmails(payload: {
  name: string;
  email: string;
  tableName: string;
}) {
  const resend = getResend();
  const from = getFromAddress();

  const [pendingResult, adminResult] = await Promise.all([
    resend.emails.send({
      from,
      to: payload.email,
      subject: "Your Five Tables account is under review",
      text: memberPendingText(payload.name),
      html: memberPendingHtml(payload.name),
    }),
    resend.emails.send({
      from,
      to: getAdminInbox(),
      replyTo: payload.email,
      subject: `New member account — ${payload.name}`,
      text: memberSignupAdminText(payload),
      html: memberSignupAdminHtml(payload),
    }),
  ]);
  assertResendSent(pendingResult, "Member pending email");
  assertResendSent(adminResult, "Member signup admin email");
}

export async function sendMemberApprovedEmail(payload: {
  name: string;
  email: string;
}) {
  const resend = getResend();
  const loginUrl = `${getAppUrl()}/login`;

  const result = await resend.emails.send({
    from: getFromAddress(),
    to: payload.email,
    subject: "Welcome to the Five Tables Members’ Area",
    text: memberApprovedText(payload.name, loginUrl),
    html: memberApprovedHtml(payload.name, loginUrl),
  });
  assertResendSent(result, "Member approved email");
}

export async function sendPasswordResetEmail(payload: {
  name: string;
  email: string;
  token: string;
}) {
  const resend = getResend();
  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(payload.token)}`;

  const result = await resend.emails.send({
    from: getFromAddress(),
    to: payload.email,
    subject: "Reset your Five Tables password",
    text: passwordResetText(payload.name, resetUrl),
    html: passwordResetHtml(payload.name, resetUrl),
  });
  assertResendSent(result, "Password reset email");
}

export async function sendApplicationInviteEmail(payload: {
  name: string;
  email: string;
  token: string;
}) {
  const resend = getResend();
  const applyUrl = `${getAppUrl()}/apply?token=${encodeURIComponent(payload.token)}`;

  const result = await resend.emails.send({
    from: getFromAddress(),
    to: payload.email,
    subject: "Your Five Tables application form",
    text: applicationInviteText(payload.name, applyUrl),
    html: applicationInviteHtml(payload.name, applyUrl),
  });
  assertResendSent(result, "Application invite email");
}

export async function sendApplicationReceivedAdminEmail(payload: {
  name: string;
  email: string;
}) {
  const resend = getResend();
  const result = await resend.emails.send({
    from: getFromAddress(),
    to: getAdminInbox(),
    replyTo: payload.email,
    subject: `Cohort application — ${payload.name}`,
    text: applicationReceivedAdminText(payload),
    html: applicationReceivedAdminHtml(payload),
  });
  assertResendSent(result, "Application received admin email");
}

export async function sendMemberInviteEmail(payload: {
  name: string;
  email: string;
  tableName: string;
  token: string;
}) {
  const resend = getResend();
  const setPasswordUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(payload.token)}`;

  const result = await resend.emails.send({
    from: getFromAddress(),
    to: payload.email,
    subject: "You are invited to Five Tables",
    text: memberInviteText(payload.name, payload.tableName, setPasswordUrl),
    html: memberInviteHtml(payload.name, payload.tableName, setPasswordUrl),
  });
  assertResendSent(result, "Member invite email");
}
