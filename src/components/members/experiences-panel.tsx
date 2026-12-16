"use client";

import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import type { ManagedExperience } from "@/lib/experiences-queries";

const fieldClass =
  "w-full border border-white/15 bg-transparent px-3 py-2 text-[0.85rem] font-light text-[#F5F0E8] outline-none placeholder:text-[#6A645A] focus:border-primary";

const emptyForm = {
  title: "",
  monthLabel: "",
  summary: "",
  description: "",
  image: "/images/experiences/placeholder.jpg",
  details: "",
  ctaHref: "",
  ctaLabel: "",
  sortOrder: "0",
};

type FormState = typeof emptyForm;

export function ExperiencesPanel({
  initialExperiences,
  savedSlugs,
  isAdmin = false,
  onToggleSave,
  onExperiencesChange,
}: {
  initialExperiences: ManagedExperience[];
  savedSlugs: string[];
  isAdmin?: boolean;
  onToggleSave: (slug: string) => void;
  onExperiencesChange?: (items: ManagedExperience[]) => void;
}) {
  const [items, setItems] = useState(initialExperiences);

  function commit(next: ManagedExperience[]) {
    setItems(next);
    onExperiencesChange?.(next);
  }
  const [savedOnly, setSavedOnly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const visible = useMemo(() => {
    if (!savedOnly) return items;
    return items.filter((item) => savedSlugs.includes(item.slug));
  }, [items, savedOnly, savedSlugs]);

  function beginEdit(item: ManagedExperience) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      monthLabel: item.monthLabel,
      summary: item.summary,
      description: item.description,
      image: item.image,
      details: (item.details || []).join("\n"),
      ctaHref: item.ctaHref || "",
      ctaLabel: item.ctaLabel || "",
      sortOrder: String(item.sortOrder ?? 0),
    });
    setMessage(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function saveExperience(status: "draft" | "published") {
    if (!isAdmin || busy) return;
    if (!form.title.trim() || !form.monthLabel.trim() || !form.summary.trim()) {
      setMessage("Title, month and summary are required.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const payload = {
        id: editingId || undefined,
        title: form.title,
        monthLabel: form.monthLabel,
        summary: form.summary,
        description: form.description || form.summary,
        image: form.image,
        details: form.details,
        ctaHref: form.ctaHref,
        ctaLabel: form.ctaLabel,
        sortOrder: Number(form.sortOrder) || 0,
        status,
      };
      const response = await fetch("/api/members/experiences", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        experiences?: ManagedExperience[];
        error?: string;
      };
      if (!response.ok || !data.experiences) {
        setMessage(data.error || "Unable to save experience.");
        return;
      }
      commit(data.experiences);
      resetForm();
      setMessage(status === "draft" ? "Draft saved." : "Experience published.");
    } finally {
      setBusy(false);
    }
  }

  async function moveExperience(id: string, direction: "up" | "down") {
    if (!isAdmin || busy) return;
    const ordered = [...items].sort(
      (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
    );
    const index = ordered.findIndex((item) => item.id === id);
    if (index < 0) return;
    const swapWith = direction === "up" ? index - 1 : index + 1;
    if (swapWith < 0 || swapWith >= ordered.length) return;

    const next = [...ordered];
    [next[index], next[swapWith]] = [next[swapWith]!, next[index]!];
    setBusy(true);
    setMessage(null);
    try {
      // Persist both sides with distinct 0-based positions so ties still reorder.
      const first = await fetch("/api/members/experiences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: next[index]!.id, sortOrder: index }),
      });
      if (!first.ok) {
        setMessage("Unable to reorder.");
        return;
      }
      const second = await fetch("/api/members/experiences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: next[swapWith]!.id,
          sortOrder: swapWith,
        }),
      });
      const data = (await second.json()) as {
        experiences?: ManagedExperience[];
        error?: string;
      };
      if (!second.ok || !data.experiences) {
        setMessage(data.error || "Unable to reorder.");
        return;
      }
      commit(data.experiences);
      setMessage("Experience order updated.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteExperience(id: string, title: string) {
    if (!isAdmin || busy) return;
    if (!window.confirm(`Delete “${title}”?`)) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/members/experiences", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = (await response.json()) as {
        experiences?: ManagedExperience[];
        error?: string;
      };
      if (!response.ok || !data.experiences) {
        setMessage(data.error || "Unable to delete.");
        return;
      }
      commit(data.experiences);
      if (editingId === id) resetForm();
      setMessage("Experience deleted.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(file: File | null) {
    if (!file || !isAdmin || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "image.jpg";
      const blob = await upload(`experiences/${Date.now()}-${safeName}`, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload",
        clientPayload: JSON.stringify({ purpose: "experience" }),
        contentType: file.type || "image/jpeg",
        multipart: file.size > 4 * 1024 * 1024,
      });
      setForm((current) => ({ ...current, image: blob.url }));
      setMessage("Image uploaded.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Image upload failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveExperience("draft");
  }

  return (
    <section>
      <div className="member-welcome">
        <div>
          <p className="member-label">The members’ calendar</p>
          <h1>Experiences</h1>
          <p>
            A considered calendar of conversation, culture and shared pursuits.
          </p>
        </div>
      </div>

      {isAdmin ? (
        <form
          className="member-section member-compose space-y-3"
          onSubmit={onSubmit}
        >
          <p className="member-label">
            Admin · {editingId ? "Edit experience" : "New experience"}
          </p>
          <input
            className={fieldClass}
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
            required
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className={fieldClass}
              placeholder="Month label (e.g. December 2026)"
              value={form.monthLabel}
              onChange={(e) =>
                setForm((c) => ({ ...c, monthLabel: e.target.value }))
              }
              required
            />
            <input
              className={fieldClass}
              placeholder="Sort order"
              value={form.sortOrder}
              onChange={(e) =>
                setForm((c) => ({ ...c, sortOrder: e.target.value }))
              }
            />
          </div>
          <textarea
            className={fieldClass}
            rows={2}
            placeholder="Short summary"
            value={form.summary}
            onChange={(e) =>
              setForm((c) => ({ ...c, summary: e.target.value }))
            }
            required
          />
          <textarea
            className={fieldClass}
            rows={3}
            placeholder="Full description"
            value={form.description}
            onChange={(e) =>
              setForm((c) => ({ ...c, description: e.target.value }))
            }
          />
          <textarea
            className={fieldClass}
            rows={3}
            placeholder="Details (one per line)"
            value={form.details}
            onChange={(e) =>
              setForm((c) => ({ ...c, details: e.target.value }))
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className={fieldClass}
              placeholder="CTA label"
              value={form.ctaLabel}
              onChange={(e) =>
                setForm((c) => ({ ...c, ctaLabel: e.target.value }))
              }
            />
            <input
              className={fieldClass}
              placeholder="CTA link"
              value={form.ctaHref}
              onChange={(e) =>
                setForm((c) => ({ ...c, ctaHref: e.target.value }))
              }
            />
          </div>
          <input
            className={fieldClass}
            placeholder="Image URL"
            value={form.image}
            onChange={(e) => setForm((c) => ({ ...c, image: e.target.value }))}
          />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className={fieldClass}
            disabled={busy}
            onChange={(e) => {
              void uploadImage(e.target.files?.[0] ?? null);
              e.currentTarget.value = "";
            }}
          />
          <div className="seating-admin-actions">
            <button type="submit" className="member-chip" disabled={busy}>
              {busy ? "Saving…" : "Save draft"}
            </button>
            <button
              type="button"
              className="member-chip"
              disabled={busy}
              onClick={() => saveExperience("published")}
            >
              Publish
            </button>
            {editingId ? (
              <button
                type="button"
                className="member-back"
                disabled={busy}
                onClick={resetForm}
              >
                Cancel edit
              </button>
            ) : null}
          </div>
          {message ? <p className="member-sample-note">{message}</p> : null}
        </form>
      ) : null}

      <div className="member-filter-row">
        <button
          type="button"
          className={!savedOnly ? "member-chip is-active" : "member-chip"}
          onClick={() => setSavedOnly(false)}
        >
          All experiences
        </button>
        <button
          type="button"
          className={savedOnly ? "member-chip is-active" : "member-chip"}
          onClick={() => setSavedOnly(true)}
        >
          Saved
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="member-empty">
          {savedOnly ? "No saved experiences yet." : "No experiences yet."}
        </p>
      ) : (
        <div className="member-experience-grid">
          {visible.map((item) => {
            const isSaved = savedSlugs.includes(item.slug);
            const orderIndex = items.findIndex((row) => row.id === item.id);
            return (
              <article key={item.id} className="member-experience-card">
                <div className="member-experience-media">
                  <Image
                    src={item.image}
                    alt=""
                    width={640}
                    height={420}
                    unoptimized={item.image.includes("blob.vercel-storage.com")}
                  />
                </div>
                <div className="member-experience-copy">
                  <p className="member-label">
                    {item.monthLabel}
                    {isAdmin && item.status === "draft" ? " · Draft" : ""}
                  </p>
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                  <div className="seating-admin-actions" style={{ marginTop: 12 }}>
                    <button
                      type="button"
                      className="member-chip"
                      onClick={() => onToggleSave(item.slug)}
                    >
                      {isSaved ? "Unsave" : "Save"}
                    </button>
                    {isAdmin ? (
                      <>
                        <button
                          type="button"
                          className="member-chip"
                          disabled={busy}
                          onClick={() => beginEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="member-chip"
                          disabled={busy || orderIndex <= 0}
                          onClick={() =>
                            void moveExperience(item.id, "up")
                          }
                        >
                          Move up
                        </button>
                        <button
                          type="button"
                          className="member-chip"
                          disabled={
                            busy ||
                            orderIndex < 0 ||
                            orderIndex >= items.length - 1
                          }
                          onClick={() =>
                            void moveExperience(item.id, "down")
                          }
                        >
                          Move down
                        </button>
                        <button
                          type="button"
                          className="member-back"
                          disabled={busy}
                          onClick={() => deleteExperience(item.id, item.title)}
                        >
                          Delete
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
