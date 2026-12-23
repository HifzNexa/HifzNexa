"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import { createClient } from "@/lib/supabase/client";

type Surah = {
  id: number;
  name_arabic: string;
  name_english: string;
  name_transliteration: string | null;
  ayah_count: number;
};

type Ayah = {
  id: number;
  surah_id: number;
  ayah_number: number;
  juz_number: number;
  text_uthmani: string;
};

export default function Quran() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [selected, setSelected] = useState(1);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Record<number, string>>({});
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const db = createClient();

  useEffect(() => {
    db.from("surahs")
      .select("*")
      .order("id")
      .then(({ data, error }) => {
        if (error) {
          setErrorMessage("Verified Quran data has not been imported yet.");
        } else {
          setSurahs(data ?? []);
        }
      });
  }, []);

  useEffect(() => {
    async function loadAyahs() {
      const { data, error } = await db
        .from("ayahs")
        .select("*")
        .eq("surah_id", selected)
        .order("ayah_number");

      if (error) {
        setAyahs([]);
        return;
      }

      setAyahs(data ?? []);

      if (data?.length) {
        const ids = data.map((ayah) => ayah.id);
        const { data: progress } = await db
          .from("hifz_progress")
          .select("ayah_id,status")
          .in("ayah_id", ids);

        setStatus(
          Object.fromEntries(
            (progress ?? []).map((item) => [item.ayah_id, item.status])
          )
        );

        const { data: savedBookmarks } = await db
          .from("bookmarks")
          .select("ayah_id")
          .in("ayah_id", ids);

        setBookmarks((savedBookmarks ?? []).map((item) => item.ayah_id));
      }
    }

    void loadAyahs();
  }, [selected]);

  async function updateProgress(id: number, value: string) {
    const {
      data: { user },
    } = await db.auth.getUser();

    if (!user) {
      setMessage("Please sign in.");
      return;
    }

    const { error } = await db.from("hifz_progress").upsert(
      {
        user_id: user.id,
        ayah_id: id,
        status: value,
        memorized_at:
          value === "memorized" ? new Date().toISOString() : null,
      },
      { onConflict: "user_id,ayah_id" }
    );

    setMessage(error?.message ?? "Progress saved.");

    if (!error) {
      setStatus((current) => ({ ...current, [id]: value }));
    }
  }

  async function toggleBookmark(id: number) {
    const {
      data: { user },
    } = await db.auth.getUser();

    if (!user) {
      setMessage("Please sign in.");
      return;
    }

    const exists = bookmarks.includes(id);
    const result = exists
      ? await db
          .from("bookmarks")
          .delete()
          .eq("user_id", user.id)
          .eq("ayah_id", id)
      : await db.from("bookmarks").insert({ user_id: user.id, ayah_id: id });

    setMessage(
      result.error?.message ??
        (exists ? "Bookmark removed." : "Bookmarked.")
    );

    if (!result.error) {
      setBookmarks((current) =>
        exists ? current.filter((item) => item !== id) : [...current, id]
      );
    }
  }

  const filteredSurahs = surahs.filter((surah) =>
    (surah.name_english + " " + (surah.name_transliteration ?? ""))
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
        <p className="text-sm font-semibold text-emerald-700">QURAN READER</p>
        <h1 className="mt-2 text-3xl font-black">Read and memorize Quran</h1>

        <div className="mt-6 grid gap-5 md:grid-cols-[270px_1fr]">
          <aside className="rounded-2xl border bg-white p-4">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Surah"
              className="w-full rounded-xl border p-3"
            />
            <div className="mt-3 max-h-[65vh] space-y-1 overflow-auto">
              {filteredSurahs.map((surah) => (
                <button
                  key={surah.id}
                  onClick={() => setSelected(surah.id)}
                  className={`flex w-full justify-between rounded-xl p-3 text-left ${
                    selected === surah.id
                      ? "bg-emerald-900 text-white"
                      : "hover:bg-emerald-50"
                  }`}
                >
                  <span>
                    {surah.id}. {surah.name_transliteration ?? surah.name_english}
                    <small className="block">{surah.ayah_count} ayat</small>
                  </span>
                  <span className="arabic text-xl">{surah.name_arabic}</span>
                </button>
              ))}
            </div>
          </aside>

          <section className="rounded-2xl border bg-white p-5">
            <h2 className="text-xl font-bold">
              {surahs.find((surah) => surah.id === selected)
                ?.name_transliteration ?? "Surah"}
            </h2>

            {errorMessage && (
              <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                {errorMessage} Quran text will not be filled from an unverified
                source.
              </p>
            )}

            {ayahs.length === 0 && !errorMessage && (
              <p className="mt-4 text-sm text-slate-500">
                Verified text for this Surah has not been imported yet.
              </p>
            )}

            <div className="divide-y">
              {ayahs.map((ayah) => (
                <article key={ayah.id} className="py-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-700">
                      Ayah {ayah.ayah_number} · Juz {ayah.juz_number}
                    </span>
                    <button
                      onClick={() => void toggleBookmark(ayah.id)}
                      className={
                        bookmarks.includes(ayah.id)
                          ? "text-amber-600"
                          : "text-slate-400"
                      }
                      aria-label="Toggle bookmark"
                    >
                      {bookmarks.includes(ayah.id) ? "★" : "☆"}
                    </button>
                  </div>

                  <p
                    dir="rtl"
                    className="arabic mt-3 text-right text-3xl leading-[2.2]"
                  >
                    {ayah.text_uthmani}
                  </p>

                  <select
                    value={status[ayah.id] ?? "not_started"}
                    onChange={(event) =>
                      void updateProgress(ayah.id, event.target.value)
                    }
                    className="mt-3 rounded-lg border p-2 text-xs"
                  >
                    <option value="not_started">Not started</option>
                    <option value="learning">Learning</option>
                    <option value="memorized">Memorized</option>
                    <option value="revision_needed">Needs revision</option>
                  </select>
                </article>
              ))}
            </div>

            {message && (
              <p role="status" className="mt-3 text-sm text-emerald-800">
                {message}
              </p>
            )}
          </section>
        </div>
      </div>
    </Shell>
  );
}
