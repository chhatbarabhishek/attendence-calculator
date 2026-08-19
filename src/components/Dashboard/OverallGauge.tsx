import React from 'react';
import type { OverallStats } from '../../types/attendance';
import { ShieldCheck, AlertTriangle, AlertCircle, Sparkles } from 'lucide-react';

interface OverallGaugeProps {
  stats: OverallStats;
}

export const OverallGauge: React.FC<OverallGaugeProps> = ({ stats }) => {
  const { overallPercent, globalTargetPercent, totalAttended, totalHeld, totalRemaining, maxSkippableOverall, consecutiveNeededOverall } = stats;

  const isSafe = overallPercent >= globalTargetPercent;
  const isWarning = overallPercent < globalTargetPercent && overallPercent >= globalTargetPercent - 5;

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, overallPercent)) / 100) * circumference;

  let strokeColor = '#10b981';
  let glowClass = 'shadow-glow-emerald';
  let badgeBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  let statusIcon = <ShieldCheck className="w-5 h-5 text-emerald-400" />;
  let statusLabel = 'Safe Zone';

  if (isWarning) {
    strokeColor = '#f59e0b';
    glowClass = 'shadow-amber-500/20';
    badgeBg = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    statusIcon = <AlertTriangle className="w-5 h-5 text-amber-400" />;
    statusLabel = 'Warning Threshold';
  } else if (!isSafe) {
    strokeColor = '#ef4444';
    glowClass = 'shadow-glow-rose';
    badgeBg = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    statusIcon = <AlertCircle className="w-5 h-5 text-rose-400" />;
    statusLabel = 'Critical Danger';
  }

  return (
    <div className={`glass-panel rounded-2xl p-6 relative overflow-hidden ${glowClass} transition-all`}>
      <div
        className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: strokeColor }}
      />

      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="relative flex flex-col items-center justify-center">
          <svg className="w-48 h-48 transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r={radius}
              stroke="rgba(51, 65, 85, 0.4)"
              strokeWidth="14"
              fill="transparent"
            />
            <circle
              cx="96"
              cy="96"
              r={radius}
              stroke={strokeColor}
              strokeWidth="14"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-4xl font-extrabold text-white tracking-tight">{overallPercent}%</span>
            <span className="text-xs text-slate-400 font-medium mt-0.5">Overall Attendance</span>
            <div className={`mt-2 flex items-center space-x-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${badgeBg}`}>
              {statusIcon}
              <span>{statusLabel}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 w-full">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Total Attendance Dashboard</h2>
              <p className="text-xs text-slate-400">Target Goal: <span className="text-slate-200 font-semibold">{globalTargetPercent}%</span></p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-brand-400">{totalAttended} <span className="text-slate-400 text-sm font-normal">/ {totalHeld}</span></span>
              <p className="text-xs text-slate-400">Classes Attended</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-700/50">
              <span className="text-xs text-slate-400">Total Held</span>
              <p className="text-lg font-bold text-slate-200">{totalHeld} <span className="text-xs text-slate-400 font-normal">lectures</span></p>
            </div>
            <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-700/50">
              <span className="text-xs text-slate-400">Remaining</span>
              <p className="text-lg font-bold text-brand-400">{totalRemaining} <span className="text-xs text-slate-400 font-normal">in sem</span></p>
            </div>
            <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-700/50 col-span-2 sm:col-span-1">
              <span className="text-xs text-slate-400">Overall Bunk Limit</span>
              <p className={`text-lg font-bold ${maxSkippableOverall > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {maxSkippableOverall} <span className="text-xs text-slate-400 font-normal">classes</span>
              </p>
            </div>
          </div>

          <div className={`p-3.5 rounded-xl border flex items-start space-x-3 ${badgeBg}`}>
            <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              {isSafe ? (
                <span>
                  <strong className="font-semibold">Looking Good!</strong> Across all subjects, you can skip up to <span className="underline font-bold">{maxSkippableOverall}</span> more lectures and remain above your {globalTargetPercent}% target.
                </span>
              ) : (
                <span>
                  <strong className="font-semibold font-bold">Action Required:</strong> You are currently below your {globalTargetPercent}% goal. You need to attend at least <span className="underline font-bold text-rose-300">{consecutiveNeededOverall}</span> consecutive classes to recover your attendance!
                </span>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
