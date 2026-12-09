"use client";

import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import type { PastSeating } from "@/lib/past-seatings";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.2" />
      <path d="M10 8.5v7l6-3.5-6-3.5Z" fill="currentColor" />
    </svg>
  );
}

const PAGE_SIZE = 6;
const fieldClass =
  "w-full border border-white/15 bg-transparent px-3 py-2 text-[0.85rem] font-light text-[#F5F0E8] outline-none placeholder:text-[#6A645A] focus:border-primary";

export function PastSeatingsPanel({
  initialEvents,
  isAdmin = false,
}: {
  initialEvents: PastSeating[];
  isAdmin?: boolean;
}) {
  const [events, setEvents] = useState(initialEvents);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(initialEvents[0]?.id ?? "");
  const [filter, setFilter] = useState<"all" | "photo" | "video">("all");
  const [page, setPage] = useState(1);
  const [viewerId, setViewerId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [newEvent, setNewEvent] = useState({
    title: "",
    dateLabel: "",
    dateIso: "",
    tablesLabel: "The Exchange",
    venue: "London",
  });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return events.filter((event) =>
      `${event.title} ${event.venue} ${event.tablesLabel}`
        .toLowerCase()
        .includes(q),
    );
  }, [events, search]);

  const selected =
    filtered.find((event) => event.id === selectedId) ?? filtered[0] ?? null;

  const media = useMemo(() => {
    if (!selected) return [];
    return selected.media.filter(
      (item) => filter === "all" || item.type === filter,
    );
  }, [selected, filter]);

  const pageCount = Math.max(1, Math.ceil(media.length / PAGE_SIZE));
  const pageMedia = media.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const viewer = media.find((item) => item.id === viewerId) ?? null;

  async function createEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isAdmin || busy) return;
    setBusy(true);
    setUploadMessage(null);
    try {
      const response = await fetch("/api/members/past-seatings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEvent),
      });
      const data = (await response.json()) as {
        events?: PastSeating[];
        error?: string;
      };
      if (!response.ok || !data.events) {
        setUploadMessage(data.error || "Unable to create seating.");
        return;
      }
      setEvents(data.events);
      if (data.events[0]) setSelectedId(data.events[0].id);
      setNewEvent({
        title: "",
        dateLabel: "",
        dateIso: "",
        tablesLabel: "The Exchange",
        venue: "London",
      });
      setUploadMessage("Seating created. Upload photos or video below.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadMedia(file: File | null) {
    if (!file || !selected || !isAdmin || busy) return;
    setBusy(true);
    setUploadMessage(null);
    try {
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload",
        clientPayload: JSON.stringify({ purpose: "past-seating" }),
      });

      const type = file.type.startsWith("video/") ? "video" : "photo";
      const response = await fetch("/api/members/past-seatings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seatingId: selected.id,
          url: blob.url,
          caption: file.name.replace(/\.[^.]+$/, ""),
          type,
        }),
      });
      const data = (await response.json()) as {
        events?: PastSeating[];
        error?: string;
      };
      if (!response.ok || !data.events) {
        setUploadMessage(data.error || "Unable to save media.");
        return;
      }
      setEvents(data.events);
      setUploadMessage("Media uploaded.");
    } catch {
      setUploadMessage("Upload failed. Check BLOB_READ_WRITE_TOKEN on Vercel.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="seating-panel">
      <div className="seating-welcome member-welcome">
        <div>
          <h1>Past Seatings</h1>
          <p>A record of gatherings across the five Tables.</p>
        </div>
      </div>

      {isAdmin ? (
        <form className="member-section member-compose space-y-3" onSubmit={createEvent}>
          <p className="member-label">Admin · New past seating</p>
          <input
            className={fieldClass}
            placeholder="Title"
            value={newEvent.title}
            onChange={(e) =>
              setNewEvent((c) => ({ ...c, title: e.target.value }))
            }
            required
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className={fieldClass}
              placeholder="Date label (e.g. 18 July 2026)"
              value={newEvent.dateLabel}
              onChange={(e) =>
                setNewEvent((c) => ({ ...c, dateLabel: e.target.value }))
              }
              required
            />
            <input
              className={fieldClass}
              type="date"
              value={newEvent.dateIso}
              onChange={(e) =>
                setNewEvent((c) => ({ ...c, dateIso: e.target.value }))
              }
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className={fieldClass}
              placeholder="Tables label"
              value={newEvent.tablesLabel}
              onChange={(e) =>
                setNewEvent((c) => ({ ...c, tablesLabel: e.target.value }))
              }
            />
            <input
              className={fieldClass}
              placeholder="Venue"
              value={newEvent.venue}
              onChange={(e) =>
                setNewEvent((c) => ({ ...c, venue: e.target.value }))
              }
            />
          </div>
          <button type="submit" className="member-chip" disabled={busy}>
            {busy ? "Saving…" : "Create seating"}
          </button>
        </form>
      ) : null}

      <div className="seating-toolbar">
        <div className="member-search">
          <SearchIcon />
          <input
            aria-label="Search past seatings"
            placeholder="Search gatherings"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <nav className="seating-event-nav" aria-label="Past events">
          {filtered.map((event) => (
            <button
              key={event.id}
              type="button"
              className="seating-event-link"
              aria-current={selected?.id === event.id ? "page" : undefined}
              onClick={() => {
                setSelectedId(event.id);
                setPage(1);
                setFilter("all");
              }}
            >
              <strong>{event.title}</strong>
              <span>{event.dateLabel}</span>
            </button>
          ))}
        </nav>
      ) : (
        <p className="member-empty">
          {events.length === 0
            ? "No past seatings yet."
            : "No past seatings match your search."}
        </p>
      )}

      {selected ? (
        <div className="seating-album">
          <div className="seating-album-heading">
            <div>
              <p className="member-label">
                {selected.tablesLabel} · {selected.dateLabel}
              </p>
              <h2>{selected.title}</h2>
              <p className="seating-location">{selected.venue}</p>
            </div>
          </div>

          {isAdmin ? (
            <div className="member-section member-compose" style={{ marginBottom: 20 }}>
              <p className="member-label">Upload photo or video</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                className={fieldClass}
                disabled={busy}
                onChange={(e) => uploadMedia(e.target.files?.[0] ?? null)}
              />
              {uploadMessage ? (
                <p className="member-sample-note">{uploadMessage}</p>
              ) : null}
            </div>
          ) : null}

          <div className="seating-album-controls">
            <div className="seating-filters">
              {(
                [
                  ["all", "All media"],
                  ["photo", "Photography"],
                  ["video", "Video reels"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={
                    filter === value ? "member-chip is-active" : "member-chip"
                  }
                  aria-pressed={filter === value}
                  onClick={() => {
                    setFilter(value);
                    setPage(1);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="seating-pagination">
              <button
                type="button"
                className="member-back"
                aria-label="Previous album page"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Prev
              </button>
              <span>
                {page} / {pageCount}
              </span>
              <button
                type="button"
                className="member-back"
                aria-label="Next album page"
                disabled={page >= pageCount}
                onClick={() =>
                  setPage((current) => Math.min(pageCount, current + 1))
                }
              >
                Next
              </button>
            </div>
          </div>

          {pageMedia.length === 0 ? (
            <p className="member-empty">No media for this seating yet.</p>
          ) : (
            <div className="seating-page-grid">
              {pageMedia.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={
                    item.type === "video"
                      ? "seating-media seating-media-video"
                      : "seating-media"
                  }
                  aria-label={`Open ${item.caption}`}
                  onClick={() => setViewerId(item.id)}
                >
                  {item.type === "video" ? (
                    <video src={item.src} muted playsInline preload="metadata" />
                  ) : (
                    <Image
                      src={item.src}
                      alt=""
                      width={640}
                      height={800}
                      sizes="(max-width:900px) 50vw, 220px"
                      unoptimized={item.src.includes("blob.vercel-storage.com")}
                    />
                  )}
                  {item.type === "video" ? (
                    <span className="seating-play">
                      <PlayIcon />
                    </span>
                  ) : null}
                  <span className="seating-caption">{item.caption}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {viewer ? (
        <div
          className="member-dialog-backdrop"
          role="presentation"
          onClick={() => setViewerId(null)}
        >
          <div
            className="member-dialog seating-viewer"
            role="dialog"
            aria-modal="true"
            aria-label={viewer.caption}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="member-back"
              onClick={() => setViewerId(null)}
            >
              Close
            </button>
            <div className="seating-viewer-media">
              {viewer.type === "video" ? (
                <video src={viewer.src} controls autoPlay playsInline />
              ) : (
                <Image
                  src={viewer.src}
                  alt={viewer.caption}
                  fill
                  sizes="90vw"
                  unoptimized={viewer.src.includes("blob.vercel-storage.com")}
                />
              )}
            </div>
            <p className="seating-viewer-controls">{viewer.caption}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
