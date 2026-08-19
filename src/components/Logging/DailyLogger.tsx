import React from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { formatDate, getDayOfWeek } from '../../utils/calculator';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Slash,
  Clock,
  BookOpen
} from 'lucide-react';

export const DailyLogger: React.FC = () => {
  const {
    subjects,
    timetable,
    selectedDate,
    setSelectedDate,
    markAttendance,
    bulkMarkDate,
    getRecordForDateAndSubject,
    getSubjectStats,
  } = useAttendance();

  const selectedDateObj = new Date(selectedDate);
  const dayName = getDayOfWeek(selectedDate);
  const todayStr = formatDate(new Date());
  const isToday = selectedDate === todayStr;

  const scheduledSlots = timetable.filter(slot => slot.day === dayName);

  const subjectSlotMap = new Map<string, typeof scheduledSlots>();
  scheduledSlots.forEach(slot => {
    const list = subjectSlotMap.get(slot.subjectId) || [];
    list.push(slot);
    subjectSlotMap.set(slot.subjectId, list);
  });

  const changeDateByDays = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(formatDate(d));
  };

  return (
    <div className="space-y-6">
      
      <div className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-brand-500/10 border border-brand-500/30 rounded-xl text-brand-400">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                {selectedDateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
              </h2>
              {isToday && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Today
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              {scheduledSlots.length} class period{scheduledSlots.length !== 1 ? 's' : ''} scheduled on {dayName}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto justify-between md:justify-end">
          <button
            onClick={() => changeDateByDays(-1)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title="Previous Day"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={e => e.target.value && setSelectedDate(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-brand-500"
          />

          <button
            onClick={() => changeDateByDays(1)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title="Next Day"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {!isToday && (
            <button
              onClick={() => setSelectedDate(todayStr)}
              className="px-3 py-1.5 bg-brand-500/10 text-brand-400 border border-brand-500/30 rounded-xl text-xs font-semibold hover:bg-brand-500/20 transition"
            >
              Jump to Today
            </button>
          )}
        </div>
      </div>

      {scheduledSlots.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick Bulk Actions</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => bulkMarkDate(selectedDate, 'attended')}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold hover:bg-emerald-500/20 transition"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark All Attended</span>
            </button>
            <button
              onClick={() => bulkMarkDate(selectedDate, 'absent')}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs font-semibold hover:bg-rose-500/20 transition"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Mark All Absent</span>
            </button>
          </div>
        </div>
      )}

      {scheduledSlots.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No Classes Scheduled for {dayName}</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            You don't have any classes set up in your timetable for {dayName}. You can edit your timetable in the Timetable tab.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {Array.from(subjectSlotMap.entries()).map(([subjectId, slots]) => {
            const subject = subjects.find(s => s.id === subjectId);
            if (!subject) return null;

            const stats = getSubjectStats(subjectId);
            const record = getRecordForDateAndSubject(selectedDate, subjectId);
            const currentStatus = record?.status;

            return (
              <div
                key={subjectId}
                className="glass-card rounded-2xl p-5 border border-slate-800 hover:border-slate-700 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start space-x-3">
                    <div
                      className="w-4 h-4 rounded-full mt-1 flex-shrink-0"
                      style={{ backgroundColor: subject.color }}
                    />
                    <div>
                      <h4 className="font-bold text-white text-lg tracking-tight">{subject.name}</h4>
                      <div className="flex items-center space-x-3 text-xs text-slate-400 mt-0.5">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{slots.map(s => s.timeSlot).join(', ')}</span>
                        </span>
                        <span>•</span>
                        <span>
                          Current: <strong className="text-slate-200">{stats?.currentPercent ?? 100}%</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => markAttendance(subjectId, selectedDate, 'attended')}
                      className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        currentStatus === 'attended'
                          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 scale-105'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-emerald-300'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Attended</span>
                    </button>

                    <button
                      onClick={() => markAttendance(subjectId, selectedDate, 'absent')}
                      className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        currentStatus === 'absent'
                          ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 scale-105'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-rose-300'
                      }`}
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Absent</span>
                    </button>

                    <button
                      onClick={() => markAttendance(subjectId, selectedDate, 'cancelled')}
                      title="No class held - does not affect percentage"
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        currentStatus === 'cancelled'
                          ? 'bg-slate-600 text-white shadow-lg scale-105'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      <Slash className="w-3.5 h-3.5" />
                      <span>Cancelled</span>
                    </button>
                  </div>
                </div>

                {currentStatus && (
                  <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Logged as:{' '}
                      <span className={`font-bold capitalize ${
                        currentStatus === 'attended' ? 'text-emerald-400' :
                        currentStatus === 'absent' ? 'text-rose-400' : 'text-slate-400'
                      }`}>
                        {currentStatus}
                      </span>
                    </span>
                    {stats?.statusText && (
                      <span className="text-slate-400 text-[11px] italic">{stats.statusText}</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
