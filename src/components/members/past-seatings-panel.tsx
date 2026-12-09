"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { PAST_SEATINGS } from "@/lib/past-seatings";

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

export function PastSeatingsPanel() {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(PAST_SEATINGS[0]!.id);
  const [filter, setFilter] = useState<"all" | "photo" | "video">("all");
  const [page, setPage] = useState(1);
  const [viewerId, setViewerId] = useState<string | null>(null);

  const events = useMemo(() => {
    const q = search.toLowerCase();
    return PAST_SEATINGS.filter((event) =>
      `${event.title} ${event.venue} ${event.tablesLabel}`
        .toLowerCase()
        .includes(q),
    );
  }, [search]);

  const selected =
    events.find((event) => event.id === selectedId) ?? events[0] ?? null;

  const media = useMemo(() => {
    if (!selected) return [];
    return selected.media.filter(
      (item) => filter === "all" || item.type === filter,
    );
  }, [selected, filter]);

  const pageCount = Math.max(1, Math.ceil(media.length / PAGE_SIZE));
  const pageMedia = media.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const viewer = media.find((item) => item.id === viewerId) ?? null;

  return (
    <section className="seating-panel">
      <div className="seating-welcome member-welcome">
        <div>
          <h1>Past Seatings</h1>
          <p>A record of gatherings across the five Tables.</p>
        </div>
      </div>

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

      <nav className="seating-event-nav" aria-label="Past events">
        {events.map((event) => (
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
      <p className="member-sample-note">
        Two mock past events · Placeholder media, dates and venues.
      </p>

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
                <Image
                  src={item.src}
                  alt=""
                  width={640}
                  height={800}
                  sizes="(max-width:900px) 50vw, 220px"
                />
                {item.type === "video" ? (
                  <span className="seating-play">
                    <PlayIcon />
                  </span>
                ) : null}
                <span className="seating-caption">{item.caption}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="member-empty">No past seatings match your search.</p>
      )}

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
              <Image src={viewer.src} alt={viewer.caption} fill sizes="90vw" />
            </div>
            <p className="seating-viewer-controls">{viewer.caption}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
