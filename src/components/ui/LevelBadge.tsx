import { getLevel, getLevelProgress } from "@/lib/utils";

interface LevelBadgeProps {
  points: number;
  showProgress?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function LevelBadge({ points, showProgress = false, size = "md" }: LevelBadgeProps) {
  const level = getLevel(points);
  const progress = getLevelProgress(points);

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5 gap-1",
    md: "text-sm px-3 py-1 gap-1.5",
    lg: "text-base px-4 py-1.5 gap-2",
  };

  return (
    <div className="flex flex-col gap-2">
      <span
        className={`inline-flex items-center rounded-full font-bold ${sizeClasses[size]}`}
        style={{
          background: `${level.color}20`,
          border: `1px solid ${level.color}40`,
          color: level.color,
        }}
      >
        <span>{level.emoji}</span>
        <span>Niveau {level.level}</span>
        <span className="opacity-70">— {level.title}</span>
      </span>

      {showProgress && level.maxPoints && (
        <div className="w-full">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>{points} pts</span>
            <span>{level.maxPoints + 1} pts</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(90deg, ${level.color}80, ${level.color})`,
              }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1 text-right">{progress}%</p>
        </div>
      )}
    </div>
  );
}
