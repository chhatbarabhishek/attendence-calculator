import React, { useState, useEffect } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { SlidersHorizontal, CheckCircle2, Save, ArrowRight, ShieldCheck, AlertTriangle, AlertCircle, Sparkles } from 'lucide-react';

export const DirectAttendanceSetup: React.FC = () => {
  const { subjects, allSubjectStats, setDirectSubjectAttendance, setActiveTab } = useAttendance();

  // Local state map: subjectId -> { attended: number, totalHeld: number }
  const [formState, setFormState] = useState<Record<string, { attended: number; totalHeld: number }>>({});

  useEffect(() => {
    const initialState: Record<string, { attended: number; totalHeld: number }> = {};
    allSubjectStats.forEach(stat => {
      initialState[stat.subjectId] = {
        attended: stat.attendedCount,
        totalHeld: stat.totalClassesHeld,
      };
    });
    setFormState(initialState);
  }, [allSubjectStats]);

  const handleAttendedChange = (subjectId: string, value: number) => {
    setFormState(prev => {
      const current = prev[subjectId] || { attended: 0, totalHeld: 0 };
      const attended = Math.max(0, value);
      const totalHeld = Math.max(attended, current.totalHeld);
      return { ...prev, [subjectId]: { attended, totalHeld } };
    });
  };

  const handleTotalHeldChange = (subjectId: string, value: number) => {
    setFormState(prev => {
      const current = prev[subjectId] || { attended: 0, totalHeld: 0 };
      const totalHeld = Math.max(0, value);
      const attended = Math.min(current.attended, totalHeld);
      return { ...prev, [subjectId]: { attended, totalHeld } };
    });
  };

  const handleApplyGlobalPercent = (targetPct: number, defaultTotal: number = 30) => {
    const updated: Record<string, { attended: number; totalHeld: number }> = {};
    const attended = Math.round((defaultTotal * targetPct) / 100);

    subjects.forEach(subj => {
      updated[subj.id] = {
        attended,
        totalHeld: defaultTotal,
      };
    });

    setFormState(updated);
  };

  const handleSaveAll = () => {
    Object.entries(formState).forEach(([subjectId, data]) => {
      setDirectSubjectAttendance(subjectId, data.attended, data.totalHeld);
    });
    setActiveTab('dashboard');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-brand-500/10 border border-brand-500/30 rounded-2xl text-brand-400">
              <SlidersHorizontal className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-2xl font-extrabold text-white tracking-tight">Direct Attendance Setup</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Quick Manual Entry
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Set your exact current attended and total class counts directly without logging past dates one by one.
              </p>
            </div>
          </div>

          <button
            onClick={handleSaveAll}
            className="flex items-center space-x-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-brand-600/30 transition hover:scale-105 active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save & Go to Dashboard</span>
          </button>
        </div>

        {/* Quick Global Preset Toolbar */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
          <span className="text-xs text-slate-400 font-semibold block">Quick Global Presets (Apply across all subjects):</span>
          <div className="flex flex-wrap items-center gap-2">
            {[50, 60, 65, 70, 75, 80, 85, 90].map(pct => (
              <button
                key={pct}
                onClick={() => handleApplyGlobalPercent(pct)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-bold transition flex items-center space-x-1"
              >
                <Sparkles className="w-3 h-3 text-brand-400" />
                <span>Set All to {pct}% ({Math.round(30 * pct / 100)}/30)</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Subject-Wise Manual Setup Inputs */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Subject-by-Subject Current Attendance</h3>

        <div className="grid grid-cols-1 gap-4">
          {subjects.map(subject => {
            const current = formState[subject.id] || { attended: 0, totalHeld: 0 };
            const pct = current.totalHeld > 0 ? Math.round((current.attended / current.totalHeld) * 1000) / 10 : 100;
            const target = subject.targetPercent || 75;

            const isSafe = pct >= target;
            const isWarning = pct < target && pct >= target - 5;

            let badgeBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
            let badgeIcon = <ShieldCheck className="w-4 h-4" />;
            let badgeLabel = 'Safe';

            if (isWarning) {
              badgeBg = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
              badgeIcon = <AlertTriangle className="w-4 h-4" />;
              badgeLabel = 'Warning';
            } else if (!isSafe) {
              badgeBg = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
              badgeIcon = <AlertCircle className="w-4 h-4" />;
              badgeLabel = 'Critical';
            }

            return (
              <div key={subject.id} className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
                
                {/* Subject Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: subject.color }} />
                    <h4 className="font-bold text-white text-lg">{subject.name}</h4>
                  </div>
                  
                  <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-full border text-xs font-bold ${badgeBg}`}>
                    {badgeIcon}
                    <span>{pct}% ({badgeLabel})</span>
                  </div>
                </div>

                {/* Input Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  
                  {/* Attended input */}
                  <div>
                    <label className="text-xs text-slate-400 font-semibold block mb-1">Classes Attended</label>
                    <input
                      type="number"
                      min="0"
                      value={current.attended}
                      onChange={e => handleAttendedChange(subject.id, Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-lg font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Total Held input */}
                  <div>
                    <label className="text-xs text-slate-400 font-semibold block mb-1">Total Classes Held</label>
                    <input
                      type="number"
                      min="0"
                      value={current.totalHeld}
                      onChange={e => handleTotalHeldChange(subject.id, Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-lg font-bold text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>

                  {/* Calculated % Indicator */}
                  <div className="text-center sm:text-right border-t sm:border-t-0 sm:border-l border-slate-800 pt-2 sm:pt-0 sm:pl-4">
                    <span className="text-xs text-slate-400 block">Calculated Percentage</span>
                    <span className={`text-3xl font-extrabold ${isSafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {pct}%
                    </span>
                    <span className="text-[11px] text-slate-500 block">Target: {target}%</span>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Save Action */}
      <div className="flex justify-end pt-4">
        <button
          onClick={handleSaveAll}
          className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-sm shadow-lg shadow-emerald-600/30 transition hover:scale-105 active:scale-95"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Save Changes & View Analytics</span>
          <ArrowRight className="w-4 h-4 ml-1" />
        </button>
      </div>

    </div>
  );
};
