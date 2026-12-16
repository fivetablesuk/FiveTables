/**
 * Members Area smoke test against a live base URL.
 * Usage: pnpm exec tsx scripts/smoke-members.ts [baseUrl]
 */
import { config } from "dotenv";

config({ path: ".env.local" });

const BASE =
  process.argv[2] ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://fivetables.co.uk";

const ADMIN = {
  email: "admin@fivetables.local",
  password: "changeme",
};
const MEMBER = {
  email: "member@fivetables.local",
  password: "FiveTables2026",
};

type Result = { name: string; ok: boolean; detail?: string };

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
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    session?: { role?: string; profileComplete?: boolean };
  };
  return {
    ok: res.ok,
    status: res.status,
    cookie: cookieHeader(res),
    data,
  };
}

async function main() {
  const results: Result[] = [];
  console.log(`Smoke testing ${BASE}\n`);

  // 1. Admin login
  const adminLogin = await login(ADMIN.email, ADMIN.password);
  results.push({
    name: "Admin login",
    ok: adminLogin.ok && Boolean(adminLogin.cookie),
    detail: adminLogin.ok
      ? `role=${adminLogin.data.session?.role}`
      : adminLogin.data.error || `HTTP ${adminLogin.status}`,
  });

  if (!adminLogin.ok || !adminLogin.cookie) {
    print(results);
    process.exit(1);
  }

  const adminCookie = adminLogin.cookie;

  // 2. List discussions
  {
    const res = await fetch(`${BASE}/api/members/discussions`, {
      headers: { Cookie: adminCookie },
    });
    const data = (await res.json().catch(() => ({}))) as {
      posts?: unknown[];
      error?: string;
    };
    results.push({
      name: "GET discussions",
      ok: res.ok && Array.isArray(data.posts),
      detail: res.ok
        ? `${data.posts?.length ?? 0} posts`
        : data.error || `HTTP ${res.status}`,
    });
  }

  // 3. Create discussion
  let discussionId = "";
  {
    const title = `Smoke test ${new Date().toISOString()}`;
    const res = await fetch(`${BASE}/api/members/discussions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        title,
        body: "Automated smoke test discussion body.",
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      post?: { id?: string; title?: string };
      error?: string;
    };
    discussionId = data.post?.id || "";
    results.push({
      name: "POST discussion",
      ok: res.ok && Boolean(discussionId),
      detail: res.ok
        ? data.post?.title
        : data.error || `HTTP ${res.status}`,
    });
  }

  // 4. Reply
  if (discussionId) {
    const res = await fetch(
      `${BASE}/api/members/discussions/${discussionId}/replies`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookie,
        },
        body: JSON.stringify({ body: "Automated smoke reply." }),
      },
    );
    const data = (await res.json().catch(() => ({}))) as {
      reply?: { id?: string };
      error?: string;
    };
    results.push({
      name: "POST discussion reply",
      ok: res.ok && Boolean(data.reply?.id),
      detail: res.ok ? "reply created" : data.error || `HTTP ${res.status}`,
    });

    const list = await fetch(
      `${BASE}/api/members/discussions/${discussionId}/replies`,
      { headers: { Cookie: adminCookie } },
    );
    const listData = (await list.json().catch(() => ({}))) as {
      replies?: unknown[];
      error?: string;
    };
    results.push({
      name: "GET discussion replies",
      ok: list.ok && Array.isArray(listData.replies) && (listData.replies?.length ?? 0) > 0,
      detail: list.ok
        ? `${listData.replies?.length ?? 0} replies`
        : listData.error || `HTTP ${list.status}`,
    });
  }

  // 5. Past seatings list + create
  let seatingId = "";
  {
    const res = await fetch(`${BASE}/api/members/past-seatings`, {
      headers: { Cookie: adminCookie },
    });
    const data = (await res.json().catch(() => ({}))) as {
      events?: unknown[];
      error?: string;
    };
    results.push({
      name: "GET past seatings",
      ok: res.ok && Array.isArray(data.events),
      detail: res.ok
        ? `${data.events?.length ?? 0} events`
        : data.error || `HTTP ${res.status}`,
    });
  }
  {
    const res = await fetch(`${BASE}/api/members/past-seatings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        title: `Smoke Seating ${Date.now()}`,
        dateLabel: "9 Dec 2026",
        dateIso: "2026-12-09",
        tablesLabel: "The Exchange",
        venue: "London",
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      events?: { id?: string }[];
      error?: string;
    };
    seatingId = data.events?.[0]?.id || "";
    results.push({
      name: "POST past seating",
      ok: res.ok && Boolean(seatingId),
      detail: res.ok ? seatingId : data.error || `HTTP ${res.status}`,
    });
  }

  // 6. Blob upload token endpoint (auth check)
  {
    const res = await fetch(`${BASE}/api/blob/upload`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        type: "blob.generate-client-token",
        payload: {
          pathname: "smoke-test.png",
          clientPayload: JSON.stringify({ purpose: "past-seating" }),
          multipart: false,
        },
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      clientToken?: string;
      error?: string;
    };
    results.push({
      name: "Blob client token",
      ok: res.ok && Boolean(data.clientToken),
      detail: res.ok
        ? "token issued"
        : data.error || `HTTP ${res.status}`,
    });
  }

  // 7. Member login
  {
    const memberLogin = await login(MEMBER.email, MEMBER.password);
    results.push({
      name: "Member login",
      ok: memberLogin.ok && Boolean(memberLogin.cookie),
      detail: memberLogin.ok
        ? `profileComplete=${memberLogin.data.session?.profileComplete}`
        : memberLogin.data.error || `HTTP ${memberLogin.status}`,
    });
  }

  // 8. Profile save (idempotent)
  {
    const memberLogin = await login(MEMBER.email, MEMBER.password);
    if (memberLogin.ok && memberLogin.cookie) {
      const res = await fetch(`${BASE}/api/members/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: memberLogin.cookie,
        },
        body: JSON.stringify({
          name: "Test Member",
          profession: "Member",
          city: "London",
          phone: "+44 20 0000 0001",
          bio: "Smoke test bio",
          sector: "business-leadership",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        session?: { profileComplete?: boolean };
      };
      results.push({
        name: "POST profile complete",
        ok: res.ok && data.session?.profileComplete === true,
        detail: res.ok
          ? `profileComplete=${data.session?.profileComplete}`
          : data.error || `HTTP ${res.status}`,
      });
    } else {
      results.push({
        name: "POST profile complete",
        ok: false,
        detail: "member login failed",
      });
    }
  }

  print(results);
  const failed = results.filter((r) => !r.ok).length;
  process.exit(failed ? 1 : 0);
}

function print(results: Result[]) {
  for (const r of results) {
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.detail ? ` — ${r.detail}` : ""}`);
  }
  const failed = results.filter((r) => !r.ok).length;
  console.log(
    `\n${results.length - failed}/${results.length} passed` +
      (failed ? ` · ${failed} failed` : ""),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
