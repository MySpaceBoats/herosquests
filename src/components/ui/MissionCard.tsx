import Link from "next/link";
import type { HQMission } from "@/lib/types";
import { formatDateShort } from "@/lib/utils";

interface MissionCardProps {
  mission: HQMission;
  showAcceptButton?: boolean;
}

const statusConfig = {
  available: { label: "Disponible", className: "status-available" },
  closed: { label: "Fermée", className: "status-closed" },
  completed: { label: "Terminée", className: "status-completed" },
};

export default function MissionCard({ mission, showAcceptButton = true }: MissionCardProps) {
  const status = statusConfig[mission.status];

  return (
    <div className="quest-card card-glow-purple rounded-2xl bg-card-navy p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600/30 to-violet-900/50 flex items-center justify-center text-2xl flex-shrink-0 border border-purple-500/20">
            {mission.emoji || "⚔️"}
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 leading-tight">
              {mission.title}
            </h3>
            {mission.date && (
              <p className="text-xs text-slate-500 mt-0.5">
                📅 {formatDateShort(mission.date)}
              </p>
            )}
          </div>
        </div>

        {/* Points badge */}
        <div className="flex-shrink-0">
          <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1">
            <span className="text-amber-400 text-sm">⭐</span>
            <span className="text-amber-300 font-bold text-sm">{mission.reward_points}</span>
          </div>
        </div>
      </div>

      {/* Description */}
      {mission.description && (
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">
          {mission.description}
        </p>
      )}

      {/* Meta */}
      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
        {mission.address && (
          <span className="flex items-center gap-1">
            <span>📍</span> {mission.address}
          </span>
        )}
        {mission.max_participants && (
          <span className="flex items-center gap-1">
            <span>👥</span> Max {mission.max_participants}
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-white/5">
        <span className={`level-badge text-xs px-2.5 py-1 rounded-full ${status.className}`}>
          {status.label}
        </span>

        {showAcceptButton && mission.status === "available" && (
          <Link
            href={`/mission/${mission.id}`}
            className="btn-gold text-sm py-2 px-4"
          >
            Accepter la mission
          </Link>
        )}
      </div>
    </div>
  );
}
