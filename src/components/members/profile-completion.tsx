"use client";

import { upload } from "@vercel/blob/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { MemberSession } from "@/lib/auth";
import { SECTORS } from "@/lib/sectors";

const fieldClass =
  "w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors placeholder:text-[#6A645A] focus:border-primary";
const labelClass =
  "mb-2 block text-[0.62rem] tracking-[0.22em] text-primary uppercase";

export function ProfileCompletion({ session }: { session: MemberSession }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(session.avatarUrl || "");
  const [uploading, setUploading] = useState(false);

  async function onUploadAvatar(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "avatar.jpg";
      const blob = await upload(`profiles/${safeName}`, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload",
        clientPayload: JSON.stringify({ purpose: "profile" }),
        contentType: file.type || "image/jpeg",
        multipart: file.size > 4 * 1024 * 1024,
      });
      setAvatarUrl(blob.url);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to upload photo. You can continue without one.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? "").trim(),
      profession: String(form.get("profession") ?? "").trim(),
      city: String(form.get("city") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      bio: String(form.get("bio") ?? "").trim(),
      sector: String(form.get("sector") ?? "").trim(),
      avatarUrl,
    };

    try {
      const response = await fetch("/api/members/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Unable to save profile.");
        return;
      }
      router.refresh();
    } catch {
      setError("Unable to save profile. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="member-pending" style={{ maxWidth: 560, textAlign: "left" }}>
      <p className="member-label">Welcome to Five Tables</p>
      <h1 style={{ textAlign: "left" }}>Complete your profile</h1>
      <p style={{ textAlign: "left" }}>
        Before you enter the Members’ Area, tell us a little about yourself so
        the members club can recognise you.
      </p>

      <form className="space-y-5" onSubmit={onSubmit} style={{ marginTop: 28 }}>
        <div>
          <label htmlFor="name" className={labelClass}>
            Full name
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={session.name}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="profession" className={labelClass}>
            Profession / title
          </label>
          <input
            id="profession"
            name="profession"
            required
            defaultValue={session.profession || ""}
            className={fieldClass}
            placeholder="e.g. Managing Director"
          />
        </div>
        <div>
          <label htmlFor="sector" className={labelClass}>
            Your Table
          </label>
          <select
            id="sector"
            name="sector"
            required
            defaultValue={session.sector || ""}
            className={fieldClass}
          >
            <option value="" disabled>
              Select your sector
            </option>
            {SECTORS.map((sector) => (
              <option key={sector.value} value={sector.value}>
                {sector.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="city" className={labelClass}>
            City
          </label>
          <input
            id="city"
            name="city"
            required
            defaultValue={session.city || "London"}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            required
            defaultValue={session.phone || ""}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="bio" className={labelClass}>
            Short bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            defaultValue={session.bio || ""}
            className={fieldClass}
            placeholder="What should fellow members know about you?"
          />
        </div>
        <div>
          <label htmlFor="avatar" className={labelClass}>
            Profile photo
          </label>
          <input
            id="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={fieldClass}
            onChange={(event) =>
              onUploadAvatar(event.target.files?.[0] ?? null)
            }
          />
          {uploading ? (
            <p className="member-sample-note">Uploading…</p>
          ) : avatarUrl ? (
            <p className="member-sample-note">Photo ready.</p>
          ) : null}
        </div>
        {error ? (
          <p className="text-[0.8rem] font-light text-red-300" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn-gold w-full" disabled={pending}>
          {pending ? "Saving…" : "Enter Members’ Area"}
        </button>
        <div className="member-pending-actions" style={{ marginTop: 8 }}>
          <Link href="/" className="member-chip">
            Back to website
          </Link>
          <button
            type="button"
            className="member-back"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              router.replace("/login");
              router.refresh();
            }}
          >
            Sign out
          </button>
        </div>
      </form>
    </div>
  );
}
