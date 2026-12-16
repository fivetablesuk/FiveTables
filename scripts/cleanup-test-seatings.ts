import { config } from "dotenv";

config({ path: ".env.local" });

const BASE = process.argv[2] || "http://localhost:3000";

async function main() {
  const login = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@fivetables.local",
      password: "changeme",
    }),
  });
  const headers = login.headers as Headers & { getSetCookie?: () => string[] };
  const raw =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : [login.headers.get("set-cookie")].filter(Boolean);
  const cookie = raw
    .map((c) => String(c).split(";")[0])
    .filter(Boolean)
    .join("; ");

  const list = await fetch(`${BASE}/api/members/past-seatings`, {
    headers: { Cookie: cookie },
  });
  const data = (await list.json()) as {
    events?: { id: string; title: string; status: string }[];
  };
  const targets = (data.events || []).filter(
    (e) =>
      e.status === "draft" ||
      /^(E2E |Smoke |Gallery Order|Pin Tag)/.test(e.title),
  );

  for (const event of targets) {
    await fetch(`${BASE}/api/members/past-seatings`, {
      method: "DELETE",
      headers: {
        Cookie: cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ seatingId: event.id }),
    });
    console.log("deleted", event.title);
  }

  const after = await fetch(`${BASE}/api/members/past-seatings`, {
    headers: { Cookie: cookie },
  });
  const remaining = (await after.json()) as {
    events?: { title: string; status: string }[];
  };
  console.log(
    "remaining",
    (remaining.events || []).map((e) => `${e.title}/${e.status}`),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
