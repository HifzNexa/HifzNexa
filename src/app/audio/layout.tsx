import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quran Audio Library | Qari Recitations",
  description:
    "Explore Quran recitations by Qaris and listen to available Surah audio in the HifzNexa Quran audio library.",
  alternates: { canonical: "/HifzNexa/audio/" },
  openGraph: {
    title: "Quran Audio Library | HifzNexa",
    description: "Listen to Quran recitations by Qaris and browse available Surahs.",
    url: "https://hifznexa.github.io/HifzNexa/audio/",
  },
};
export default function AudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
