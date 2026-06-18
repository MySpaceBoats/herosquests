import type { PointMarketSummary } from "@/lib/types";

interface PointMarketBannerProps {
  market: PointMarketSummary;
  compact?: boolean;
}

export default function PointMarketBanner({ market, compact = false }: PointMarketBannerProps) {
  const { current, variationPct } = market;
  const isUp = (variationPct ?? 0) >= 0;

  if (compact) {
    return (
      <div className="market-ticker flex items-center gap-3 px-4 py-3 rounded-xl">
        <span className="text-amber-400 font-bold text-base">⭐</span>
        <div>
          <span className="text-slate-300 text-sm">1 Point = </span>
          <span className="text-amber-400 font-bold text-base">
            {Number(current.point_value).toFixed(2)} DH
          </span>
        </div>
        {variationPct !== undefined && (
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              isUp
                ? "bg-green-500/15 text-green-400"
                : "bg-red-500/15 text-red-400"
            }`}
          >
            {isUp ? "↗" : "↘"} {isUp ? "+" : ""}{variationPct}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="market-ticker p-5 rounded-2xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="text-slate-400 text-sm mb-1">Marché des Points</p>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-amber-400">⭐</span>
            <div>
              <div className="text-2xl font-bold text-amber-300">
                1 Point = {Number(current.point_value).toFixed(2)} DH
              </div>
              {variationPct !== undefined && (
                <div
                  className={`text-sm font-semibold mt-0.5 ${
                    isUp ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {isUp ? "↗" : "↘"} Variation :{" "}
                  {isUp ? "+" : ""}{variationPct}% aujourd'hui
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mood/Weather/Energy indicators */}
        <div className="flex items-center gap-3 text-center">
          <div className="bg-white/5 rounded-xl px-3 py-2">
            <div className="text-xl mb-1">
              {getMoodEmoji(current.mood)}
            </div>
            <div className="text-xs text-slate-500">Humeur</div>
          </div>
          <div className="bg-white/5 rounded-xl px-3 py-2">
            <div className="text-xl mb-1">
              {getWeatherEmoji(current.weather)}
            </div>
            <div className="text-xs text-slate-500">Météo</div>
          </div>
          <div className="bg-white/5 rounded-xl px-3 py-2">
            <div className="text-xl mb-1">
              {getEnergyEmoji(current.energy)}
            </div>
            <div className="text-xs text-slate-500">Énergie</div>
          </div>
          {current.bonus > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
              <div className="text-xl mb-1">🎁</div>
              <div className="text-xs text-amber-400">+{Number(current.bonus).toFixed(2)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getMoodEmoji(mood: number): string {
  const emojis = ["😞", "😐", "😊", "😄", "🤩"];
  return emojis[Math.min(Math.max(mood - 1, 0), 4)];
}

function getWeatherEmoji(weather: number): string {
  const emojis = ["⛈️", "🌧️", "☁️", "⛅", "☀️"];
  return emojis[Math.min(Math.max(weather - 1, 0), 4)];
}

function getEnergyEmoji(energy: number): string {
  const emojis = ["😴", "💤", "🧘", "⚡", "🔥"];
  return emojis[Math.min(Math.max(energy - 1, 0), 4)];
}
