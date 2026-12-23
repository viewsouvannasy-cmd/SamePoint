import dayjs, { type ConfigType } from "dayjs";
import isToday from "dayjs/plugin/isToday";
import isYesterday from "dayjs/plugin/isYesterday";

import type { ProjectChats } from "@/types/data";

dayjs.extend(isToday);
dayjs.extend(isYesterday);

export function getTimeAgo(time: Date): string {
  const date = new Date(time);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (isNaN(seconds)) return "";
  if (seconds < 5) return "just now";

  const intervals: [number, string][] = [
    [60 * 60 * 24 * 365, "y"],
    [60 * 60 * 24 * 30, "m"],
    [60 * 60 * 24 * 7, "w"],
    [60 * 60 * 24, "d"],
    [60 * 60, "h"],
    [60, "m"],
    [1, "s"],
  ];

  for (const [secondsInUnit, unit] of intervals) {
    const count = Math.floor(seconds / secondsInUnit);

    if (count >= 1) {
      return `${count}${unit} ago`;
    }
  }

  return "just now";
}

type DateInput = Date | string | number;

export function formatInviteTime(
  date: DateInput,
  now: Date = new Date(),
): string {
  const d = new Date(date);
  const diffMs: number = now.getTime() - d.getTime();

  const MINUTE = 60 * 1000;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  const startOfDay = (x: Date): number =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();

  const dayDiff: number = Math.round((startOfDay(now) - startOfDay(d)) / DAY);

  if (diffMs < MINUTE) return "Just now";
  if (diffMs < HOUR) return `${Math.floor(diffMs / MINUTE)}m ago`;

  if (dayDiff === 0) {
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  if (dayDiff === 1) return "Yesterday";
  if (dayDiff < 7) {
    return d.toLocaleDateString([], { weekday: "short" });
  }

  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    ...(d.getFullYear() !== now.getFullYear() && { year: "numeric" }),
  };
  return d.toLocaleDateString([], options);
}

export function isSameGroup(older: ProjectChats, newer: ProjectChats) {
  return (
    older.m_id === newer.m_id &&
    dayjs(newer.create_at).isSame(older.create_at, "day") &&
    dayjs(newer.create_at).diff(older.create_at, "minute") < 30
  );
}

export function isSameSystemMessage(older: ProjectChats, newer: ProjectChats) {
  return (
    older.type === "system" &&
    newer.type === "system" &&
    dayjs(newer.create_at).isSame(older.create_at, "day") &&
    dayjs(newer.create_at).diff(older.create_at, "minute") < 30
  );
}

export function formatDayLabel(date: ConfigType) {
  const d = dayjs(date);
  const time = d.format("h:mm A");

  if (d.isToday()) return `Today AT ${time}`;
  if (d.isYesterday()) return `Yesterday AT ${time}`;

  // show the year only when it's not the current year
  const day = d.format(d.isSame(dayjs(), "year") ? "MMM D" : "MMM D, YYYY");

  return `${day} AT ${time}`;
}
