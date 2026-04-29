import { clsx } from "clsx";

export function cn(...inputs: Array<string | false | null | undefined>) {
  return clsx(inputs);
}

export function formatError(error: unknown, fallback: string) {
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
}

export function timeoutSignal(ms = 30000) {
  return AbortSignal.timeout(ms);
}

export function levelFromXp(xp: number) {
  return Math.max(1, Math.floor(xp / 250) + 1);
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
