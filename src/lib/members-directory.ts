export type DirectoryMember = {
  name: string;
  initials: string;
  role: string;
  table: string;
  sector: string;
  city: string;
};

export const DIRECTORY_MEMBERS: DirectoryMember[] = [
  {
    name: "Amara Williams",
    initials: "AW",
    role: "Consultant Dermatologist",
    table: "I",
    sector: "Medicine & Dentistry",
    city: "London",
  },
  {
    name: "Daniel Okafor",
    initials: "DO",
    role: "Partner, Commercial Law",
    table: "II",
    sector: "Law & Legal Services",
    city: "London",
  },
  {
    name: "Naomi Mensah",
    initials: "NM",
    role: "Investment Director",
    table: "III",
    sector: "Banking, Finance & FinTech",
    city: "Manchester",
  },
  {
    name: "Tayo Bennett",
    initials: "TB",
    role: "Engineering Founder",
    table: "IV",
    sector: "Technology & Engineering",
    city: "London",
  },
  {
    name: "Simone Clarke",
    initials: "SC",
    role: "Managing Director",
    table: "V",
    sector: "Business & Leadership",
    city: "Birmingham",
  },
  {
    name: "Marcus Adeyemi",
    initials: "MA",
    role: "Strategy Consultant",
    table: "V",
    sector: "Business & Leadership",
    city: "London",
  },
];

export type DiscussionPost = {
  id: number;
  author: string;
  table: string;
  title: string;
  body: string;
  replies: number;
};

export const INITIAL_DISCUSSIONS: DiscussionPost[] = [
  {
    id: 1,
    author: "Simone Clarke",
    table: "V",
    title: "Leading through growth",
    body: "What has helped you keep culture intact while scaling a team?",
    replies: 4,
  },
  {
    id: 2,
    author: "Amara Williams",
    table: "I",
    title: "Welcome to the founding cohort",
    body: "Introduce yourself and share what you hope to find at Five Tables.",
    replies: 9,
  },
];

export const TABLE_FILTERS = [
  { value: "all", label: "All five tables" },
  { value: "I", label: "I — Medicine & Dentistry" },
  { value: "II", label: "II — Law & Legal Services" },
  { value: "III", label: "III — Banking, Finance & FinTech" },
  { value: "IV", label: "IV — Technology & Engineering" },
  { value: "V", label: "V — Business & Leadership" },
] as const;
