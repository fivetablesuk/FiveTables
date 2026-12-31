"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ExperiencesPanel } from "@/components/members/experiences-panel";
import { MembershipTiersPanel } from "@/components/members/membership-tiers-panel";
import { PastSeatingsPanel } from "@/components/members/past-seatings-panel";
import { ProfilePanel } from "@/components/members/profile-panel";
import type { MemberSession } from "@/lib/auth";
import type { ManagedExperience } from "@/lib/experiences-queries";
import { TABLE_FILTERS } from "@/lib/members-directory";
import type { MembershipRequestRow } from "@/lib/membership-requests";
import type { PastSeating } from "@/lib/past-seatings";
import { SECTORS } from "@/lib/sectors";

export type PendingApproval = {
  id: string;
  name: string;
  email: string;
  sector: string | null;
  tableRoman: string;
  tableName: string;
  createdAt: string | Date;
};

export type WaitlistPerson = {
  id: string;
  name: string;
  email: string;
  phone: string;
  sector: string;
  referredBy: string | null;
  createdAt: string | Date;
  memberId?: string | null;
  accountStatus?: "none" | "approved" | "pending" | "suspended";
  applicationStatus?: "none" | "invited" | "submitted" | "approved" | "declined";
  application?: {
    profession: string | null;
    organisation: string | null;
    city: string | null;
    linkedin: string | null;
    achievement: string | null;
    trajectory: string | null;
    contribution: string | null;
    characterStatement: string | null;
    callAvailability: string | null;
    nearLondon: boolean | null;
    jobTitle: string | null;
    professionalLevel: string | null;
    professionalLevelOther: string | null;
    professionalExperience: string | null;
    hearAbout: string | null;
    referredBy: string | null;
    referrerRelationship: string | null;
    experiences: string | null;
    socialSetting: string | null;
    submittedAt: string | Date | null;
  } | null;
};

export type AdminMember = {
  id: string;
  name: string;
  email: string;
  profession: string | null;
  city: string | null;
  role: string;
  status: string;
  sector: string | null;
  tableRoman: string;
  tableName: string;
  createdAt: string | Date;
  approvedAt: string | Date | null;
};

export type DirectoryPerson = {
  id: string;
  name: string;
  initials: string;
  role: string;
  table: string;
  sector: string;
  city: string;
};

export type DiscussionPost = {
  id: string;
  authorId?: string;
  author: string;
  table: string;
  title: string;
  body: string;
  replies: number;
};

export type DiscussionReply = {
  id: string;
  author: string;
  table: string;
  body: string;
  createdAt?: string | Date;
};

type Tab =
  | "Overview"
  | "Experiences"
  | "Past Seatings"
  | "The Exchange"
  | "Discussions"
  | "My Table"
  | "Profile"
  | "Membership Tiers"
  | "Approvals"
  | "Early Access"
  | "Members";

function sectorLabel(sector: string) {
  return SECTORS.find((item) => item.value === sector)?.label ?? sector;
}

const NAV_ITEMS: { name: Tab; icon: ReactNode }[] = [
  {
    name: "Overview",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "Experiences",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <rect
          x="3.5"
          y="5"
          width="17"
          height="15"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    name: "Past Seatings",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <rect x="3.5" y="5" width="7" height="7" stroke="currentColor" strokeWidth="1.4" />
        <rect x="13.5" y="5" width="7" height="7" stroke="currentColor" strokeWidth="1.4" />
        <rect x="3.5" y="14" width="7" height="7" stroke="currentColor" strokeWidth="1.4" />
        <rect x="13.5" y="14" width="7" height="7" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    name: "The Exchange",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="9" cy="9" r="3.2" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="15.5" cy="14.5" r="3.2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M11.4 10.8 13 12.6" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    name: "Discussions",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M5 6.5h14v9H9.5L5 19v-12.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "My Table",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M8 19c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M9 8.5c0-1.8 1.3-3 3-3s3 1.2 3 3c0 2.2-1.3 3.5-3 4.5-1.7-1-3-2.3-3-4.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    ),
  },
  {
    name: "Profile",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="9" r="3.2" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M5.5 19c1.5-3 3.8-4.5 6.5-4.5S17 16 18.5 19"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: "Membership Tiers",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="m3 16 2.5-8 3.5 4L12 5l3 7 3.5-4L21 16H3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M4 18h16" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
];

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="12" cy="11" r="2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function BookmarkIcon({ filled }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} aria-hidden>
      <path
        d="M7 4.5h10v15l-5-3.2-5 3.2v-15Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function monthLabel() {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export function MembersArea({
  session,
  initialPending = [],
  directory = [],
  initialDiscussions = [],
  initialSaved = [],
  initialWaitlist = [],
  initialMembers = [],
  initialPastSeatings = [],
  initialExperiences = [],
  initialMembershipRequests = [],
}: {
  session: MemberSession;
  initialPending?: PendingApproval[];
  directory?: DirectoryPerson[];
  initialDiscussions?: DiscussionPost[];
  initialSaved?: string[];
  initialWaitlist?: WaitlistPerson[];
  initialMembers?: AdminMember[];
  initialPastSeatings?: PastSeating[];
  initialExperiences?: ManagedExperience[];
  initialMembershipRequests?: MembershipRequestRow[];
}) {
  const router = useRouter();
  const [liveSession, setLiveSession] = useState(session);
  const [tab, setTab] = useState<Tab>("Overview");
  const [saved, setSaved] = useState<string[]>(initialSaved);
  const [experiences, setExperiences] =
    useState<ManagedExperience[]>(initialExperiences);
  const [selectedExperience, setSelectedExperience] = useState<string | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [waitlistSearch, setWaitlistSearch] = useState("");
  const [tableFilter, setTableFilter] = useState("all");
  const [discussions, setDiscussions] =
    useState<DiscussionPost[]>(initialDiscussions);
  const [draft, setDraft] = useState({ title: "", body: "" });
  const [signingOut, setSigningOut] = useState(false);
  const [pending, setPending] = useState<PendingApproval[]>(initialPending);
  const [waitlist, setWaitlist] = useState<WaitlistPerson[]>(initialWaitlist);
  const [waitlistRefreshing, setWaitlistRefreshing] = useState(false);
  const [adminMembers, setAdminMembers] =
    useState<AdminMember[]>(initialMembers);
  const [memberSearch, setMemberSearch] = useState("");
  const [approvalBusyId, setApprovalBusyId] = useState<string | null>(null);
  const [inviteBusyId, setInviteBusyId] = useState<string | null>(null);
  const [inviteMessage, setInviteMessage] = useState<string | null>(null);
  const [memberBusyId, setMemberBusyId] = useState<string | null>(null);
  const [membershipRequests, setMembershipRequests] = useState(
    initialMembershipRequests,
  );
  const [membershipRequestBusyId, setMembershipRequestBusyId] = useState<
    string | null
  >(null);
  const [membershipRequestMessage, setMembershipRequestMessage] = useState<
    string | null
  >(null);
  const [posting, setPosting] = useState(false);
  const [openDiscussionId, setOpenDiscussionId] = useState<string | null>(null);
  const [repliesById, setRepliesById] = useState<
    Record<string, DiscussionReply[]>
  >({});
  const [replyDraft, setReplyDraft] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [repliesLoading, setRepliesLoading] = useState(false);

  const isAdmin = liveSession.role === "admin";
  const experience = experiences.find(
    (item) => item.slug === selectedExperience,
  );

  const filteredMembers = useMemo(() => {
    return directory.filter((member) => {
      const matchesTable =
        tableFilter === "all" || member.table === tableFilter;
      const haystack = `${member.name} ${member.role} ${member.city}`.toLowerCase();
      return matchesTable && haystack.includes(search.toLowerCase());
    });
  }, [directory, search, tableFilter]);

  const tableMembers = directory.filter(
    (member) => member.table === liveSession.table,
  );

  const filteredWaitlist = useMemo(() => {
    const q = waitlistSearch.toLowerCase();
    return waitlist.filter((person) =>
      `${person.name} ${person.email} ${person.sector} ${person.referredBy ?? ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [waitlist, waitlistSearch]);

  const filteredAdminMembers = useMemo(() => {
    const q = memberSearch.toLowerCase();
    return adminMembers.filter((person) =>
      `${person.name} ${person.email} ${person.role} ${person.status} ${person.tableName}`
        .toLowerCase()
        .includes(q),
    );
  }, [adminMembers, memberSearch]);

  async function toggleSave(slug: string) {
    setSaved((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug],
    );
    try {
      const response = await fetch("/api/members/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = (await response.json()) as { saved?: string[] };
      if (response.ok && data.saved) setSaved(data.saved);
    } catch {
      // keep optimistic state
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  async function postDiscussion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.title.trim() || !draft.body.trim() || posting) return;
    setPosting(true);
    try {
      const response = await fetch("/api/members/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = (await response.json()) as { post?: DiscussionPost };
      if (response.ok && data.post) {
        setDiscussions((current) => [data.post!, ...current]);
        setDraft({ title: "", body: "" });
      }
    } finally {
      setPosting(false);
    }
  }

  async function openDiscussion(id: string) {
    if (openDiscussionId === id) {
      setOpenDiscussionId(null);
      setReplyDraft("");
      return;
    }
    setOpenDiscussionId(id);
    setReplyDraft("");
    if (repliesById[id]) return;
    setRepliesLoading(true);
    try {
      const response = await fetch(`/api/members/discussions/${id}/replies`);
      const data = (await response.json()) as { replies?: DiscussionReply[] };
      if (response.ok && data.replies) {
        setRepliesById((current) => ({ ...current, [id]: data.replies! }));
      }
    } finally {
      setRepliesLoading(false);
    }
  }

  async function deleteDiscussion(id: string) {
    if (!window.confirm("Delete this discussion?")) return;
    try {
      const response = await fetch(`/api/members/discussions/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) return;
      setDiscussions((current) => current.filter((post) => post.id !== id));
      if (openDiscussionId === id) setOpenDiscussionId(null);
    } catch {
      // keep list
    }
  }

  async function postReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!openDiscussionId || !replyDraft.trim() || replyBusy) return;
    setReplyBusy(true);
    try {
      const response = await fetch(
        `/api/members/discussions/${openDiscussionId}/replies`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: replyDraft }),
        },
      );
      const data = (await response.json()) as { reply?: DiscussionReply };
      if (response.ok && data.reply) {
        setRepliesById((current) => ({
          ...current,
          [openDiscussionId]: [
            ...(current[openDiscussionId] ?? []),
            data.reply!,
          ],
        }));
        setDiscussions((current) =>
          current.map((post) =>
            post.id === openDiscussionId
              ? { ...post, replies: post.replies + 1 }
              : post,
          ),
        );
        setReplyDraft("");
      }
    } finally {
      setReplyBusy(false);
    }
  }

  async function handleApproval(
    id: string,
    action: "approve" | "reject",
  ) {
    setApprovalBusyId(id);
    try {
      const response = await fetch("/api/auth/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = (await response.json()) as {
        pending?: PendingApproval[];
      };
      if (response.ok && data.pending) {
        setPending(data.pending);
      }
    } finally {
      setApprovalBusyId(null);
    }
  }

  async function handleMembershipRequest(
    id: string,
    action: "approve" | "reject",
  ) {
    setMembershipRequestBusyId(id);
    setMembershipRequestMessage(null);
    try {
      const response = await fetch("/api/admin/membership-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = (await response.json()) as {
        requests?: MembershipRequestRow[];
        message?: string;
        error?: string;
      };
      if (!response.ok) {
        setMembershipRequestMessage(data.error || "Unable to update request.");
        return;
      }
      if (data.requests) setMembershipRequests(data.requests);
      setMembershipRequestMessage(data.message || "Request updated.");
    } catch {
      setMembershipRequestMessage("Unable to update request. Please try again.");
    } finally {
      setMembershipRequestBusyId(null);
    }
  }

  async function refreshWaitlist() {
    if (!isAdmin) return;
    setWaitlistRefreshing(true);
    try {
      const response = await fetch("/api/admin/waitlist", {
        cache: "no-store",
      });
      const data = (await response.json()) as { entries?: WaitlistPerson[] };
      if (response.ok && data.entries) {
        setWaitlist(data.entries);
      }
    } catch {
      // Keep the last successful list if a refresh fails.
    } finally {
      setWaitlistRefreshing(false);
    }
  }

  useEffect(() => {
    if (!isAdmin) return;
    if (tab !== "Early Access" && tab !== "Overview" && tab !== "Approvals") {
      return;
    }
    void refreshWaitlist();
    const timer = window.setInterval(() => {
      void refreshWaitlist();
    }, 20000);
    return () => window.clearInterval(timer);
    // Refresh when the admin opens these views so new waitlist joins appear.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, isAdmin]);

  async function inviteFromWaitlist(
    id: string,
    action: "send_application" | "admit_cohort",
  ) {
    setInviteBusyId(id);
    setInviteMessage(null);
    try {
      const response = await fetch("/api/admin/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = (await response.json()) as {
        error?: string;
        entries?: WaitlistPerson[];
      };
      if (!response.ok) {
        setInviteMessage(data.error || "Unable to update this waiting-list request.");
        return;
      }
      if (data.entries) setWaitlist(data.entries);
      setInviteMessage(
        action === "admit_cohort"
          ? "Cohort Member created. They can set a password from the email."
          : "Application form sent. They stay on the waiting list until they apply and complete the vetting call.",
      );
      const membersResponse = await fetch("/api/admin/members");
      const membersData = (await membersResponse.json()) as {
        members?: AdminMember[];
      };
      if (membersResponse.ok && membersData.members) {
        setAdminMembers(membersData.members);
      }
    } catch {
      setInviteMessage("Unable to update this waiting-list request. Please try again.");
    } finally {
      setInviteBusyId(null);
    }
  }

  async function handleMemberAction(
    id: string,
    action: "approve" | "suspend" | "make_admin" | "make_member",
  ) {
    setMemberBusyId(id);
    try {
      const response = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = (await response.json()) as { members?: AdminMember[] };
      if (response.ok && data.members) {
        setAdminMembers(data.members);
        setPending(
          data.members
            .filter((member) => member.status === "pending")
            .map((member) => ({
              id: member.id,
              name: member.name,
              email: member.email,
              sector: member.sector,
              tableRoman: member.tableRoman,
              tableName: member.tableName,
              createdAt: member.createdAt,
            })),
        );
        router.refresh();
      }
    } finally {
      setMemberBusyId(null);
    }
  }

  function ExperienceCard({
    slug,
    title,
    summary,
    image,
    month,
  }: {
    slug: string;
    title: string;
    summary: string;
    image: string;
    month: string;
  }) {
    const isSaved = saved.includes(slug);
    return (
      <article className="member-experience">
        <div className="member-experience-image">
          <Image src={image} alt={title} fill sizes="(max-width:900px) 100vw, 40vw" />
          <button
            type="button"
            className="member-save"
            aria-label={`${isSaved ? "Unsave" : "Save"} ${title}`}
            aria-pressed={isSaved}
            onClick={() => toggleSave(slug)}
          >
            <BookmarkIcon filled={isSaved} />
          </button>
        </div>
        <div className="member-experience-copy">
          <p className="member-label">{month}</p>
          <h3>{title}</h3>
          <p>{summary}</p>
          <button
            type="button"
            className="member-text-link"
            onClick={() => setSelectedExperience(slug)}
          >
            View details
          </button>
        </div>
      </article>
    );
  }

  function renderWelcome(label: string, title: string, copy: string) {
    return (
      <div className="member-welcome">
        <div>
          <p className="member-label">{label}</p>
          <h1>{title}</h1>
          <p>{copy}</p>
        </div>
        <div className="member-welcome-date">
          <CalendarIcon />
          <span>{monthLabel()}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="member-app min-h-svh bg-background text-foreground">
      <div className="member-preview-bar">
        <span>Members’ Area</span>
        <span>Your members club</span>
      </div>

      <header className="member-header">
        <Link href="/" className="member-wordmark">
          Five Tables
          <span>Members’ Area</span>
        </Link>
        <div className="member-header-actions">
          <Link href="/" className="member-back">
            Back to website
          </Link>
          <button
            type="button"
            className="member-back"
            onClick={signOut}
            disabled={signingOut}
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
          <span className="member-avatar" aria-hidden>
            {session.initials}
          </span>
        </div>
      </header>

      <div className="member-shell">
        <aside className="member-sidebar">
          <p className="member-label">Navigate</p>
          <nav aria-label="Members">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.name}
                type="button"
                className={
                  tab === item.name
                    ? "member-nav-item is-active"
                    : "member-nav-item"
                }
                aria-current={tab === item.name ? "page" : undefined}
                onClick={() => setTab(item.name)}
              >
                {item.icon}
                <span>{item.name}</span>
              </button>
            ))}
            {isAdmin ? (
              <>
                <button
                  type="button"
                  className={
                    tab === "Approvals"
                      ? "member-nav-item is-active"
                      : "member-nav-item"
                  }
                  aria-current={tab === "Approvals" ? "page" : undefined}
                  onClick={() => setTab("Approvals")}
                >
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M12 3.5 19 6v5.5c0 4.4-2.9 7.8-7 9.5-4.1-1.7-7-5.1-7-9.5V6l7-2.5Z"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Approvals</span>
                </button>
                <button
                  type="button"
                  className={
                    tab === "Early Access"
                      ? "member-nav-item is-active"
                      : "member-nav-item"
                  }
                  aria-current={tab === "Early Access" ? "page" : undefined}
                  onClick={() => setTab("Early Access")}
                >
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M4 7h16M4 12h16M4 17h10"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                  </svg>
                  <span>Early Access</span>
                </button>
                <button
                  type="button"
                  className={
                    tab === "Members"
                      ? "member-nav-item is-active"
                      : "member-nav-item"
                  }
                  aria-current={tab === "Members" ? "page" : undefined}
                  onClick={() => setTab("Members")}
                >
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                    <circle
                      cx="9"
                      cy="8"
                      r="3"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <circle
                      cx="16"
                      cy="9"
                      r="2.5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M3.5 18c0-2.5 2.4-4.5 5.5-4.5s5.5 2 5.5 4.5M13.5 18c.3-1.7 1.7-3 3.5-3 1.5 0 2.8.8 3.4 2"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                  </svg>
                  <span>Members</span>
                </button>
              </>
            ) : null}
          </nav>

          <div className="member-sidebar-table">
            <p className="member-label">Your Table</p>
            <div className="member-roman">{session.table}</div>
            <p>{session.tableName}</p>
            <span className="member-label">Your professional home</span>
          </div>
          <p className="member-sidebar-motto">
            Your seat at the table
          </p>
        </aside>

        <main className="member-main">
          {tab === "Overview" ? (
            <>
              {renderWelcome(
                "Welcome back",
                `Welcome back, ${session.firstName}`,
                "Good company. Meaningful connections. A members club to call your own.",
              )}

              <div className="member-summary">
                <div>
                  <p className="member-label">Your Table</p>
                  <strong>
                    {session.table}
                    <span>{session.tableName}</span>
                  </strong>
                </div>
                <div>
                  <p className="member-label">
                    {isAdmin ? "Awaiting approval" : "On the calendar"}
                  </p>
                  <strong>
                    {isAdmin ? pending.length : experiences.length}
                    <span>
                      {isAdmin ? "Member applications" : "Curated experiences"}
                    </span>
                  </strong>
                </div>
                <div>
                  <p className="member-label">
                    {isAdmin ? "Early access" : "Your collection"}
                  </p>
                  <strong>
                    {isAdmin ? waitlist.length : saved.length}
                    <span>
                      {isAdmin ? "Waitlist requests" : "Saved experiences"}
                    </span>
                  </strong>
                </div>
              </div>

              {isAdmin ? (
                <div className="member-filter-row" style={{ marginBottom: 36 }}>
                  <button
                    type="button"
                    className="member-chip"
                    onClick={() => setTab("Early Access")}
                  >
                    Review early access
                  </button>
                  <button
                    type="button"
                    className="member-chip"
                    onClick={() => setTab("Approvals")}
                  >
                    Open approvals
                  </button>
                  <button
                    type="button"
                    className="member-chip"
                    onClick={() => setTab("Members")}
                  >
                    Manage members
                  </button>
                </div>
              ) : null}

              <section className="member-section">
                <div className="member-section-heading">
                  <div>
                    <p className="member-label">Make time for good company</p>
                    <h2>Upcoming experiences</h2>
                  </div>
                  <button
                    type="button"
                    className="member-text-link"
                    onClick={() => setTab("Experiences")}
                  >
                    View all
                  </button>
                </div>
                <div className="member-experience-grid">
                  {experiences
                    .filter((item) => isAdmin || item.status === "published")
                    .slice(0, 2)
                    .map((item) => (
                      <ExperienceCard
                        key={item.slug}
                        slug={item.slug}
                        title={item.title}
                        summary={item.summary}
                        image={item.image}
                        month={item.monthLabel}
                      />
                    ))}
                </div>
              </section>
            </>
          ) : null}

          {tab === "Experiences" ? (
            <ExperiencesPanel
              initialExperiences={experiences}
              savedSlugs={saved}
              isAdmin={isAdmin}
              onToggleSave={toggleSave}
              onExperiencesChange={setExperiences}
            />
          ) : null}

          {tab === "Past Seatings" ? (
            <PastSeatingsPanel
              initialEvents={initialPastSeatings}
              isAdmin={isAdmin}
            />
          ) : null}

          {tab === "Membership Tiers" ? <MembershipTiersPanel /> : null}

          {tab === "The Exchange" ? (
            <>
              {renderWelcome(
                "The Exchange",
                "Five Tables. One Centre.",
                "Your Table is where you begin. The Exchange is where everyone meets.",
              )}
              <div className="member-exchange-band">
                <div>
                  <p className="member-label">Five sectors. One members club.</p>
                  <h2>Meet the people across your wider members club.</h2>
                  <p>
                    {directory.length} approved{" "}
                    {directory.length === 1 ? "member" : "members"} across the
                    five tables.
                  </p>
                </div>
              </div>
              <div className="member-directory-filters">
                <div className="member-search">
                  <SearchIcon />
                  <input
                    aria-label="Search members"
                    placeholder="Search by name, profession or city"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
                <select
                  aria-label="Filter members by table"
                  value={tableFilter}
                  onChange={(event) => setTableFilter(event.target.value)}
                >
                  {TABLE_FILTERS.map((filter) => (
                    <option key={filter.value} value={filter.value}>
                      {filter.label}
                    </option>
                  ))}
                </select>
              </div>
              {filteredMembers.length === 0 ? (
                <p className="member-empty">
                  {directory.length === 0
                    ? "No members to show yet."
                    : "No members match your search."}
                </p>
              ) : (
                <div className="member-directory-grid">
                  {filteredMembers.map((member) => (
                    <article key={member.id} className="member-person">
                      <div className="member-person-top">
                        <span className="member-avatar">{member.initials}</span>
                        <span className="member-label">Table {member.table}</span>
                      </div>
                      <h2>{member.name}</h2>
                      <p>{member.role}</p>
                      <div className="member-city">
                        <PinIcon />
                        <span>{member.city}</span>
                      </div>
                      <span className="member-label">{member.sector}</span>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : null}

          {tab === "Discussions" ? (
            <>
              {renderWelcome(
                "Table conversations",
                "Discussions",
                "Share ideas, questions and introductions with the members club.",
              )}
              <form className="member-section member-compose" onSubmit={postDiscussion}>
                <input
                  aria-label="Discussion title"
                  placeholder="Start a conversation"
                  value={draft.title}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                />
                <textarea
                  aria-label="Discussion message"
                  placeholder="What would you like to discuss?"
                  rows={3}
                  value={draft.body}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      body: event.target.value,
                    }))
                  }
                />
                <button type="submit" className="member-chip" disabled={posting}>
                  {posting ? "Posting…" : "Post"}
                </button>
              </form>
              {discussions.length === 0 ? (
                <p className="member-empty">No discussions yet. Start one above.</p>
              ) : null}
              <div className="member-discussion-list">
                {discussions.map((post) => {
                  const isOpen = openDiscussionId === post.id;
                  const thread = repliesById[post.id] ?? [];
                  return (
                    <article key={post.id} className="member-person">
                      <span className="member-label">
                        {post.author} · Table {post.table}
                      </span>
                      <h2>{post.title}</h2>
                      <p>{post.body}</p>
                      <div className="seating-admin-actions">
                        <button
                          type="button"
                          className="member-chip"
                          onClick={() => openDiscussion(post.id)}
                        >
                          {isOpen
                            ? "Hide thread"
                            : `${post.replies} ${post.replies === 1 ? "reply" : "replies"}`}
                        </button>
                        {post.authorId === liveSession.id || isAdmin ? (
                          <button
                            type="button"
                            className="member-back"
                            onClick={() => deleteDiscussion(post.id)}
                          >
                            Delete
                          </button>
                        ) : null}
                      </div>
                      {isOpen ? (
                        <div className="member-discussion-thread">
                          {repliesLoading && thread.length === 0 ? (
                            <p className="member-sample-note">Loading replies…</p>
                          ) : null}
                          {thread.length === 0 && !repliesLoading ? (
                            <p className="member-sample-note">
                              No replies yet. Be the first.
                            </p>
                          ) : null}
                          {thread.map((reply) => (
                            <div key={reply.id} className="member-discussion-reply">
                              <span className="member-label">
                                {reply.author} · Table {reply.table}
                              </span>
                              <p>{reply.body}</p>
                            </div>
                          ))}
                          <form
                            className="member-compose member-reply-compose"
                            onSubmit={postReply}
                          >
                            <textarea
                              aria-label="Write a reply"
                              placeholder="Write a reply…"
                              rows={2}
                              value={replyDraft}
                              onChange={(event) =>
                                setReplyDraft(event.target.value)
                              }
                            />
                            <button
                              type="submit"
                              className="member-chip"
                              disabled={replyBusy}
                            >
                              {replyBusy ? "Sending…" : "Reply"}
                            </button>
                          </form>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </>
          ) : null}

          {tab === "Profile" ? (
            <ProfilePanel
              session={liveSession}
              onSessionUpdate={setLiveSession}
            />
          ) : null}

          {tab === "My Table" ? (
            <>
              {renderWelcome(
                `Your professional home · Table ${liveSession.table}`,
                liveSession.tableName,
                "Founders, leaders and decision-makers. Shared ambition, different perspectives.",
              )}
              <div className="member-table-intro">
                <p className="member-label">A place among your peers.</p>
                <h2>
                  Your Table is your professional home. Five Tables is your wider
                  members club.
                </h2>
                <p>
                  Beyond your Table — join the wider conversation across all five
                  sectors.
                </p>
                <button
                  type="button"
                  className="member-chip"
                  onClick={() => setTab("The Exchange")}
                >
                  Explore The Exchange
                </button>
              </div>
              <section className="member-section">
                <div className="member-section-heading">
                  <div>
                    <p className="member-label">At your table</p>
                    <h2>Fellow members</h2>
                  </div>
                </div>
                <div className="member-directory-grid">
                  {tableMembers.map((member) => (
                    <article key={member.id} className="member-person">
                      <div className="member-person-top">
                        <span className="member-avatar">{member.initials}</span>
                        <span className="member-label">Table {member.table}</span>
                      </div>
                      <h2>{member.name}</h2>
                      <p>{member.role}</p>
                      <div className="member-city">
                        <PinIcon />
                        <span>{member.city}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          ) : null}

          {tab === "Approvals" && isAdmin ? (
            <>
              {renderWelcome(
                "Admin",
                "Approvals",
                "Account access and membership tier requests — review before payment. Waiting-list applications appear under Early Access.",
              )}
              <section className="member-section" style={{ marginBottom: 28 }}>
                <p className="member-label">Latest early access</p>
                <p className="member-sample-note" style={{ marginBottom: 14 }}>
                  {waitlist.length} waiting-list{" "}
                  {waitlist.length === 1 ? "request" : "requests"}. New joins
                  show here and under Early Access.
                </p>
                {waitlist.length === 0 ? (
                  <p className="member-empty">No waiting-list requests yet.</p>
                ) : (
                  <div className="member-discussion-list">
                    {waitlist.slice(0, 5).map((person) => (
                      <article
                        key={person.id}
                        className="member-person"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "minmax(0, 1fr) auto",
                          alignItems: "center",
                          gap: 16,
                        }}
                      >
                        <div>
                          <h2>{person.name}</h2>
                          <p>{person.email}</p>
                          <span className="member-label">
                            {sectorLabel(person.sector)} ·{" "}
                            {new Date(person.createdAt).toLocaleString("en-GB")}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  className="member-chip"
                  style={{ marginTop: 12 }}
                  onClick={() => setTab("Early Access")}
                >
                  Open Early Access
                </button>
              </section>
              <section className="member-section" style={{ marginBottom: 28 }}>
                <p className="member-label">Account access</p>
                {pending.length === 0 ? (
                  <p className="member-empty">No one is waiting for approval.</p>
                ) : (
                  <div className="member-discussion-list">
                    {pending.map((person) => (
                      <article
                        key={person.id}
                        className="member-person"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "minmax(0, 1fr) auto",
                          alignItems: "center",
                          gap: 16,
                        }}
                      >
                        <div>
                          <h2>{person.name || "No name given"}</h2>
                          <p>{person.email}</p>
                          <span className="member-label">
                            {person.tableName ||
                              person.sector ||
                              "No Table chosen"}{" "}
                            · Joined{" "}
                            {new Date(person.createdAt).toLocaleDateString(
                              "en-GB",
                            )}
                          </span>
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="member-chip"
                            disabled={approvalBusyId === person.id}
                            onClick={() => handleApproval(person.id, "approve")}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="member-back"
                            disabled={approvalBusyId === person.id}
                            onClick={() => handleApproval(person.id, "reject")}
                          >
                            Reject
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="member-section">
                <p className="member-label">Membership tier requests</p>
                <p className="member-sample-note" style={{ marginBottom: 14 }}>
                  Approve before arranging payment. Stripe membership checkout
                  stays manual until launch links are ready.
                </p>
                {membershipRequestMessage ? (
                  <p className="member-sample-note" role="status">
                    {membershipRequestMessage}
                  </p>
                ) : null}
                {membershipRequests.length === 0 ? (
                  <p className="member-empty">No tier requests yet.</p>
                ) : (
                  <div className="member-discussion-list">
                    {membershipRequests.map((request) => (
                      <article
                        key={request.id}
                        className="member-person"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "minmax(0, 1fr) auto",
                          alignItems: "center",
                          gap: 16,
                        }}
                      >
                        <div>
                          <h2>{request.memberName}</h2>
                          <p>{request.memberEmail}</p>
                          <span className="member-label">
                            {request.tierLabel} · {request.status} ·{" "}
                            {new Date(request.createdAt).toLocaleDateString(
                              "en-GB",
                            )}
                          </span>
                        </div>
                        {request.status === "pending" ? (
                          <div style={{ display: "flex", gap: 8 }}>
                            <button
                              type="button"
                              className="member-chip"
                              disabled={
                                membershipRequestBusyId === request.id
                              }
                              onClick={() =>
                                handleMembershipRequest(request.id, "approve")
                              }
                            >
                              Approve tier
                            </button>
                            <button
                              type="button"
                              className="member-back"
                              disabled={
                                membershipRequestBusyId === request.id
                              }
                              onClick={() =>
                                handleMembershipRequest(request.id, "reject")
                              }
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="member-label">
                            {request.status}
                          </span>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : null}

          {tab === "Early Access" && isAdmin ? (
            <>
              {renderWelcome(
                "Admin",
                "Early Access",
                "Everyone who registered interest stays here until you send the application form. After the form and vetting call, admit them as a Cohort Member.",
              )}
              <div className="member-directory-filters">
                <div className="member-search">
                  <SearchIcon />
                  <input
                    aria-label="Search early access"
                    placeholder="Search by name, email, sector or referral"
                    value={waitlistSearch}
                    onChange={(event) => setWaitlistSearch(event.target.value)}
                  />
                </div>
                <div className="member-sample-note" style={{ alignSelf: "center" }}>
                  {waitlist.length} total requests
                </div>
                <button
                  type="button"
                  className="member-chip"
                  disabled={waitlistRefreshing}
                  onClick={() => void refreshWaitlist()}
                >
                  {waitlistRefreshing ? "Refreshing…" : "Refresh"}
                </button>
              </div>
              {inviteMessage ? (
                <p className="member-sample-note" role="status">
                  {inviteMessage}
                </p>
              ) : null}
              {filteredWaitlist.length === 0 ? (
                <p className="member-empty">No early access requests found.</p>
              ) : (
                <div className="member-discussion-list">
                  {filteredWaitlist.map((person) => (
                    <article
                      key={person.id}
                      className="member-person"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) auto",
                        alignItems: "center",
                        gap: 16,
                      }}
                    >
                      <div>
                        <h2>{person.name}</h2>
                        <p>{person.email}</p>
                        <p>{person.phone}</p>
                        <span className="member-label">
                          {sectorLabel(person.sector)}
                          {person.referredBy
                            ? ` · Referred by ${person.referredBy}`
                            : ""}{" "}
                          ·{" "}
                          {new Date(person.createdAt).toLocaleString("en-GB")}
                        </span>
                      </div>
                      <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
                        <span className="member-label">
                          {person.accountStatus === "approved" ||
                          person.applicationStatus === "approved"
                            ? "Cohort Member"
                            : person.applicationStatus === "submitted"
                              ? "Application received"
                              : person.applicationStatus === "invited"
                                ? "Application sent"
                                : person.accountStatus === "pending"
                                  ? "Account pending"
                                  : person.accountStatus === "suspended"
                                    ? "Suspended"
                                    : "Waiting list"}
                        </span>
                        {person.applicationStatus === "submitted" &&
                        person.application ? (
                          <details className="member-label" style={{ textAlign: "right" }}>
                            <summary>View application</summary>
                            <p>{person.application.jobTitle || person.application.profession}</p>
                            <p>
                              {person.application.professionalLevel}
                              {person.application.professionalLevelOther
                                ? ` · ${person.application.professionalLevelOther}`
                                : ""}
                            </p>
                            <p>{person.application.professionalExperience}</p>
                            <p>
                              {person.application.nearLondon == null
                                ? person.application.city
                                : person.application.nearLondon
                                  ? "Based in or near London"
                                  : "Not based in or near London"}
                            </p>
                            <p>{person.application.linkedin}</p>
                            <p>{person.application.hearAbout}</p>
                            <p>{person.application.referredBy}</p>
                            <p>{person.application.referrerRelationship}</p>
                            <p>{person.application.experiences}</p>
                            <p>{person.application.socialSetting}</p>
                            {person.application.achievement ? (
                              <p>{person.application.achievement}</p>
                            ) : null}
                          </details>
                        ) : null}
                        {person.applicationStatus === "submitted" ? (
                          <button
                            type="button"
                            className="member-chip"
                            disabled={inviteBusyId === person.id}
                            onClick={() =>
                              inviteFromWaitlist(person.id, "admit_cohort")
                            }
                          >
                            {inviteBusyId === person.id
                              ? "Admitting…"
                              : "Admit Cohort Member"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="member-chip"
                            disabled={
                              inviteBusyId === person.id ||
                              person.accountStatus === "approved" ||
                              person.applicationStatus === "approved"
                            }
                            onClick={() =>
                              inviteFromWaitlist(person.id, "send_application")
                            }
                          >
                            {inviteBusyId === person.id
                              ? "Sending…"
                              : person.applicationStatus === "invited"
                                ? "Resend form"
                                : person.accountStatus === "approved"
                                  ? "Admitted"
                                  : "Send application"}
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : null}

          {tab === "Members" && isAdmin ? (
            <>
              {renderWelcome(
                "Admin",
                "Members",
                "Member accounts — approve, suspend, or change roles. Admin accounts stay hidden.",
              )}
              <div className="member-directory-filters">
                <div className="member-search">
                  <SearchIcon />
                  <input
                    aria-label="Search members"
                    placeholder="Search by name, email, role or status"
                    value={memberSearch}
                    onChange={(event) => setMemberSearch(event.target.value)}
                  />
                </div>
                <div className="member-sample-note" style={{ alignSelf: "center" }}>
                  {adminMembers.length} accounts
                </div>
              </div>
              {filteredAdminMembers.length === 0 ? (
                <p className="member-empty">No members found.</p>
              ) : (
                <div className="member-discussion-list">
                  {filteredAdminMembers.map((person) => (
                    <article
                      key={person.id}
                      className="member-person"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) auto",
                        alignItems: "center",
                        gap: 16,
                      }}
                    >
                      <div>
                        <h2>{person.name}</h2>
                        <p>{person.email}</p>
                        <span className="member-label">
                          {person.tableName} · {person.role} · {person.status}
                          {person.profession ? ` · ${person.profession}` : ""}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {person.status !== "approved" ? (
                          <button
                            type="button"
                            className="member-chip"
                            disabled={
                              memberBusyId === person.id ||
                              person.id === session.id
                            }
                            onClick={() =>
                              handleMemberAction(person.id, "approve")
                            }
                          >
                            Approve
                          </button>
                        ) : null}
                        {person.status !== "suspended" ? (
                          <button
                            type="button"
                            className="member-back"
                            disabled={
                              memberBusyId === person.id ||
                              person.id === session.id
                            }
                            onClick={() =>
                              handleMemberAction(person.id, "suspend")
                            }
                          >
                            Suspend
                          </button>
                        ) : null}
                        {person.role !== "admin" ? (
                          <button
                            type="button"
                            className="member-chip"
                            disabled={
                              memberBusyId === person.id ||
                              person.id === session.id
                            }
                            onClick={() =>
                              handleMemberAction(person.id, "make_admin")
                            }
                          >
                            Make admin
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="member-back"
                            disabled={
                              memberBusyId === person.id ||
                              person.id === session.id
                            }
                            onClick={() =>
                              handleMemberAction(person.id, "make_member")
                            }
                          >
                            Make member
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : null}

          <footer className="member-footer">
            <span>Five Tables</span>
            <span>Value · Representation · Impact</span>
            <span>London · By Invitation</span>
          </footer>
        </main>
      </div>

      {experience ? (
        <div
          className="member-dialog-backdrop"
          role="presentation"
          onClick={() => setSelectedExperience(null)}
        >
          <div
            className="member-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={experience.title}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="member-back"
              onClick={() => setSelectedExperience(null)}
            >
              Close
            </button>
            <p className="member-label">{experience.monthLabel}</p>
            <h2>{experience.title}</h2>
            <p>{experience.description}</p>
            {experience.details?.length ? (
              <ul>
                {experience.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            ) : null}
            <p className="member-sample-note">
              Bookings will open when membership launches.
            </p>
            <Image
              src={experience.image}
              alt=""
              width={960}
              height={540}
              className="member-dialog-image"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function MembersPending({ session }: { session: MemberSession }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="member-pending">
      <p className="member-label">Five Tables</p>
      <h1>Your application is under review.</h1>
      <p>
        Thank you, {session.firstName}. Your account has been created and will be
        reviewed personally. You will gain access to the members’ area once you
        have been approved.
      </p>
      <div className="member-pending-actions">
        <Link href="/" className="member-chip">
          Back to website
        </Link>
        <button
          type="button"
          className="member-back"
          onClick={signOut}
          disabled={signingOut}
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  );
}
