const GOLD = "#C5A059";
const IVORY = "#F5F0E8";
const MUTED = "#C8C2B6";
const BLACK = "#000000";
const CARD = "#0A0A0A";
const BORDER = "rgba(197, 160, 89, 0.28)";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function emailShell(options: {
  preheader: string;
  eyebrow: string;
  title: string;
  bodyHtml: string;
}) {
  const { preheader, eyebrow, title, bodyHtml } = options;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${BLACK};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    ${escapeHtml(preheader)}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${BLACK};margin:0;padding:0;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:${CARD};border:1px solid ${BORDER};">
          <tr>
            <td style="padding:36px 32px 28px 32px;text-align:center;">
              <p style="margin:0 0 18px 0;font-family:Jost,Helvetica,Arial,sans-serif;font-size:11px;font-weight:400;letter-spacing:0.38em;text-transform:uppercase;color:${GOLD};">
                Five Tables
              </p>
              <div style="width:40px;height:1px;background-color:${GOLD};margin:0 auto 22px auto;"></div>
              <p style="margin:0 0 10px 0;font-family:Jost,Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:${GOLD};">
                ${escapeHtml(eyebrow)}
              </p>
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',Times,serif;font-size:28px;font-weight:400;line-height:1.2;color:${IVORY};">
                ${escapeHtml(title)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 36px 32px;font-family:Jost,Helvetica,Arial,sans-serif;font-size:14px;font-weight:300;line-height:1.75;color:${MUTED};">
              ${bodyHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function memberPendingHtml(name: string) {
  return emailShell({
    preheader: "Your account has been created and is under review.",
    eyebrow: "Member Access",
    title: "Your application is under review",
    bodyHtml: `
      <p style="margin:0 0 16px 0;color:${IVORY};">Dear ${escapeHtml(name)},</p>
      <p style="margin:0 0 16px 0;">
        Thank you for creating a Five Tables account. Your details will be reviewed personally.
        You will gain access to the Members’ Area once you have been approved.
      </p>
    `,
  });
}

export function memberPendingText(name: string) {
  return [
    `Dear ${name},`,
    "",
    "Thank you for creating a Five Tables account. Your details will be reviewed personally.",
    "You will gain access to the Members’ Area once you have been approved.",
    "",
    "Five Tables",
  ].join("\n");
}

export function memberSignupAdminHtml(payload: {
  name: string;
  email: string;
  tableName: string;
}) {
  return emailShell({
    preheader: `New account from ${payload.name}`,
    eyebrow: "Approvals",
    title: "New member account",
    bodyHtml: `
      <p style="margin:0 0 16px 0;">A new account is waiting for approval.</p>
      <p style="margin:0 0 8px 0;color:${IVORY};">${escapeHtml(payload.name)}</p>
      <p style="margin:0 0 8px 0;">${escapeHtml(payload.email)}</p>
      <p style="margin:0;">Table: ${escapeHtml(payload.tableName)}</p>
    `,
  });
}

export function memberSignupAdminText(payload: {
  name: string;
  email: string;
  tableName: string;
}) {
  return [
    "A new account is waiting for approval.",
    "",
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Table: ${payload.tableName}`,
  ].join("\n");
}

export function memberApprovedHtml(name: string, loginUrl: string) {
  return emailShell({
    preheader: "Your Five Tables membership access is ready.",
    eyebrow: "Welcome",
    title: "You have been approved",
    bodyHtml: `
      <p style="margin:0 0 16px 0;color:${IVORY};">Dear ${escapeHtml(name)},</p>
      <p style="margin:0 0 16px 0;">
        Your account has been approved. Sign in and complete your profile to
        enter the Members’ Area.
      </p>
      <p style="margin:24px 0;">
        <a href="${escapeHtml(loginUrl)}" style="display:inline-block;padding:12px 22px;border:1px solid ${GOLD};color:${GOLD};text-decoration:none;letter-spacing:0.18em;text-transform:uppercase;font-size:11px;">
          Sign in
        </a>
      </p>
    `,
  });
}

export function memberApprovedText(name: string, loginUrl: string) {
  return [
    `Dear ${name},`,
    "",
    "Your account has been approved. Sign in and complete your profile to enter the Members’ Area.",
    "",
    `Sign in: ${loginUrl}`,
    "",
    "Five Tables",
  ].join("\n");
}

export function memberInviteHtml(
  name: string,
  tableName: string,
  setPasswordUrl: string,
) {
  return emailShell({
    preheader: "You are invited to the Five Tables Members’ Area.",
    eyebrow: "Invitation",
    title: "Your seat is ready",
    bodyHtml: `
      <p style="margin:0 0 16px 0;color:${IVORY};">Dear ${escapeHtml(name)},</p>
      <p style="margin:0 0 16px 0;">
        You have been invited into the Five Tables Members’ Area
        (${escapeHtml(tableName)}). Set your password to enter.
      </p>
      <p style="margin:24px 0;">
        <a href="${escapeHtml(setPasswordUrl)}" style="display:inline-block;padding:12px 22px;border:1px solid ${GOLD};color:${GOLD};text-decoration:none;letter-spacing:0.18em;text-transform:uppercase;font-size:11px;">
          Set password
        </a>
      </p>
      <p style="margin:0;font-size:12px;">This link remains valid for seven days.</p>
    `,
  });
}

export function memberInviteText(
  name: string,
  tableName: string,
  setPasswordUrl: string,
) {
  return [
    `Dear ${name},`,
    "",
    `You have been invited into the Five Tables Members’ Area (${tableName}).`,
    "Set your password to enter:",
    "",
    setPasswordUrl,
    "",
    "This link remains valid for seven days.",
    "",
    "Five Tables",
  ].join("\n");
}

export function applicationInviteHtml(name: string, applyUrl: string) {
  return emailShell({
    preheader: "Please complete your Five Tables application form.",
    eyebrow: "Cohort application",
    title: "Your application form is ready",
    bodyHtml: `
      <p style="margin:0 0 16px 0;color:${IVORY};">Dear ${escapeHtml(name)},</p>
      <p style="margin:0 0 16px 0;">
        Thank you for joining the Five Tables waiting list. Please complete the
        full application form. After that we will arrange a vetting call before
        assigning you as a Cohort Member.
      </p>
      <p style="margin:24px 0;">
        <a href="${escapeHtml(applyUrl)}" style="display:inline-block;padding:12px 22px;border:1px solid ${GOLD};color:${GOLD};text-decoration:none;letter-spacing:0.18em;text-transform:uppercase;font-size:11px;">
          Complete application
        </a>
      </p>
      <p style="margin:0;font-size:12px;">This link remains valid for fourteen days.</p>
    `,
  });
}

export function applicationInviteText(name: string, applyUrl: string) {
  return [
    `Dear ${name},`,
    "",
    "Thank you for joining the Five Tables waiting list.",
    "Please complete the full application form. After that we will arrange a vetting call before assigning you as a Cohort Member.",
    "",
    applyUrl,
    "",
    "This link remains valid for fourteen days.",
    "",
    "Five Tables",
  ].join("\n");
}

export function applicationReceivedAdminHtml(payload: {
  name: string;
  email: string;
}) {
  return emailShell({
    preheader: `Application received from ${payload.name}`,
    eyebrow: "Cohort application",
    title: "Application received",
    bodyHtml: `
      <p style="margin:0 0 16px 0;">
        ${escapeHtml(payload.name)} (${escapeHtml(payload.email)}) has submitted a
        full application. Arrange the vetting call, then admit them as a Cohort Member.
      </p>
    `,
  });
}

export function applicationReceivedAdminText(payload: {
  name: string;
  email: string;
}) {
  return [
    `${payload.name} (${payload.email}) has submitted a full application.`,
    "Arrange the vetting call, then admit them as a Cohort Member.",
    "",
    "Five Tables",
  ].join("\n");
}

export function passwordResetHtml(name: string, resetUrl: string) {
  return emailShell({
    preheader: "Use this link to reset your Five Tables password.",
    eyebrow: "Security",
    title: "Reset your password",
    bodyHtml: `
      <p style="margin:0 0 16px 0;color:${IVORY};">Dear ${escapeHtml(name)},</p>
      <p style="margin:0 0 16px 0;">
        We received a request to reset your password. This link expires in one hour.
      </p>
      <p style="margin:24px 0;">
        <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:12px 22px;border:1px solid ${GOLD};color:${GOLD};text-decoration:none;letter-spacing:0.18em;text-transform:uppercase;font-size:11px;">
          Reset password
        </a>
      </p>
      <p style="margin:0;font-size:12px;">If you did not request this, you can ignore this email.</p>
    `,
  });
}

export function passwordResetText(name: string, resetUrl: string) {
  return [
    `Dear ${name},`,
    "",
    "We received a request to reset your password. This link expires in one hour.",
    "",
    resetUrl,
    "",
    "If you did not request this, you can ignore this email.",
    "",
    "Five Tables",
  ].join("\n");
}
