import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { parseTimetableFile } from '../../utils/parser';
import type { DayOfWeek } from '../../types/attendance';
import {
  UploadCloud,
  FileSpreadsheet,
  Plus,
  Trash2,
  CalendarDays,
  CheckCircle,
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const TimetableUpload: React.FC = () => {
  const {
    subjects,
    timetable,
    settings,
    addSubject,
    deleteSubject,
    addTimetableSlot,
    deleteTimetableSlot,
    setTimetableSetup,
    updateSettings,
    loadSampleData,
  } = useAttendance();

  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjColor, setNewSubjColor] = useState('#3b82f6');
  const [newSubjTarget] = useState(75);

  const [selectedSubjForSlot, setSelectedSubjForSlot] = useState('');
  const [selectedDayForSlot, setSelectedDayForSlot] = useState<DayOfWeek>('Monday');
  const [slotTime, setSlotTime] = useState('09:00 - 10:00');
  const [slotPeriods] = useState(1);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadStatus('Parsing file...');
    setUploadErrors([]);

    const result = await parseTimetableFile(file);

    if (result.subjects.length > 0) {
      setTimetableSetup(result.subjects, result.timetable);
      setUploadStatus(`Successfully parsed ${result.subjects.length} subjects and ${result.timetable.length} weekly slots!`);
    } else {
      setUploadStatus(null);
      setUploadErrors(result.errors.length > 0 ? result.errors : ['Could not extract valid timetable data from file.']);
    }
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjName.trim()) return;
    addSubject({
      name: newSubjName.trim(),
      color: newSubjColor,
      targetPercent: newSubjTarget,
    });
    setNewSubjName('');
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjForSlot) return;
    addTimetableSlot({
      subjectId: selectedSubjForSlot,
      day: selectedDayForSlot,
      timeSlot: slotTime,
      periodCount: slotPeriods,
    });
  };

  return (
    <div className="space-y-8">
      
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-white flex items-center space-x-2">
              <FileSpreadsheet className="w-6 h-6 text-brand-400" />
              <span>Upload Timetable File (Excel / CSV)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Upload your official timetable spreadsheet (`.xlsx`, `.xls`, or `.csv`). The parser will auto-detect your subjects and schedules.
            </p>
          </div>

          <button
            onClick={loadSampleData}
            className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 rounded-xl text-xs font-bold hover:bg-indigo-500/20 transition flex-shrink-0"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Load Demo Timetable</span>
          </button>
        </div>

        <label className="border-2 border-dashed border-slate-700 hover:border-brand-500/60 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer bg-slate-950/40 hover:bg-slate-900/60 transition group">
          <UploadCloud className="w-10 h-10 text-slate-500 group-hover:text-brand-400 mb-2 transition-colors" />
          <span className="text-sm font-semibold text-slate-300 group-hover:text-white">Click or drag & drop timetable spreadsheet here</span>
          <span className="text-xs text-slate-500 mt-1">Supports XLSX, XLS, CSV</span>
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        {uploadStatus && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{uploadStatus}</span>
          </div>
        )}

        {uploadErrors.length > 0 && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs space-y-1">
            {uploadErrors.map((err, i) => (
              <div key={i} className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center space-x-2">
          <CalendarDays className="w-5 h-5 text-brand-400" />
          <span>Semester Dates & Target Setup</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-slate-400 font-semibold block mb-1">Semester Start Date</label>
            <input
              type="date"
              value={settings.semesterStartDate}
              onChange={e => updateSettings({ semesterStartDate: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 font-semibold block mb-1">Semester End Date</label>
            <input
              type="date"
              value={settings.semesterEndDate}
              onChange={e => updateSettings({ semesterEndDate: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 font-semibold block mb-1">Global Target Attendance %</label>
            <input
              type="number"
              min="50"
              max="100"
              value={settings.globalTargetPercent}
              onChange={e => updateSettings({ globalTargetPercent: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white">Manage Subjects ({subjects.length})</h3>

          <form onSubmit={handleAddSubject} className="flex gap-2">
            <input
              type="text"
              placeholder="Subject Name (e.g. Physics)"
              value={newSubjName}
              onChange={e => setNewSubjName(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
            />
            <input
              type="color"
              value={newSubjColor}
              onChange={e => setNewSubjColor(e.target.value)}
              className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-700 cursor-pointer p-1"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {subjects.map(subj => (
              <div
                key={subj.id}
                className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: subj.color }} />
                  <span className="font-semibold text-white text-sm">{subj.name}</span>
                </div>
                <div className="flex items-center space-x-3 text-xs text-slate-400">
                  <span>Target: {subj.targetPercent}%</span>
                  <button
                    onClick={() => deleteSubject(subj.id)}
                    className="text-slate-500 hover:text-rose-400 transition"
                    title="Delete Subject"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white">Add Weekly Class Slot</h3>

          <form onSubmit={handleAddSlot} className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 font-semibold block mb-1">Select Subject</label>
              <select
                value={selectedSubjForSlot}
                onChange={e => setSelectedSubjForSlot(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
              >
                <option value="">-- Choose Subject --</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">Day of Week</label>
                <select
                  value={selectedDayForSlot}
                  onChange={e => setSelectedDayForSlot(e.target.value as DayOfWeek)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
                >
                  {DAYS.map(d => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-semibold block mb-1">Time Slot</label>
                <input
                  type="text"
                  placeholder="09:00 - 10:00"
                  value={slotTime}
                  onChange={e => setSlotTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!selectedSubjForSlot}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add Class to Timetable</span>
            </button>
          </form>
        </div>

      </div>

      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center space-x-2">
          <Clock className="w-5 h-5 text-brand-400" />
          <span>Weekly Timetable Schedule ({timetable.length} slots)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {DAYS.slice(0, 5).map(dayName => {
            const daySlots = timetable.filter(t => t.day === dayName);
            return (
              <div key={dayName} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="border-b border-slate-800 pb-1.5 flex items-center justify-between">
                  <span className="font-bold text-slate-200 text-xs">{dayName}</span>
                  <span className="text-[10px] text-slate-500">{daySlots.length} slots</span>
                </div>

                <div className="space-y-1.5">
                  {daySlots.map(slot => {
                    const subj = subjects.find(s => s.id === slot.subjectId);
                    return (
                      <div
                        key={slot.id}
                        className="bg-slate-900 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between group text-xs"
                      >
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: subj?.color || '#3b82f6' }} />
                            <span className="font-semibold text-slate-200 truncate max-w-[90px]">{subj?.name || 'Unknown'}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{slot.timeSlot}</span>
                        </div>

                        <button
                          onClick={() => deleteTimetableSlot(slot.id)}
                          className="text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
