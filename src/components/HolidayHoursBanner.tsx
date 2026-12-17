"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "../LanguageContext";

// Feiertags-Öffnungszeiten (Weihnachten/Neujahr) im Stil der "Frohes Fest"-Plakate.
// Steht auf der Startseite statt des LaptopFreeBanner, solange noch mindestens ein
// Tag bevorsteht; vergangene Tage blenden sich von selbst aus, danach kehrt der
// Laptop-Banner automatisch zurück. Für die nächste Saison die Liste austauschen.
type HolidayEntry = {
  date: string;
  de: string;
  en: string;
  from?: number;
  to?: number;
  closed?: boolean;
};

const HOLIDAY_HOURS: HolidayEntry[] = [
  { date: "2026-12-20", de: "4. Advent", en: "4th Advent", from: 9, to: 18 },
  { date: "2026-12-24", de: "Heiliger Abend", en: "Christmas Eve", from: 9, to: 16 },
  { date: "2026-12-25", de: "Christtag", en: "Christmas Day", closed: true },
  { date: "2026-12-26", de: "Stefanitag", en: "St. Stephen's Day", from: 9, to: 23 },
  { date: "2026-12-31", de: "Silvester", en: "New Year's Eve", from: 9, to: 16 },
  { date: "2027-01-01", de: "Neujahr", en: "New Year's Day", closed: true },
  { date: "2027-01-06", de: "Heilige Drei Könige", en: "Epiphany", closed: true },
];

// Bücher-Baum mit phil-Stern, unverändert aus dem "Frohes Fest"-Plakat
// (Text entfernt, Hintergrund freigestellt, in Original-Auflösung).
const MOTIV = { src: "/images/assets/buecherbaum-phil-stern.webp", width: 488, height: 520 };

function viennaToday(): string {
  // en-CA liefert YYYY-MM-DD – direkt mit den Einträgen vergleichbar
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Vienna" }).format(new Date());
}

/** Einträge ab heute (Wiener Zeit). Vor dem Mount alle Einträge, damit der
 *  Client mit dem statisch gerenderten HTML übereinstimmt. */
export function useHolidayHours(): HolidayEntry[] {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(viennaToday()), []);
  return today ? HOLIDAY_HOURS.filter((e) => e.date >= today) : HOLIDAY_HOURS;
}

function formatDay(date: string, lang: "de" | "en"): string {
  const d = new Date(`${date}T12:00:00Z`);
  const wd = d.toLocaleDateString(lang === "de" ? "de-AT" : "en-GB", { weekday: "short", timeZone: "UTC" });
  const [, m, day] = date.split("-");
  return lang === "de" ? `${wd.replace(/\.?$/, ".")} ${day}.${m}.` : `${wd} ${day}/${m}`;
}

function formatHours(e: HolidayEntry, lang: "de" | "en"): string {
  if (lang === "de") return `${e.from} – ${e.to} Uhr`;
  const h = (n: number) => (n === 12 ? "12pm" : n > 12 ? `${n - 12}pm` : `${n}am`);
  return `${h(e.from!)} – ${h(e.to!)}`;
}

export function HolidayHoursBanner({ entries }: { entries: HolidayEntry[] }) {
  const { lang } = useLanguage();
  if (entries.length === 0) return null;

  return (
    <section
      aria-label={lang === "de" ? "Öffnungszeiten über die Feiertage" : "Holiday opening hours"}
      className="w-full"
      style={{
        background: "#F9F1DA",
        borderTop: "1px solid rgba(215,35,51,0.18)",
        borderBottom: "1px solid rgba(215,35,51,0.18)",
      }}
    >
      <div
        className="max-w-[720px] mx-auto px-5 sm:px-8 py-5 md:py-7 flex items-center gap-5 md:gap-10"
        style={{ fontFamily: "Vollkorn", color: "#D72333" }}
      >
        <Image
          src={MOTIV.src}
          alt=""
          width={MOTIV.width}
          height={MOTIV.height}
          className="flex-shrink-0 w-auto object-contain self-start md:self-center h-[112px] md:h-[218px]"
          unoptimized
          priority
        />

        <div className="min-w-0 flex-1">
          <p style={{ margin: 0, fontStyle: "italic", fontWeight: 900, fontSize: "clamp(21px, 2.6vw, 27px)", lineHeight: 1.05, letterSpacing: "0.01em" }}>
            {lang === "de" ? "FROHE FEIERTAGE" : "HAPPY HOLIDAYS"}
          </p>
          <p style={{ margin: "4px 0 0", fontWeight: 400, fontSize: "clamp(15px, 1.7vw, 18px)" }}>
            {lang === "de" ? "Unsere Öffnungszeiten" : "Our holiday opening hours"}
          </p>

          <table
            className="w-full"
            style={{ borderCollapse: "collapse", marginTop: 10, fontSize: "clamp(14.5px, 1.6vw, 16.5px)", lineHeight: 1.35 }}
          >
            <tbody>
              {entries.map((e) => (
                <tr key={e.date}>
                  <td className="whitespace-nowrap pr-3 py-[2px] align-baseline" style={{ fontWeight: 500 }}>
                    {formatDay(e.date, lang)}
                  </td>
                  <td className="pr-3 py-[2px] align-baseline hidden sm:table-cell" style={{ fontStyle: "italic", fontSize: "0.9em" }}>
                    {lang === "de" ? e.de : e.en}
                  </td>
                  <td className="whitespace-nowrap text-right py-[2px] align-baseline">
                    {e.closed ? (
                      <span style={{ fontStyle: "italic", fontWeight: 800 }}>{lang === "de" ? "geschlossen" : "closed"}</span>
                    ) : (
                      formatHours(e, lang)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p style={{ margin: "8px 0 0", fontStyle: "italic", fontSize: "13.5px", opacity: 0.85 }}>
            {lang === "de" ? "An allen anderen Tagen wie gewohnt." : "All other days: regular hours."}
          </p>
        </div>
      </div>
    </section>
  );
}
