import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  MembersArea,
  MembersPending,
} from "@/components/members/members-area";
import { getMemberSession, listPendingMembers } from "@/lib/auth";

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

  const pending =
    session.role === "admin" ? await listPendingMembers() : [];

  return <MembersArea session={session} initialPending={pending} />;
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
