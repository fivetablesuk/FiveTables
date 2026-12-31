import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  MembersArea,
  MembersPending,
} from "@/components/members/members-area";
import { ProfileCompletion } from "@/components/members/profile-completion";
import { listAllMembers } from "@/lib/admin-members";
import {
  clearMemberSession,
  getMemberSession,
  listPendingMembers,
} from "@/lib/auth";
import { listManagedExperiences } from "@/lib/experiences-queries";
import {
  listApprovedDirectory,
  listDiscussions,
  listSavedExperienceSlugs,
} from "@/lib/members-queries";
import { listMembershipRequests } from "@/lib/membership-requests";
import { listPastSeatingsWithMedia } from "@/lib/past-seatings-queries";
import { listWaitlistEntries } from "@/lib/waitlist-queries";

export const metadata: Metadata = {
  title: "Members’ Area",
  description: "Your members club at Five Tables.",
};

async function MembersGate() {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  if (session.status === "suspended") {
    await clearMemberSession();
    redirect("/login");
  }

  if (session.status === "pending") {
    return <MembersPending session={session} />;
  }

  if (!session.profileComplete) {
    return <ProfileCompletion session={session} />;
  }

  const isAdmin = session.role === "admin";

  const [
    pending,
    directory,
    discussionPosts,
    saved,
    waitlist,
    allMembers,
    pastSeatings,
    experiences,
    membershipRequests,
  ] = await Promise.all([
    isAdmin ? listPendingMembers() : Promise.resolve([]),
    listApprovedDirectory(),
    listDiscussions(),
    listSavedExperienceSlugs(session.id),
    isAdmin ? listWaitlistEntries() : Promise.resolve([]),
    isAdmin ? listAllMembers() : Promise.resolve([]),
    listPastSeatingsWithMedia({ includeDrafts: isAdmin }),
    listManagedExperiences({ includeDrafts: isAdmin }),
    isAdmin ? listMembershipRequests() : Promise.resolve([]),
  ]);

  return (
    <MembersArea
      session={session}
      initialPending={pending}
      directory={directory}
      initialDiscussions={discussionPosts.map((post) => ({
        id: post.id,
        authorId: post.authorId,
        author: post.author,
        table: post.table,
        title: post.title,
        body: post.body,
        replies: post.replies,
      }))}
      initialSaved={saved}
      initialWaitlist={waitlist}
      initialMembers={allMembers}
      initialPastSeatings={pastSeatings}
      initialExperiences={experiences}
      initialMembershipRequests={membershipRequests}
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
