import { format, type Locale } from "date-fns";
import { vi, enUS, ja } from "date-fns/locale";

export function convertSecondToHMS(secs: number | undefined | null): string {
  try {
    if (secs === undefined || secs === null) return "00:00:00";
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = Math.floor(secs % 60);
    const pad = (num: number) => String(num).padStart(2, "0");
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  } catch (error) {
    return "N/A";
  }
}

export function convertSecondToMinutes(
  secs: number | undefined | null
): string {
  try {
    if (secs === undefined || secs === null) return "N/A";
    const roundedSecs = Math.round(secs);
    const minutes = Math.floor(roundedSecs / 60);
    const seconds = roundedSecs % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  } catch (error) {
    return "N/A";
  }
}

export function formatMilliSeconds(
  millisecs: number | undefined | null | Date,
  formatString: string = "yyyy/MM/dd HH:mm",
  options?: { locale?: Locale }
): string {
  try {
    if (millisecs === undefined || millisecs === null) return "N/A";
    const date = new Date(millisecs); // Chuyển đổi giây thành milliseconds
    return format(date, formatString, options);
  } catch (error) {
    return "N/A";
  }
}

export function convertSecondToHHMMSS(secs: number | undefined | null): string {
  if (!secs) return "00:00:00";
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor(secs / 60) % 60;
  const seconds = Math.floor(secs) % 60;

  return [hours, minutes, seconds]
    .map((v) => (v < 10 ? "0" + v : v))
    .join(":");
}

export function convertSecond(secs: number | undefined | null, format = 'HH:mm:ss'): string {
  if (!secs) return "00:00:00";
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor(secs / 60) % 60;
  const seconds = Math.floor(secs) % 60;
  if (format === 'mm:ss') {
    return [minutes, seconds].map((v) => (v < 10 ? "0" + v : v))
      .join(":")
  }

  return [hours, minutes, seconds]
    .map((v) => (v < 10 ? "0" + v : v))
    .join(":");
}

export function formatDuration(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    seconds.toString().padStart(2, "0"),
  ].join(":");
}

export const localeTimeMapping: Record<string, Locale> = {
  vi: vi,
  en: enUS,
  ja: ja,
};
