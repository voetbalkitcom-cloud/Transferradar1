import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function statusLabel(status: string) {
  const map: Record<string, string> = {
    rumour: "Gerucht",
    almost_done: "Bijna rond",
    confirmed: "Bevestigd",
    failed: "Afgeketst",
    extended: "Verlengd"
  };
  return map[status] ?? status;
}

export function reliabilityLabel(value: string) {
  const map: Record<string, string> = {
    low: "Laag",
    medium: "Middel",
    high: "Hoog"
  };
  return map[value] ?? value;
}

export function relativeTime(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const minutes = Math.max(1, Math.floor(diff / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}u`;
  return `${Math.floor(hours / 24)}d`;
}

export function shareText(player: string, to: string) {
  return `${player} naar ${to}? Bekijk en discussieer mee op Transferradar.`;
}
