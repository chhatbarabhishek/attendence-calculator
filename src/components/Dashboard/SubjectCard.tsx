import React from 'react';
import type { SubjectStats } from '../../types/attendance';
import { ShieldCheck, AlertTriangle, AlertCircle, Calendar } from 'lucide-react';

interface SubjectCardProps {
  stats: SubjectStats;
  onSelectSubject?: (subjectId: string) => void;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({ stats, onSelectSubject }) => {
  const {
    subjectId,
    subjectName,
    color,
    targetPercent,
    attendedCount,
    totalClassesHeld,
    currentPercent,
    remainingLectures,
    isSafe,
    isWarning,
    statusText,
  } = stats;

  let badgeBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  let badgeIcon = <ShieldCheck className="w-3.5 h-3.5" />;
  let badgeLabel = 'Safe';
  let barColor = 'bg-emerald-500';

  if (isWarning) {
    badgeBg = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    badgeIcon = <AlertTriangle className="w-3.5 h-3.5" />;
    badgeLabel = 'Warning';
    barColor = 'bg-amber-500';
  } else if (!isSafe) {
    badgeBg = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    badgeIcon = <AlertCircle className="w-3.5 h-3.5" />;
    badgeLabel = 'Critical';
    barColor = 'bg-rose-500';
  }

  return (
    <div
      onClick={() => onSelectSubject && onSelectSubject(subjectId)}
      className="glass-card rounded-xl p-5 relative overflow-hidden group border border-slate-800 hover:border-slate-700 transition duration-200"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2.5">
          <div
            className="w-3.5 h-3.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: color }}
          />
          <h3 className="font-bold text-white text-base tracking-tight group-hover:text-brand-300 transition-colors">
            {subjectName}
          </h3>
        </div>

        <div className={`flex items-center space-x-1 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${badgeBg}`}>
          {badgeIcon}
          <span>{badgeLabel}</span>
        </div>
      </div>

      <div className="flex items-baseline justify-between mb-2">
        <div>
          <span className="text-3xl font-extrabold text-white tracking-tight">{currentPercent}%</span>
          <span className="text-xs text-slate-400 ml-1.5 font-medium">current</span>
        </div>
        <div className="text-right">
          <span className="text-sm font-semibold text-slate-300">
            {attendedCount} <span className="text-slate-500 font-normal">/ {totalClassesHeld}</span>
          </span>
          <p className="text-[11px] text-slate-400">Classes Attended</p>
        </div>
      </div>

      <div className="relative mb-4">
        <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${barColor}`}
            style={{ width: `${Math.min(100, currentPercent)}%` }}
          />
        </div>
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/80 z-10 shadow-sm"
          style={{ left: `${Math.min(100, targetPercent)}%` }}
          title={`Target ${targetPercent}%`}
        />
      </div>

      <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 text-xs text-slate-300 flex items-start space-x-2">
        <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">{statusText}</p>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-800/50 flex items-center justify-between text-[11px] text-slate-400">
        <span>Target: <strong className="text-slate-300">{targetPercent}%</strong></span>
        <span>Remaining: <strong className="text-brand-400">{remainingLectures} lectures</strong></span>
      </div>
    </div>
  );
};
