/**
 * Full admin Past Seatings E2E against live site.
 * Usage: pnpm exec tsx scripts/e2e-admin-seatings.ts [baseUrl]
 */
import { put } from "@vercel/blob";
import { config } from "dotenv";

config({ path: ".env.local" });

const BASE =
  process.argv[2] ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://www.fivetables.co.uk";

const ADMIN = {
  email: "admin@fivetables.local",
  password: "changeme",
};

const MEMBER = {
  email: "member@fivetables.local",
  password: "FiveTables2026",
};

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

type Event = {
  id: string;
  title: string;
  status: string;
  media: { id: string; src: string; caption: string }[];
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
  if (!res.ok) throw new Error(`login failed ${email}: ${res.status}`);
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
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { res, data };
}

function pass(name: string, detail?: string) {
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
}
function fail(name: string, detail?: string): never {
  console.error(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  process.exit(1);
}

async function uploadViaClientToken(cookie: string, pathname: string) {
  const tokenRes = await api(cookie, "POST", "/api/blob/upload", {
    type: "blob.generate-client-token",
    payload: {
      pathname,
      clientPayload: JSON.stringify({ purpose: "past-seating" }),
      multipart: false,
    },
  });
  const clientToken = tokenRes.data.clientToken as string | undefined;
  if (!tokenRes.res.ok || !clientToken) {
    fail(
      "blob client token",
      String(tokenRes.data.error || tokenRes.res.status),
    );
  }
  const blob = await put(pathname, PNG, {
    access: "public",
    contentType: "image/png",
    token: clientToken,
    addRandomSuffix: true,
  });
  return blob.url;
}

async function main() {
  console.log(`Admin Past Seatings E2E → ${BASE}\n`);
  const stamp = Date.now();
  const draftTitle = `E2E Draft ${stamp}`;
  const adminCookie = await login(ADMIN.email, ADMIN.password);
  pass("admin login");

  // 1. Create draft
  const create = await api(adminCookie, "POST", "/api/members/past-seatings", {
    title: draftTitle,
    dateLabel: "14 Dec 2026",
    dateIso: "2026-12-14",
    tablesLabel: "The Exchange",
    venue: "London",
    status: "draft",
  });
  const afterCreate = (create.data.events as Event[] | undefined) || [];
  const draft = afterCreate.find((e) => e.title === draftTitle);
  if (!create.res.ok || !draft) {
    fail("create draft", String(create.data.error || create.res.status));
  }
  pass("create draft", draft.id);

  // 2. Member must NOT see draft
  const memberCookie = await login(MEMBER.email, MEMBER.password);
  const memberList = await api(memberCookie, "GET", "/api/members/past-seatings");
  const memberEvents = (memberList.data.events as Event[] | undefined) || [];
  if (memberEvents.some((e) => e.id === draft.id)) {
    fail("member hidden draft", "draft visible to member");
  }
  pass("member cannot see draft");

  // 3. Upload gallery media #1 and #2
  const url1 = await uploadViaClientToken(
    adminCookie,
    `past-seatings/e2e-${stamp}-a.png`,
  );
  pass("blob upload 1", url1.slice(-32));
  const attach1 = await api(adminCookie, "PUT", "/api/members/past-seatings", {
    seatingId: draft.id,
    url: url1,
    caption: "Gallery A",
    type: "photo",
  });
  let events = (attach1.data.events as Event[] | undefined) || [];
  let current = events.find((e) => e.id === draft.id);
  if (!attach1.res.ok || !current?.media.some((m) => m.src === url1)) {
    fail("attach media 1", String(attach1.data.error || attach1.res.status));
  }
  pass("attach media 1");

  const url2 = await uploadViaClientToken(
    adminCookie,
    `past-seatings/e2e-${stamp}-b.png`,
  );
  const attach2 = await api(adminCookie, "PUT", "/api/members/past-seatings", {
    seatingId: draft.id,
    url: url2,
    caption: "Gallery B",
    type: "photo",
  });
  events = (attach2.data.events as Event[] | undefined) || [];
  current = events.find((e) => e.id === draft.id);
  if (!attach2.res.ok || (current?.media.length || 0) < 2) {
    fail("attach media 2", `media=${current?.media.length}`);
  }
  pass("attach media 2", `${current!.media.length} items`);

  // 4. Delete one media
  const mediaToDelete = current!.media.find((m) => m.src === url1)!;
  const delMedia = await api(adminCookie, "DELETE", "/api/members/past-seatings", {
    mediaId: mediaToDelete.id,
  });
  events = (delMedia.data.events as Event[] | undefined) || [];
  current = events.find((e) => e.id === draft.id);
  if (
    !delMedia.res.ok ||
    current?.media.some((m) => m.id === mediaToDelete.id) ||
    (current?.media.length || 0) !== 1
  ) {
    fail("delete media", `media=${current?.media.length}`);
  }
  pass("delete media", "1 remains");

  // 5. Save/edit draft details
  const patch = await api(adminCookie, "PATCH", "/api/members/past-seatings", {
    id: draft.id,
    title: `${draftTitle} Updated`,
    dateLabel: "15 Dec 2026",
    dateIso: "2026-12-15",
    tablesLabel: "Table V",
    venue: "Mayfair",
    status: "draft",
  });
  events = (patch.data.events as Event[] | undefined) || [];
  current = events.find((e) => e.id === draft.id);
  if (
    !patch.res.ok ||
    current?.title !== `${draftTitle} Updated` ||
    current?.status !== "draft"
  ) {
    fail("save draft edit", String(patch.data.error || patch.res.status));
  }
  pass("save draft edit");

  // 6. Publish
  const publish = await api(adminCookie, "PATCH", "/api/members/past-seatings", {
    id: draft.id,
    status: "published",
  });
  events = (publish.data.events as Event[] | undefined) || [];
  current = events.find((e) => e.id === draft.id);
  if (!publish.res.ok || current?.status !== "published") {
    fail("publish", String(publish.data.error || publish.res.status));
  }
  pass("publish");

  // 7. Member can see published
  const memberList2 = await api(
    memberCookie,
    "GET",
    "/api/members/past-seatings",
  );
  const memberEvents2 = (memberList2.data.events as Event[] | undefined) || [];
  if (!memberEvents2.some((e) => e.id === draft.id)) {
    fail("member sees published");
  }
  pass("member sees published gallery");

  // 8. Public blob reachable
  const remaining = current!.media[0]!;
  const head = await fetch(remaining.src, { method: "HEAD" });
  if (!head.ok) fail("public media reachable", `HTTP ${head.status}`);
  pass("public media reachable", `HTTP ${head.status}`);

  // 9. Poolhouse still present
  const adminList = await api(adminCookie, "GET", "/api/members/past-seatings");
  const all = (adminList.data.events as Event[] | undefined) || [];
  if (!all.some((e) => e.title === "Poolhouse")) {
    fail("Poolhouse still present");
  }
  pass("Poolhouse still present");

  // 10. Cleanup: delete the E2E seating
  const delSeat = await api(adminCookie, "DELETE", "/api/members/past-seatings", {
    seatingId: draft.id,
  });
  events = (delSeat.data.events as Event[] | undefined) || [];
  if (!delSeat.res.ok || events.some((e) => e.id === draft.id)) {
    fail("delete seating", String(delSeat.data.error || delSeat.res.status));
  }
  pass("delete seating cleanup");

  // 11. Member past seatings still OK
  const finalMember = await api(
    memberCookie,
    "GET",
    "/api/members/past-seatings",
  );
  const finalEvents = (finalMember.data.events as Event[] | undefined) || [];
  if (!finalMember.res.ok) fail("member final list");
  pass(
    "member final list",
    `${finalEvents.length} published · ${finalEvents.map((e) => e.title).join(", ")}`,
  );

  console.log("\nAll admin Past Seatings checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
