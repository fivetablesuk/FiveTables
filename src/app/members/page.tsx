import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  MembersArea,
  MembersPending,
} from "@/components/members/members-area";
import { getMemberSession, listPendingMembers } from "@/lib/auth";
import {
  listApprovedDirectory,
  listDiscussions,
  listSavedExperienceSlugs,
} from "@/lib/members-queries";
import { listWaitlistEntries } from "@/lib/waitlist-queries";

export const metadata: Metadata = {
  title: "Members’ Area",
  description: "Your community at Five Tables.",
};

async function MembersGate() {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  if (session.status === "pending") {
    return <MembersPending session={session} />;
  }

  const isAdmin = session.role === "admin";

  const [pending, directory, discussionPosts, saved, waitlist] =
    await Promise.all([
      isAdmin ? listPendingMembers() : Promise.resolve([]),
      listApprovedDirectory(),
      listDiscussions(),
      listSavedExperienceSlugs(session.id),
      isAdmin ? listWaitlistEntries() : Promise.resolve([]),
    ]);

  return (
    <MembersArea
      session={session}
      initialPending={pending}
      directory={directory}
      initialDiscussions={discussionPosts.map((post) => ({
        id: post.id,
        author: post.author,
        table: post.table,
        title: post.title,
        body: post.body,
        replies: post.replies,
      }))}
      initialSaved={saved}
      initialWaitlist={waitlist}
    />
  );
}

export default function MembersPage() {
  return (
    <Suspense
      fallback={
        <div className="member-pending">
          <p className="member-label">Five Tables</p>
          <h1>Loading…</h1>
        </div>
      }
    >
      <MembersGate />
    </Suspense>
  );
}
