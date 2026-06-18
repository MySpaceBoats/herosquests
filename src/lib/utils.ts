import type { AdventurerLevel, HQPointMarket } from "./types";

export const LEVELS: AdventurerLevel[] = [
  { level: 1, title: "Novice", emoji: "🌱", minPoints: 0, maxPoints: 99, color: "#6b7280" },
  { level: 2, title: "Apprenti", emoji: "⚔️", minPoints: 100, maxPoints: 249, color: "#3b82f6" },
  { level: 3, title: "Explorateur", emoji: "🗺️", minPoints: 250, maxPoints: 499, color: "#10b981" },
  { level: 4, title: "Guerrier", emoji: "🛡️", minPoints: 500, maxPoints: 999, color: "#8b5cf6" },
  { level: 5, title: "Légendaire", emoji: "👑", minPoints: 1000, color: "#f59e0b" },
];

export function getLevel(points: number): AdventurerLevel {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (points >= LEVELS[i].minPoints) return LEVELS[i];
  }
  return LEVELS[0];
}

export function getLevelProgress(points: number): number {
  const level = getLevel(points);
  if (!level.maxPoints) return 100;
  const range = level.maxPoints - level.minPoints + 1;
  const progress = points - level.minPoints;
  return Math.min(100, Math.round((progress / range) * 100));
}

export function formatPoints(points: number): string {
  return points.toLocaleString("fr-MA");
}

export function formatCurrency(amount: number): string {
  return `${amount.toFixed(2)} DH`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDatetime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function computePointValue(market: { mood: number; weather: number; energy: number; bonus: number }): number {
  const base = 1.0;
  const moodFactor = 0.8 + (market.mood - 1) * 0.1;      // 0.8–1.2
  const weatherFactor = 0.9 + (market.weather - 1) * 0.05; // 0.9–1.1
  const energyFactor = 0.9 + (market.energy - 1) * 0.05;   // 0.9–1.1
  return parseFloat(
    (base * moodFactor * weatherFactor * energyFactor + market.bonus).toFixed(2)
  );
}

export function getVariationPct(current: number, previous: number): number {
  if (!previous) return 0;
  return parseFloat((((current - previous) / previous) * 100).toFixed(1));
}

export function getRankEmoji(rank: number): string {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `#${rank}`;
}

export const STATUS_LABELS: Record<string, string> = {
  available: "Disponible",
  closed: "Fermée",
  completed: "Terminée",
  pending: "En attente",
  approved: "Approuvée",
  rejected: "Rejetée",
  paid: "Payé",
};

export const MOOD_OPTIONS = [
  { value: 1, emoji: "😞", label: "Morose" },
  { value: 2, emoji: "😐", label: "Neutre" },
  { value: 3, emoji: "😊", label: "Content" },
  { value: 4, emoji: "😄", label: "Joyeux" },
  { value: 5, emoji: "🤩", label: "Extatique" },
];

export const WEATHER_OPTIONS = [
  { value: 1, emoji: "⛈️", label: "Orageux" },
  { value: 2, emoji: "🌧️", label: "Pluvieux" },
  { value: 3, emoji: "☁️", label: "Nuageux" },
  { value: 4, emoji: "⛅", label: "Partiellement ensoleillé" },
  { value: 5, emoji: "☀️", label: "Ensoleillé" },
];

export const ENERGY_OPTIONS = [
  { value: 1, emoji: "😴", label: "Épuisé" },
  { value: 2, emoji: "💤", label: "Fatigué" },
  { value: 3, emoji: "🧘", label: "Calme" },
  { value: 4, emoji: "⚡", label: "Énergique" },
  { value: 5, emoji: "🔥", label: "Blazing" },
];

export const AVATAR_OPTIONS = [
  "⚔️", "🛡️", "🏹", "🧙", "🗡️", "👑", "🦁", "🐉", "🦅", "⭐",
  "🌟", "💫", "🔮", "🎯", "🌙", "☀️", "🌊", "🌸", "🍀", "🦋",
];

export const MISSION_EMOJIS = [
  "🧹", "🌿", "🍳", "🛒", "📚", "🐕", "🚗", "💪", "🔧", "✨",
  "🌸", "🏠", "🎨", "🌱", "🧺", "🍽️", "🪴", "🧽", "📦", "🛁",
];
