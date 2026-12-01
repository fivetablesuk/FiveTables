import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const MEMBER_SESSION_COOKIE = "ft_member_session";

export type MemberRole = "admin" | "host" | "member";
export type MemberStatus = "approved" | "pending";

export type MemberSession = {
  email: string;
  name: string;
  firstName: string;
  role: MemberRole;
  status: MemberStatus;
  table: string;
  tableName: string;
  initials: string;
};

type MemberCredential = {
  email: string;
  password: string;
  name: string;
  role: MemberRole;
  status: MemberStatus;
  table: string;
  tableName: string;
};

function getAuthSecret() {
  return (
    process.env.MEMBER_AUTH_SECRET ||
    process.env.DATABASE_URL ||
    "five-tables-dev-secret"
  );
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FT";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function firstNameFromName(name: string) {
  return name.trim().split(/\s+/).filter(Boolean)[0] || "Member";
}

function parseUsersFromEnv(): MemberCredential[] {
  const raw = process.env.MEMBER_USERS?.trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as MemberCredential[];
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (user) => user?.email && user?.password && user?.name,
        );
      }
    } catch {
      // fall through to single-user env
    }
  }

  const email = process.env.MEMBER_EMAIL?.trim();
  const password = process.env.MEMBER_PASSWORD;
  const name = process.env.MEMBER_NAME?.trim() || "Member";

  if (!email || !password) return [];

  return [
    {
      email,
      password,
      name,
      role: (process.env.MEMBER_ROLE as MemberRole) || "admin",
      status: (process.env.MEMBER_STATUS as MemberStatus) || "approved",
      table: process.env.MEMBER_TABLE?.trim() || "V",
      tableName:
        process.env.MEMBER_TABLE_NAME?.trim() || "Business & Leadership",
    },
  ];
}

function toSession(user: MemberCredential): MemberSession {
  return {
    email: user.email.toLowerCase(),
    name: user.name,
    firstName: firstNameFromName(user.name),
    role: user.role || "member",
    status: user.status || "approved",
    table: user.table || "V",
    tableName: user.tableName || "Business & Leadership",
    initials: initialsFromName(user.name),
  };
}

function sign(payload: string) {
  return createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
}

function encodeSession(session: MemberSession) {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

function decodeSession(token: string | undefined): MemberSession | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as MemberSession;
    if (!session?.email || !session?.name) return null;
    return session;
  } catch {
    return null;
  }
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function authenticateMember(
  email: string,
  password: string,
): MemberSession | null {
  const users = parseUsersFromEnv();
  const normalized = email.trim().toLowerCase();
  const match = users.find(
    (user) =>
      user.email.toLowerCase() === normalized &&
      safeEqual(user.password, password),
  );
  return match ? toSession(match) : null;
}

export async function createMemberSession(session: MemberSession) {
  const store = await cookies();
  store.set(MEMBER_SESSION_COOKIE, encodeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearMemberSession() {
  const store = await cookies();
  store.delete(MEMBER_SESSION_COOKIE);
}

export async function getMemberSession(): Promise<MemberSession | null> {
  const store = await cookies();
  return decodeSession(store.get(MEMBER_SESSION_COOKIE)?.value);
}

export function hasMemberCredentialsConfigured() {
  return parseUsersFromEnv().length > 0;
}
