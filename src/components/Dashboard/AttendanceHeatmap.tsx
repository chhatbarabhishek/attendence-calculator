import React from 'react';
import type { AttendanceRecord } from '../../types/attendance';
import { CalendarDays } from 'lucide-react';

interface AttendanceHeatmapProps {
  records: AttendanceRecord[];
  onSelectDate?: (dateStr: string) => void;
}

export const AttendanceHeatmap: React.FC<AttendanceHeatmapProps> = ({ records, onSelectDate }) => {
  const dateSummary = new Map<string, { attended: number; absent: number; cancelled: number }>();

  records.forEach(rec => {
    const existing = dateSummary.get(rec.date) || { attended: 0, absent: 0, cancelled: 0 };
    if (rec.status === 'attended') existing.attended++;
    else if (rec.status === 'absent') existing.absent++;
    else if (rec.status === 'cancelled') existing.cancelled++;
    dateSummary.set(rec.date, existing);
  });

  const daysGrid: { dateStr: string; dayNum: number; status: 'none' | 'perfect' | 'mixed' | 'absent' }[] = [];
  const today = new Date();

  for (let i = 34; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const summary = dateSummary.get(dateStr);

    let status: 'none' | 'perfect' | 'mixed' | 'absent' = 'none';
    if (summary) {
      if (summary.absent === 0 && summary.attended > 0) status = 'perfect';
      else if (summary.attended > 0 && summary.absent > 0) status = 'mixed';
      else if (summary.attended === 0 && summary.absent > 0) status = 'absent';
    }

    daysGrid.push({
      dateStr,
      dayNum: d.getDate(),
      status,
    });
  }

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <CalendarDays className="w-5 h-5 text-emerald-400" />
            <span>35-Day Attendance Heatmap</span>
          </h3>
          <p className="text-xs text-slate-400">Daily visual log activity over recent weeks</p>
        </div>
        
        <div className="flex items-center space-x-3 text-xs text-slate-400">
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 rounded bg-emerald-500/80 inline-block"></span>
            <span>All Attended</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 rounded bg-amber-500/80 inline-block"></span>
            <span>Mixed</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 rounded bg-rose-500/80 inline-block"></span>
            <span>Absent</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {daysGrid.map(item => {
          let bgClass = 'bg-slate-800/40 border-slate-800 text-slate-500';
          if (item.status === 'perfect') bgClass = 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold';
          else if (item.status === 'mixed') bgClass = 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold';
          else if (item.status === 'absent') bgClass = 'bg-rose-500/20 border-rose-500/40 text-rose-300 font-bold';

          return (
            <button
              key={item.dateStr}
              onClick={() => onSelectDate && onSelectDate(item.dateStr)}
              title={`${item.dateStr}: ${item.status}`}
              className={`h-10 rounded-lg border flex flex-col items-center justify-center transition-all hover:scale-105 ${bgClass}`}
            >
              <span className="text-xs">{item.dayNum}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
