export type PastSeatingMedia = {
  id: string;
  type: "photo" | "video";
  src: string;
  caption: string;
  tags: string[];
  sortOrder: number;
  pinned: boolean;
};

export type PastSeatingStatus = "draft" | "published";

export type PastSeating = {
  id: string;
  title: string;
  dateLabel: string;
  dateIso: string;
  tablesLabel: string;
  venue: string;
  status: PastSeatingStatus;
  media: PastSeatingMedia[];
};

function media(
  id: string,
  type: "photo" | "video",
  src: string,
  caption: string,
  sortOrder: number,
  tags: string[] = [],
): PastSeatingMedia {
  return {
    id,
    type,
    src,
    caption,
    tags,
    sortOrder,
    pinned: sortOrder === 0,
  };
}

export const PAST_SEATINGS: PastSeating[] = [
  {
    id: "poolhouse-social-2026",
    title: "The Poolhouse Social",
    dateLabel: "18 July 2026",
    dateIso: "2026-07-18",
    tablesLabel: "Table V & The Exchange",
    venue: "Poolhouse · London",
    status: "published",
    media: [
      media("ph-1", "photo", "/images/poolhouse.jpg", "The Poolhouse setting", 0, [
        "venue",
      ]),
      media(
        "ph-2",
        "video",
        "/images/poolhouse.jpg",
        "Poolhouse · Placeholder reel",
        1,
        ["reel"],
      ),
      media(
        "ph-3",
        "photo",
        "/images/experiences/whisky-tasting.jpg",
        "Drinks together · Placeholder",
        2,
        ["drinks"],
      ),
      media(
        "ph-4",
        "photo",
        "/images/experiences/padel.jpg",
        "The gathering · Placeholder",
        3,
        ["gathering"],
      ),
      media(
        "ph-5",
        "photo",
        "/images/experiences/polo.jpg",
        "The lounge · Placeholder",
        4,
        ["lounge"],
      ),
      media(
        "ph-6",
        "video",
        "/images/poolhouse.jpg",
        "Poolhouse · Second reel",
        5,
        ["reel"],
      ),
    ],
  },
  {
    id: "founding-table-dinner-2026",
    title: "The Founding Table Dinner",
    dateLabel: "14 September 2026",
    dateIso: "2026-09-14",
    tablesLabel: "All five Tables",
    venue: "Private dining · London",
    status: "published",
    media: [
      media(
        "fd-1",
        "photo",
        "/images/hero-dining.jpg",
        "Founding dinner · Placeholder",
        0,
        ["dinner"],
      ),
      media(
        "fd-2",
        "photo",
        "/images/experiences/outdoor-golf.jpg",
        "Company at the table",
        1,
        ["table"],
      ),
      media(
        "fd-3",
        "photo",
        "/images/experiences/indoor-golf-clays.jpg",
        "Evening atmosphere",
        2,
        ["atmosphere"],
      ),
      media(
        "fd-4",
        "video",
        "/images/hero-dining.jpg",
        "Dinner reel · Placeholder",
        3,
        ["reel"],
      ),
    ],
  },
];

export function parseMediaTags(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean)
    .filter((tag, index, all) => all.indexOf(tag) === index);
}

export function serializeMediaTags(tags: string[]): string {
  return parseMediaTags(tags.join(",")).join(", ");
}
