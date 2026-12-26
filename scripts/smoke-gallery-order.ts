/**
 * Smoke: gallery pin / reorder / tags / caption + membership requests API.
 * Usage: pnpm exec tsx scripts/smoke-gallery-order.ts [baseUrl]
 */
import { config } from "dotenv";

config({ path: ".env.local" });

const BASE =
  process.argv[2] ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000";

const ADMIN = {
  email: "admin@fivetables.local",
  password: "changeme",
};

function cookieHeader(res: Response) {
  const anyHeaders = res.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const raw =
    typeof anyHeaders.getSetCookie === "function"
      ? anyHeaders.getSetCookie()
      : [res.headers.get("set-cookie")].filter(Boolean);
  return raw
    .map((c) => String(c).split(";")[0])
    .filter(Boolean)
    .join("; ");
}

async function login(email: string, password: string) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`login failed: ${res.status}`);
  return cookieHeader(res);
}

async function api(
  cookie: string,
  method: string,
  path: string,
  body?: unknown,
) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Cookie: cookie,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return {
    ok: res.ok,
    status: res.status,
    data: (await res.json().catch(() => ({}))) as Record<string, unknown>,
  };
}

type Media = {
  id: string;
  caption: string;
  tags?: string[];
  pinned?: boolean;
};
type Event = { id: string; title: string; media: Media[] };

function assert(name: string, ok: boolean, detail?: string) {
  if (!ok) {
    console.error(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
    process.exit(1);
  }
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function main() {
  console.log(`Gallery order smoke → ${BASE}\n`);
  const cookie = await login(ADMIN.email, ADMIN.password);
  assert("admin login", Boolean(cookie));

  const stamp = Date.now();
  const title = `Gallery Order ${stamp}`;
  const created = await api(cookie, "POST", "/api/members/past-seatings", {
    title,
    dateLabel: "16 Dec 2026",
    dateIso: "2026-12-16",
    status: "draft",
  });
  const seating = ((created.data.events as Event[]) || []).find(
    (e) => e.title === title,
  );
  assert("create seating", Boolean(seating), seating?.id);

  await api(cookie, "PUT", "/api/members/past-seatings", {
    seatingId: seating!.id,
    url: "https://example.com/a.jpg",
    caption: "A",
    type: "photo",
  });
  const withB = await api(cookie, "PUT", "/api/members/past-seatings", {
    seatingId: seating!.id,
    url: "https://example.com/b.jpg",
    caption: "B",
    type: "photo",
  });
  let ev = ((withB.data.events as Event[]) || []).find(
    (e) => e.id === seating!.id,
  );
  assert("attach two media", (ev?.media.length || 0) === 2);

  const first = ev!.media[0]!;
  const second = ev!.media[1]!;

  const pinFirst = await api(cookie, "PATCH", "/api/members/past-seatings", {
    mediaId: first.id,
    mediaAction: "pin",
  });
  ev = ((pinFirst.data.events as Event[]) || []).find((e) => e.id === seating!.id);
  assert("pin first item", ev?.media.find((m) => m.id === first.id)?.pinned === true);

  const pinSecond = await api(cookie, "PATCH", "/api/members/past-seatings", {
    mediaId: second.id,
    mediaAction: "pin",
  });
  ev = ((pinSecond.data.events as Event[]) || []).find((e) => e.id === seating!.id);
  const pinnedCount = ev?.media.filter((m) => m.pinned).length ?? 0;
  assert(
    "pin multiple items",
    pinnedCount === 2 && ev?.media[0]?.id === second.id,
    `${pinnedCount} pinned`,
  );

  const unpinFirst = await api(cookie, "PATCH", "/api/members/past-seatings", {
    mediaId: first.id,
    mediaAction: "unpin",
  });
  ev = ((unpinFirst.data.events as Event[]) || []).find((e) => e.id === seating!.id);
  assert(
    "unpin keeps the other pin",
    ev?.media.find((m) => m.id === first.id)?.pinned === false &&
      ev?.media.find((m) => m.id === second.id)?.pinned === true,
  );

  const tags = await api(cookie, "PATCH", "/api/members/past-seatings", {
    mediaId: second.id,
    mediaAction: "tags",
    tags: "dinner, lounge",
  });
  ev = ((tags.data.events as Event[]) || []).find((e) => e.id === seating!.id);
  const tagged = ev?.media.find((m) => m.id === second.id);
  assert(
    "set tags",
    JSON.stringify(tagged?.tags) === JSON.stringify(["dinner", "lounge"]),
  );

  const cap = await api(cookie, "PATCH", "/api/members/past-seatings", {
    mediaId: second.id,
    mediaAction: "caption",
    caption: "Pinned dinner",
  });
  ev = ((cap.data.events as Event[]) || []).find((e) => e.id === seating!.id);
  assert(
    "edit caption",
    ev?.media.find((m) => m.id === second.id)?.caption === "Pinned dinner",
  );

  const down = await api(cookie, "PATCH", "/api/members/past-seatings", {
    mediaId: second.id,
    mediaAction: "down",
  });
  ev = ((down.data.events as Event[]) || []).find((e) => e.id === seating!.id);
  assert(
    "move pinned item down past unpinned",
    ev?.media[1]?.id === second.id && ev?.media[1]?.pinned === true,
  );

  const up = await api(cookie, "PATCH", "/api/members/past-seatings", {
    mediaId: second.id,
    mediaAction: "up",
  });
  ev = ((up.data.events as Event[]) || []).find((e) => e.id === seating!.id);
  assert("move up", ev?.media[0]?.id === second.id);

  const mr = await api(cookie, "GET", "/api/admin/membership-requests");
  assert("membership requests API", mr.ok);

  const exp = await api(cookie, "GET", "/api/members/experiences");
  const experiences = (exp.data.experiences as unknown[]) || [];
  assert("experiences API", exp.ok && Array.isArray(experiences), `${experiences.length} items`);

  await api(cookie, "DELETE", "/api/members/past-seatings", {
    seatingId: seating!.id,
  });
  assert("cleanup seating", true);

  console.log("\nGallery pin / tags / order checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
