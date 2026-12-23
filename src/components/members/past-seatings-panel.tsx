"use client";

import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { PastSeating, PastSeatingStatus } from "@/lib/past-seatings";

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

const emptyForm = {
  title: "",
  dateLabel: "",
  dateIso: "",
  tablesLabel: "The Exchange",
  venue: "London",
};

type EventForm = typeof emptyForm;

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
  const [message, setMessage] = useState<string | null>(null);
  const [newEvent, setNewEvent] = useState<EventForm>(emptyForm);
  const [editForm, setEditForm] = useState<EventForm>(emptyForm);
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [editingCaptionId, setEditingCaptionId] = useState<string | null>(null);
  const [captionDraft, setCaptionDraft] = useState("");
  const [editingTagsId, setEditingTagsId] = useState<string | null>(null);
  const [tagsDraft, setTagsDraft] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return events.filter((event) =>
      `${event.title} ${event.venue} ${event.tablesLabel} ${event.status}`
        .toLowerCase()
        .includes(q),
    );
  }, [events, search]);

  const selected =
    filtered.find((event) => event.id === selectedId) ?? filtered[0] ?? null;

  useEffect(() => {
    if (!selected) return;
    setEditForm({
      title: selected.title,
      dateLabel: selected.dateLabel,
      dateIso: selected.dateIso,
      tablesLabel: selected.tablesLabel,
      venue: selected.venue,
    });
    setTagFilter("all");
    setEditingCaptionId(null);
    setEditingTagsId(null);
  }, [selected?.id]);

  const availableTags = useMemo(() => {
    if (!selected) return [];
    const set = new Set<string>();
    for (const item of selected.media) {
      for (const tag of item.tags ?? []) set.add(tag);
    }
    return [...set].sort();
  }, [selected]);

  const media = useMemo(() => {
    if (!selected) return [];
    return selected.media.filter((item) => {
      if (filter !== "all" && item.type !== filter) return false;
      if (tagFilter !== "all" && !(item.tags ?? []).includes(tagFilter)) {
        return false;
      }
      return true;
    });
  }, [selected, filter, tagFilter]);

  const pageCount = Math.max(1, Math.ceil(media.length / PAGE_SIZE));
  const pageMedia = media.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const viewer = media.find((item) => item.id === viewerId) ?? null;

  function applyEvents(next: PastSeating[], preferId?: string) {
    setEvents(next);
    const keep =
      preferId ||
      (selectedId && next.some((e) => e.id === selectedId) ? selectedId : next[0]?.id);
    setSelectedId(keep || "");
  }

  async function createEvent(status: PastSeatingStatus) {
    if (!isAdmin || busy) return;
    if (!newEvent.title.trim() || !newEvent.dateLabel.trim() || !newEvent.dateIso) {
      setMessage("Title and date are required.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/members/past-seatings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newEvent, status }),
      });
      const data = (await response.json()) as {
        events?: PastSeating[];
        id?: string;
        error?: string;
      };
      if (!response.ok || !data.events) {
        setMessage(data.error || "Unable to create seating.");
        return;
      }
      applyEvents(data.events, data.id);
      setNewEvent(emptyForm);
      setMessage(
        status === "draft"
          ? "Draft saved. Upload media, then publish when ready."
          : "Seating published.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveSelected(status: PastSeatingStatus) {
    if (!isAdmin || !selected || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/members/past-seatings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          ...editForm,
          status,
        }),
      });
      const data = (await response.json()) as {
        events?: PastSeating[];
        error?: string;
      };
      if (!response.ok || !data.events) {
        setMessage(data.error || "Unable to save.");
        return;
      }
      applyEvents(data.events, selected.id);
      setMessage(status === "draft" ? "Draft saved." : "Published.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteSeating() {
    if (!isAdmin || !selected || busy) return;
    if (
      !window.confirm(
        `Delete “${selected.title}” and all its media? This cannot be undone.`,
      )
    ) {
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/members/past-seatings", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seatingId: selected.id }),
      });
      const data = (await response.json()) as {
        events?: PastSeating[];
        error?: string;
      };
      if (!response.ok || !data.events) {
        setMessage(data.error || "Unable to delete seating.");
        return;
      }
      applyEvents(data.events);
      setMessage("Seating deleted.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteMedia(mediaId: string) {
    if (!isAdmin || busy) return;
    if (!window.confirm("Delete this media item?")) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/members/past-seatings", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaId }),
      });
      const data = (await response.json()) as {
        events?: PastSeating[];
        error?: string;
      };
      if (!response.ok || !data.events) {
        setMessage(data.error || "Unable to delete media.");
        return;
      }
      applyEvents(data.events, selected?.id);
      if (viewerId === mediaId) setViewerId(null);
      setMessage("Media deleted.");
    } finally {
      setBusy(false);
    }
  }

  async function mediaAction(
    mediaId: string,
    action: "pin" | "unpin" | "up" | "down" | "caption" | "tags",
    extra?: { caption?: string; tags?: string },
  ) {
    if (!isAdmin || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/members/past-seatings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaId,
          mediaAction: action,
          ...extra,
        }),
      });
      const data = (await response.json()) as {
        events?: PastSeating[];
        error?: string;
      };
      if (!response.ok || !data.events) {
        setMessage(data.error || "Unable to update gallery.");
        return;
      }
      applyEvents(data.events, selected?.id);
      if (action === "pin") {
        setPage(1);
        setMessage("Pinned. Pinned items stay at the front of the gallery.");
      } else if (action === "unpin") {
        setMessage("Unpinned.");
      } else if (action === "up" || action === "down") {
        setMessage("Gallery order updated.");
      } else if (action === "caption") {
        setEditingCaptionId(null);
        setMessage("Caption saved.");
      } else if (action === "tags") {
        setEditingTagsId(null);
        setMessage("Tags saved.");
      }
    } finally {
      setBusy(false);
    }
  }

  function mediaOrderIndex(mediaId: string) {
    if (!selected) return -1;
    return selected.media.findIndex((item) => item.id === mediaId);
  }

  async function uploadMedia(file: File | null) {
    if (!file || !selected || !isAdmin || busy) return;
    setBusy(true);
    setMessage(null);

    const isVideo =
      file.type.startsWith("video/") ||
      /\.(mp4|mov|webm|m4v|avi|mpeg|mpg)$/i.test(file.name);
    const useServerUpload = file.size <= 4 * 1024 * 1024;

    try {
      // Small photos/clips: reliable server upload with BLOB_READ_WRITE_TOKEN
      if (useServerUpload) {
        const form = new FormData();
        form.set("seatingId", selected.id);
        form.set("file", file);
        const response = await fetch("/api/members/past-seatings/media", {
          method: "POST",
          body: form,
        });
        const data = (await response.json()) as {
          events?: PastSeating[];
          error?: string;
          useClientUpload?: boolean;
        };
        if (response.ok && data.events) {
          applyEvents(data.events, selected.id);
          setMessage(isVideo ? "Video uploaded." : "Photo uploaded.");
          return;
        }
        if (!data.useClientUpload) {
          setMessage(data.error || "Unable to upload media.");
          return;
        }
        // Fall through to client upload if server rejected for size.
      }

      // Larger files / videos: direct-to-Blob client upload (multipart)
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "upload.bin";
      const pathname = `past-seatings/${selected.id}/${Date.now()}-${safeName}`;
      const blob = await upload(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload",
        clientPayload: JSON.stringify({ purpose: "past-seating" }),
        contentType: file.type || undefined,
        multipart: isVideo || file.size > 4 * 1024 * 1024,
      });

      const type = isVideo ? "video" : "photo";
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
        setMessage(data.error || "Uploaded to Blob, but failed to save in gallery.");
        return;
      }
      applyEvents(data.events, selected.id);
      setMessage(isVideo ? "Video uploaded." : "Photo uploaded.");
    } catch (error) {
      const detail =
        error instanceof Error && error.message
          ? error.message
          : "Upload failed.";
      setMessage(detail);
    } finally {
      setBusy(false);
    }
  }

  function onCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void createEvent("draft");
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
        <form
          className="member-section member-compose space-y-3"
          onSubmit={onCreateSubmit}
        >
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
          <div className="seating-admin-actions">
            <button type="submit" className="member-chip" disabled={busy}>
              {busy ? "Saving…" : "Save draft"}
            </button>
            <button
              type="button"
              className="member-chip"
              disabled={busy}
              onClick={() => createEvent("published")}
            >
              Publish
            </button>
          </div>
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
                setMessage(null);
              }}
            >
              <strong>
                {event.title}
                {isAdmin && event.status === "draft" ? " · Draft" : ""}
              </strong>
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
                {isAdmin ? ` · ${selected.status}` : ""}
              </p>
              <h2>{selected.title}</h2>
              <p className="seating-location">{selected.venue}</p>
            </div>
          </div>

          {isAdmin ? (
            <div className="member-section member-compose space-y-3" style={{ marginBottom: 20 }}>
              <p className="member-label">Edit seating</p>
              <input
                className={fieldClass}
                placeholder="Title"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((c) => ({ ...c, title: e.target.value }))
                }
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className={fieldClass}
                  placeholder="Date label"
                  value={editForm.dateLabel}
                  onChange={(e) =>
                    setEditForm((c) => ({ ...c, dateLabel: e.target.value }))
                  }
                />
                <input
                  className={fieldClass}
                  type="date"
                  value={editForm.dateIso}
                  onChange={(e) =>
                    setEditForm((c) => ({ ...c, dateIso: e.target.value }))
                  }
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className={fieldClass}
                  placeholder="Tables label"
                  value={editForm.tablesLabel}
                  onChange={(e) =>
                    setEditForm((c) => ({ ...c, tablesLabel: e.target.value }))
                  }
                />
                <input
                  className={fieldClass}
                  placeholder="Venue"
                  value={editForm.venue}
                  onChange={(e) =>
                    setEditForm((c) => ({ ...c, venue: e.target.value }))
                  }
                />
              </div>
              <div className="seating-admin-actions">
                <button
                  type="button"
                  className="member-chip"
                  disabled={busy}
                  onClick={() => saveSelected("draft")}
                >
                  Save draft
                </button>
                <button
                  type="button"
                  className="member-chip"
                  disabled={busy}
                  onClick={() => saveSelected("published")}
                >
                  Publish
                </button>
                <button
                  type="button"
                  className="member-back"
                  disabled={busy}
                  onClick={() => deleteSeating()}
                >
                  Delete seating
                </button>
              </div>

              <p className="member-label" style={{ marginTop: 12 }}>
                Upload photo or video
              </p>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,image/heic,video/mp4,video/webm,video/quicktime,video/x-m4v,.mp4,.mov,.webm,.m4v,.jpg,.jpeg,.png,.webp,.gif"
                className={fieldClass}
                disabled={busy}
                onChange={(e) => {
                  void uploadMedia(e.target.files?.[0] ?? null);
                  e.currentTarget.value = "";
                }}
              />
              <p className="member-sample-note">
                Photos and videos upload to Vercel Blob. Pin as many items as
                you like — they stay at the front. Use Up / Down to order within
                pinned or unpinned items; tag for filters.
              </p>
              {message ? <p className="member-sample-note">{message}</p> : null}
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
              {availableTags.length > 0 ? (
                <>
                  <button
                    type="button"
                    className={
                      tagFilter === "all"
                        ? "member-chip is-active"
                        : "member-chip"
                    }
                    aria-pressed={tagFilter === "all"}
                    onClick={() => {
                      setTagFilter("all");
                      setPage(1);
                    }}
                  >
                    All tags
                  </button>
                  {availableTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={
                        tagFilter === tag
                          ? "member-chip is-active"
                          : "member-chip"
                      }
                      aria-pressed={tagFilter === tag}
                      onClick={() => {
                        setTagFilter(tag);
                        setPage(1);
                      }}
                    >
                      #{tag}
                    </button>
                  ))}
                </>
              ) : null}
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
              {pageMedia.map((item) => {
                const orderIndex = mediaOrderIndex(item.id);
                const previous = selected?.media[orderIndex - 1];
                const following = selected?.media[orderIndex + 1];
                const canMoveUp =
                  orderIndex > 0 &&
                  Boolean(previous?.pinned) === Boolean(item.pinned);
                const canMoveDown =
                  selected !== null &&
                  orderIndex < selected.media.length - 1 &&
                  Boolean(following?.pinned) === Boolean(item.pinned);
                return (
                  <div
                    key={item.id}
                    className={
                      item.type === "video"
                        ? "seating-media seating-media-video"
                        : "seating-media"
                    }
                  >
                    {item.pinned ? (
                      <span className="seating-media-pin-badge">Pinned</span>
                    ) : null}
                    <button
                      type="button"
                      className="seating-media-open"
                      aria-label={`Open ${item.caption}`}
                      onClick={() => setViewerId(item.id)}
                    >
                      {item.type === "video" ? (
                        <video
                          src={item.src}
                          muted
                          playsInline
                          preload="metadata"
                        />
                      ) : (
                        <Image
                          src={item.src}
                          alt=""
                          width={640}
                          height={800}
                          sizes="(max-width:900px) 50vw, 220px"
                          unoptimized={item.src.includes(
                            "blob.vercel-storage.com",
                          )}
                        />
                      )}
                      {item.type === "video" ? (
                        <span className="seating-play">
                          <PlayIcon />
                        </span>
                      ) : null}
                      <span className="seating-caption">
                        <span>{item.caption}</span>
                        {(item.tags ?? []).length > 0 ? (
                          <span className="seating-caption-tags">
                            {(item.tags ?? []).map((tag) => `#${tag}`).join(" ")}
                          </span>
                        ) : null}
                      </span>
                    </button>
                    {isAdmin ? (
                      <div className="seating-media-actions">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            mediaAction(item.id, item.pinned ? "unpin" : "pin")
                          }
                        >
                          {item.pinned ? "Unpin" : "Pin"}
                        </button>
                        <button
                          type="button"
                          disabled={busy || !canMoveUp}
                          onClick={() => mediaAction(item.id, "up")}
                        >
                          Up
                        </button>
                        <button
                          type="button"
                          disabled={busy || !canMoveDown}
                          onClick={() => mediaAction(item.id, "down")}
                        >
                          Down
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEditingCaptionId(item.id);
                            setCaptionDraft(item.caption);
                            setEditingTagsId(null);
                          }}
                        >
                          Caption
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEditingTagsId(item.id);
                            setTagsDraft((item.tags ?? []).join(", "));
                            setEditingCaptionId(null);
                          }}
                        >
                          Tags
                        </button>
                        <button
                          type="button"
                          className="is-danger"
                          disabled={busy}
                          onClick={() => deleteMedia(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    ) : null}
                    {isAdmin && editingCaptionId === item.id ? (
                      <div className="seating-media-edit">
                        <input
                          className={fieldClass}
                          value={captionDraft}
                          onChange={(e) => setCaptionDraft(e.target.value)}
                          placeholder="Caption"
                        />
                        <div className="seating-admin-actions">
                          <button
                            type="button"
                            className="member-chip"
                            disabled={busy}
                            onClick={() =>
                              mediaAction(item.id, "caption", {
                                caption: captionDraft,
                              })
                            }
                          >
                            Save caption
                          </button>
                          <button
                            type="button"
                            className="member-back"
                            onClick={() => setEditingCaptionId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : null}
                    {isAdmin && editingTagsId === item.id ? (
                      <div className="seating-media-edit">
                        <input
                          className={fieldClass}
                          value={tagsDraft}
                          onChange={(e) => setTagsDraft(e.target.value)}
                          placeholder="Tags (comma-separated, e.g. dinner, lounge)"
                        />
                        <div className="seating-admin-actions">
                          <button
                            type="button"
                            className="member-chip"
                            disabled={busy}
                            onClick={() =>
                              mediaAction(item.id, "tags", {
                                tags: tagsDraft,
                              })
                            }
                          >
                            Save tags
                          </button>
                          <button
                            type="button"
                            className="member-back"
                            onClick={() => setEditingTagsId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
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
            <div className="seating-viewer-toolbar">
              <button
                type="button"
                className="member-back"
                onClick={() => setViewerId(null)}
              >
                Close
              </button>
              {isAdmin ? (
                <button
                  type="button"
                  className="member-back"
                  disabled={busy}
                  onClick={() => deleteMedia(viewer.id)}
                >
                  Delete media
                </button>
              ) : null}
            </div>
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
