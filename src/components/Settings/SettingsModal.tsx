import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { Settings as SettingsIcon, Download, Upload, RefreshCw, Moon, Sun, AlertTriangle } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const {
    subjects,
    settings,
    updateSettings,
    updateSubject,
    exportData,
    importData,
    loadSampleData,
    clearData,
    theme,
    toggleTheme,
  } = useAttendance();

  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const ok = importData(content);
        if (ok) {
          setImportStatus('Backup restored successfully!');
        } else {
          setImportStatus('Error: Invalid JSON backup file.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-brand-500/10 border border-brand-500/30 rounded-xl text-brand-400">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">Application Settings</h2>
            <p className="text-xs text-slate-400">Manage targets, backups, color themes, and application state</p>
          </div>
        </div>

        <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800 space-y-3">
          <h3 className="font-bold text-white text-base">Global Minimum Attendance Goal</h3>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="50"
              max="95"
              step="1"
              value={settings.globalTargetPercent}
              onChange={e => updateSettings({ globalTargetPercent: Number(e.target.value) })}
              className="flex-1 h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <span className="text-2xl font-extrabold text-brand-400 w-16 text-right">{settings.globalTargetPercent}%</span>
          </div>
          <p className="text-xs text-slate-400">
            Standard threshold is 75% for most colleges/universities.
          </p>
        </div>

        <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800 space-y-3">
          <h3 className="font-bold text-white text-base">Per-Subject Target Overrides</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {subjects.map(subj => (
              <div key={subj.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: subj.color }} />
                  <span className="font-semibold text-slate-200 text-xs">{subj.name}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={subj.targetPercent ?? settings.globalTargetPercent}
                    onChange={e => updateSubject({ ...subj, targetPercent: Number(e.target.value) })}
                    className="w-14 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-right text-white"
                  />
                  <span className="text-xs text-slate-400">%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800 space-y-4">
          <h3 className="font-bold text-white text-base">Data Backup & Sync</h3>
          
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={exportData}
              className="flex items-center space-x-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Export Backup (JSON)</span>
            </button>

            <label className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold cursor-pointer transition">
              <Upload className="w-4 h-4" />
              <span>Restore Backup</span>
              <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
            </label>

            <button
              onClick={toggleTheme}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-brand-400" />}
              <span>Toggle {theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
            </button>
          </div>

          {importStatus && (
            <p className="text-xs text-brand-400 font-semibold">{importStatus}</p>
          )}
        </div>

        <div className="bg-rose-950/20 p-5 rounded-xl border border-rose-500/20 space-y-3">
          <h3 className="font-bold text-rose-400 text-base flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <span>Reset & Sample Actions</span>
          </h3>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadSampleData}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 rounded-xl text-xs font-bold hover:bg-indigo-500/20 transition"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Load Preset Sample Data</span>
            </button>

            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to clear all subjects, timetable slots, and attendance logs?')) {
                  clearData();
                }
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-bold hover:bg-rose-500/20 transition"
            >
              <span>Clear All Local Data</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
