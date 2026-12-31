"use client";

import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { MemberSession } from "@/lib/auth";
import { SECTORS } from "@/lib/sectors";

const fieldClass =
  "w-full border border-white/15 bg-transparent px-4 py-3 text-[0.9rem] font-light text-[#F5F0E8] outline-none transition-colors placeholder:text-[#6A645A] focus:border-primary";
const labelClass =
  "mb-2 block text-[0.62rem] tracking-[0.22em] text-primary uppercase";

export function ProfilePanel({
  session,
  onSessionUpdate,
}: {
  session: MemberSession;
  onSessionUpdate?: (next: MemberSession) => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(session.avatarUrl || "");
  const [uploading, setUploading] = useState(false);

  async function onUploadAvatar(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "avatar.jpg";
      const blob = await upload(`profiles/${session.id}/${safeName}`, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload",
        clientPayload: JSON.stringify({ purpose: "profile" }),
        contentType: file.type || "image/jpeg",
        multipart: file.size > 4 * 1024 * 1024,
      });
      setAvatarUrl(blob.url);
      setMessage("Photo uploaded — save profile to keep it.");
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to upload photo.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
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
      const data = (await response.json()) as {
        error?: string;
        session?: MemberSession;
      };
      if (!response.ok || !data.session) {
        setError(data.error || "Unable to save profile.");
        return;
      }
      onSessionUpdate?.(data.session);
      setMessage("Profile updated.");
      router.refresh();
    } catch {
      setError("Unable to save profile. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section>
      <div className="member-welcome">
        <div>
          <p className="member-label">Your details</p>
          <h1>Profile</h1>
          <p>Keep your members club profile accurate and up to date.</p>
        </div>
      </div>

      <form
        className="member-section member-compose space-y-5"
        onSubmit={onSubmit}
        style={{ maxWidth: 560 }}
      >
        <div>
          <label htmlFor="profile-name" className={labelClass}>
            Full name
          </label>
          <input
            id="profile-name"
            name="name"
            required
            defaultValue={session.name}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="profile-profession" className={labelClass}>
            Profession / title
          </label>
          <input
            id="profile-profession"
            name="profession"
            required
            defaultValue={session.profession || ""}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="profile-sector" className={labelClass}>
            Your Table
          </label>
          <select
            id="profile-sector"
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
          <label htmlFor="profile-city" className={labelClass}>
            City
          </label>
          <input
            id="profile-city"
            name="city"
            required
            defaultValue={session.city || "London"}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="profile-phone" className={labelClass}>
            Phone
          </label>
          <input
            id="profile-phone"
            name="phone"
            required
            defaultValue={session.phone || ""}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="profile-bio" className={labelClass}>
            Short bio
          </label>
          <textarea
            id="profile-bio"
            name="bio"
            rows={3}
            defaultValue={session.bio || ""}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="profile-avatar" className={labelClass}>
            Profile photo
          </label>
          <input
            id="profile-avatar"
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
        {message ? (
          <p className="member-sample-note" role="status">
            {message}
          </p>
        ) : null}
        <button type="submit" className="btn-gold" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </button>
      </form>
    </section>
  );
}
