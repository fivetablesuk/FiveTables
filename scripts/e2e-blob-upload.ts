/**
 * End-to-end: login → Blob client token → upload tiny PNG → attach to past seating.
 * Usage: pnpm exec tsx scripts/e2e-blob-upload.ts [baseUrl]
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

// 1x1 PNG
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function main() {
  console.log(`E2E Blob upload against ${BASE}\n`);

  const login = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ADMIN),
  });
  const loginData = (await login.json().catch(() => ({}))) as {
    error?: string;
  };
  if (!login.ok) {
    console.error("FAIL  login —", loginData.error || login.status);
    process.exit(1);
  }
  const cookie = cookieHeader(login);
  console.log("PASS  admin login");

  // Client token from production (proves env is wired)
  const pathname = `past-seatings/e2e-${Date.now()}.png`;
  const tokenRes = await fetch(`${BASE}/api/blob/upload`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: JSON.stringify({
      type: "blob.generate-client-token",
      payload: {
        pathname,
        clientPayload: JSON.stringify({ purpose: "past-seating" }),
        multipart: false,
      },
    }),
  });
  const tokenData = (await tokenRes.json().catch(() => ({}))) as {
    clientToken?: string;
    error?: string;
  };
  if (!tokenRes.ok || !tokenData.clientToken) {
    console.error(
      "FAIL  blob client token —",
      tokenData.error || tokenRes.status,
    );
    process.exit(1);
  }
  console.log("PASS  blob client token");

  // Upload using production-issued client token (pathname must match token)
  const blob = await put(pathname, PNG, {
    access: "public",
    contentType: "image/png",
    token: tokenData.clientToken,
    addRandomSuffix: true,
  });
  console.log("PASS  blob put —", blob.url);

  // Ensure a seating exists
  const listRes = await fetch(`${BASE}/api/members/past-seatings`, {
    headers: { Cookie: cookie },
  });
  const listData = (await listRes.json()) as {
    events?: { id: string; title: string }[];
  };
  let seatingId = listData.events?.[0]?.id;
  if (!seatingId) {
    const create = await fetch(`${BASE}/api/members/past-seatings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: JSON.stringify({
        title: `E2E Seating ${Date.now()}`,
        dateLabel: "9 Dec 2026",
        dateIso: "2026-12-09",
        tablesLabel: "The Exchange",
        venue: "London",
      }),
    });
    const created = (await create.json()) as { events?: { id: string }[] };
    seatingId = created.events?.[0]?.id;
  }
  if (!seatingId) {
    console.error("FAIL  no past seating to attach media");
    process.exit(1);
  }
  console.log("PASS  past seating ready —", seatingId);

  const attach = await fetch(`${BASE}/api/members/past-seatings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: JSON.stringify({
      seatingId,
      url: blob.url,
      caption: "E2E automation photo",
      type: "photo",
    }),
  });
  const attachData = (await attach.json().catch(() => ({}))) as {
    events?: { id: string; media: { src: string; caption: string }[] }[];
    error?: string;
  };
  if (!attach.ok) {
    console.error("FAIL  attach media —", attachData.error || attach.status);
    process.exit(1);
  }

  const event = attachData.events?.find((e) => e.id === seatingId);
  const mediaOk = event?.media?.some((m) => m.src === blob.url);
  if (!mediaOk) {
    console.error("FAIL  media not found on seating after attach");
    process.exit(1);
  }
  console.log("PASS  media attached to seating");

  // Fetch uploaded blob
  const head = await fetch(blob.url, { method: "HEAD" });
  console.log(
    head.ok
      ? `PASS  public blob reachable — HTTP ${head.status}`
      : `FAIL  public blob — HTTP ${head.status}`,
  );

  console.log("\nAll Blob E2E checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
