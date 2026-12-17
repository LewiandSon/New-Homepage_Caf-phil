"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "../LanguageContext";

// Feiertags-Öffnungszeiten (Weihnachten/Neujahr). Steht auf der Startseite
// statt des LaptopFreeBanner, solange noch mindestens ein Tag bevorsteht.
// Vergangene Tage blenden sich von selbst aus; danach kehrt der Laptop-Banner
// automatisch zurück. Für die nächste Saison einfach die Liste austauschen.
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
  if (lang === "de") return `${e.from}–${e.to} Uhr`;
  const h = (n: number) => (n === 12 ? "12pm" : n > 12 ? `${n - 12}pm` : `${n}am`);
  return `${h(e.from!)}–${h(e.to!)}`;
}

export function HolidayHoursBanner({ entries }: { entries: HolidayEntry[] }) {
  const { lang } = useLanguage();
  if (entries.length === 0) return null;

  const title = lang === "de" ? "Öffnungszeiten über die Feiertage" : "Holiday opening hours";
  const note = lang === "de" ? "An allen anderen Tagen wie gewohnt." : "All other days: regular hours.";

  return (
    <section
      aria-label={title}
      className="w-full"
      style={{
        background: "#F9F1DA",
        borderTop: "1px solid rgba(215,35,51,0.18)",
        borderBottom: "1px solid rgba(215,35,51,0.18)",
      }}
    >
      <div
        className="max-w-[760px] mx-auto px-4 sm:px-8 py-4 md:py-6 flex flex-col md:flex-row md:items-center justify-center gap-3 md:gap-10"
        style={{ fontFamily: "Vollkorn", color: "#D72333" }}
      >
        {/* Logo + Überschrift: am Handy nebeneinander, am Desktop untereinander links */}
        <div className="flex items-center gap-3 md:flex-col md:gap-3 md:w-[170px] md:flex-shrink-0 md:text-center">
          <Image
            src="/images/assets/phil-logo-weihnachtsmuetze.webp"
            alt={lang === "de" ? "phil-Logo mit Weihnachtsmütze" : "phil logo with Santa hat"}
            width={360}
            height={571}
            className="object-contain h-[56px] w-auto md:h-[108px] flex-shrink-0"
            unoptimized
            priority
          />
          <p style={{ fontSize: "clamp(19px, 2.4vw, 23px)", fontStyle: "italic", fontWeight: 900, lineHeight: "120%", margin: 0 }}>
            {title}
          </p>
        </div>

        {/* Die Tage untereinander, wie auf dem Aushang */}
        <div className="w-full md:flex-1 min-w-0">
          <table className="w-full" style={{ borderCollapse: "collapse", fontSize: "clamp(15px, 1.6vw, 17px)", lineHeight: "135%" }}>
            <tbody>
              {entries.map((e) => (
                <tr key={e.date}>
                  <td className="whitespace-nowrap pr-3 py-[3px] align-baseline" style={{ fontWeight: 700 }}>
                    {formatDay(e.date, lang)}
                  </td>
                  <td className="pr-3 py-[3px] align-baseline" style={{ fontStyle: "italic", fontSize: "0.88em", opacity: 0.85 }}>
                    {lang === "de" ? e.de : e.en}
                  </td>
                  <td className="whitespace-nowrap text-right py-[3px] align-baseline">
                    {e.closed ? (
                      <span style={{ fontStyle: "italic", fontWeight: 900 }}>{lang === "de" ? "geschlossen" : "closed"}</span>
                    ) : (
                      <span style={{ fontWeight: 500 }}>{formatHours(e, lang)}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: "13.5px", fontStyle: "italic", opacity: 0.8, margin: "6px 0 0" }}>{note}</p>
        </div>
      </div>
    </section>
  );
}
