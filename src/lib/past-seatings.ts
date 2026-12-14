export type PastSeatingMedia = {
  id: string;
  type: "photo" | "video";
  src: string;
  caption: string;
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
      {
        id: "ph-1",
        type: "photo",
        src: "/images/poolhouse.jpg",
        caption: "The Poolhouse setting",
      },
      {
        id: "ph-2",
        type: "video",
        src: "/images/poolhouse.jpg",
        caption: "Poolhouse · Placeholder reel",
      },
      {
        id: "ph-3",
        type: "photo",
        src: "/images/experiences/whisky-tasting.jpg",
        caption: "Drinks together · Placeholder",
      },
      {
        id: "ph-4",
        type: "photo",
        src: "/images/experiences/padel.jpg",
        caption: "The gathering · Placeholder",
      },
      {
        id: "ph-5",
        type: "photo",
        src: "/images/experiences/polo.jpg",
        caption: "The lounge · Placeholder",
      },
      {
        id: "ph-6",
        type: "video",
        src: "/images/poolhouse.jpg",
        caption: "Poolhouse · Second reel",
      },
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
      {
        id: "fd-1",
        type: "photo",
        src: "/images/hero-dining.jpg",
        caption: "Founding dinner · Placeholder",
      },
      {
        id: "fd-2",
        type: "photo",
        src: "/images/experiences/outdoor-golf.jpg",
        caption: "Company at the table",
      },
      {
        id: "fd-3",
        type: "photo",
        src: "/images/experiences/indoor-golf-clays.jpg",
        caption: "Evening atmosphere",
      },
      {
        id: "fd-4",
        type: "video",
        src: "/images/hero-dining.jpg",
        caption: "Dinner reel · Placeholder",
      },
    ],
  },
];
