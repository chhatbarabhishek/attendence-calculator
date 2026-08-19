import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import type { AttendanceRecord, SemesterSettings } from '../../types/attendance';
import { TrendingUp } from 'lucide-react';

interface TrendChartProps {
  records: AttendanceRecord[];
  settings: SemesterSettings;
}

export const TrendChart: React.FC<TrendChartProps> = ({ records, settings }) => {
  const sortedRecords = [...records].sort((a, b) => a.date.localeCompare(b.date));

  let runningAttended = 0;
  let runningHeld = 0;

  const chartData: { date: string; displayDate: string; overallPercent: number }[] = [];

  sortedRecords.forEach(rec => {
    if (rec.status === 'attended') {
      runningAttended++;
      runningHeld++;
    } else if (rec.status === 'absent') {
      runningHeld++;
    }

    if (runningHeld > 0) {
      const pct = Math.round((runningAttended / runningHeld) * 1000) / 10;
      const displayDate = new Date(rec.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      const last = chartData[chartData.length - 1];
      if (last && last.date === rec.date) {
        last.overallPercent = pct;
      } else {
        chartData.push({
          date: rec.date,
          displayDate,
          overallPercent: pct,
        });
      }
    }
  });

  if (chartData.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 min-h-[300px]">
        <TrendingUp className="w-8 h-8 text-slate-600 mb-2" />
        <p>No historical attendance records logged yet.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-brand-400" />
            <span>Attendance Trend Over Time</span>
          </h3>
          <p className="text-xs text-slate-400">Cumulative percentage evolution across the semester</p>
        </div>
        <div className="flex items-center space-x-2 text-xs">
          <span className="w-3 h-0.5 bg-brand-400 inline-block"></span>
          <span className="text-slate-300">Overall %</span>
          <span className="w-3 h-0.5 bg-rose-400 border-t border-dashed inline-block ml-2"></span>
          <span className="text-slate-400">Target ({settings.globalTargetPercent}%)</span>
        </div>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
            <XAxis dataKey="displayDate" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '12px',
              }}
              formatter={(value: any) => [`${value}%`, 'Attendance']}
            />
            <ReferenceLine
              y={settings.globalTargetPercent}
              stroke="#f43f5e"
              strokeDasharray="4 4"
              label={{
                value: `Target ${settings.globalTargetPercent}%`,
                fill: '#f43f5e',
                fontSize: 10,
                position: 'insideTopRight',
              }}
            />
            <Line
              type="monotone"
              dataKey="overallPercent"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: '#3b82f6', r: 3 }}
              activeDot={{ r: 6, stroke: '#60a5fa', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
