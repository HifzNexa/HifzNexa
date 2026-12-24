import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Read Quran Online | 114 Surahs, Arabic and Translation",
  description:
    "Read all 114 Surahs of the Holy Quran with Arabic Uthmani text, Urdu and English translations, ayah navigation and bookmarks.",
  alternates: { canonical: "/HifzNexa/quran/" },
  openGraph: {
    title: "Read Quran Online | HifzNexa",
    description: "Explore all 114 Surahs with Arabic text and translations.",
    url: "https://hifznexa.github.io/HifzNexa/quran/",
  },
};
export default function QuranLayout({ children }: { children: React.ReactNode }) {
  return children;
}
