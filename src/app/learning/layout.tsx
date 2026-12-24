import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quran Learning and Revision | HifzNexa",
  description:
    "Use personal Quran learning and revision tools to support consistent Quran memorization and review.",
  alternates: { canonical: "/HifzNexa/learning/" },
  openGraph: {
    title: "Quran Learning and Revision | HifzNexa",
    description: "Personal tools for Quran learning, memorization and revision.",
    url: "https://hifznexa.github.io/HifzNexa/learning/",
  },
};
export default function LearningLayout({ children }: { children: React.ReactNode }) {
  return children;
}
