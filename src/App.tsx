import React from 'react';
import { AttendanceProvider, useAttendance } from './context/AttendanceContext';
import { Navbar } from './components/Navbar';
import { OverallGauge } from './components/Dashboard/OverallGauge';
import { SubjectCard } from './components/Dashboard/SubjectCard';
import { TrendChart } from './components/Dashboard/TrendChart';
import { AttendanceHeatmap } from './components/Dashboard/AttendanceHeatmap';
import { DailyLogger } from './components/Logging/DailyLogger';
import { DirectAttendanceSetup } from './components/Logging/DirectAttendanceSetup';
import { PredictionEngine } from './components/Prediction/PredictionEngine';
import { TimetableUpload } from './components/Onboarding/TimetableUpload';
import { SettingsModal } from './components/Settings/SettingsModal';
import { Calendar, Calculator, Plus, GraduationCap, SlidersHorizontal } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab, overallStats, allSubjectStats, records, settings, setSelectedDate } = useAttendance();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-brand-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12 space-y-8">
        
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fadeIn">
            
            <OverallGauge stats={overallStats} />

            {/* Quick Action Navigation Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => setActiveTab('direct-attendance')}
                className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between text-left group hover:border-emerald-500/50"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-emerald-300">Set Current Attendance</h4>
                    <p className="text-xs text-slate-400">Direct manual entry</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setActiveTab('logger')}
                className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between text-left group hover:border-brand-500/50"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-brand-300">Log Daily Attendance</h4>
                    <p className="text-xs text-slate-400">Mark today's classes</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setActiveTab('predictor')}
                className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between text-left group hover:border-brand-500/50"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-brand-300">Bunk & Prediction Tool</h4>
                    <p className="text-xs text-slate-400">Calculate skippable lectures</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setActiveTab('timetable')}
                className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between text-left group hover:border-brand-500/50"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-brand-300">Timetable & Subjects</h4>
                    <p className="text-xs text-slate-400">Upload or edit weekly slots</p>
                  </div>
                </div>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-extrabold text-white tracking-tight">Subject Breakdown</h3>
                  <p className="text-xs text-slate-400">Real-time attendance percentages and bunk calculations</p>
                </div>
              </div>

              {allSubjectStats.length === 0 ? (
                <div className="glass-panel p-10 rounded-2xl text-center border border-slate-800">
                  <p className="text-slate-400 mb-3">No subjects configured in your timetable.</p>
                  <button
                    onClick={() => setActiveTab('timetable')}
                    className="px-4 py-2 bg-brand-600 text-white font-bold rounded-xl text-xs"
                  >
                    Setup Timetable Now
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {allSubjectStats.map(stat => (
                    <SubjectCard
                      key={stat.subjectId}
                      stats={stat}
                      onSelectSubject={() => setActiveTab('predictor')}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TrendChart records={records} settings={settings} />
              <AttendanceHeatmap
                records={records}
                onSelectDate={(dateStr) => {
                  setSelectedDate(dateStr);
                  setActiveTab('logger');
                }}
              />
            </div>

          </div>
        )}

        {activeTab === 'direct-attendance' && <DirectAttendanceSetup />}

        {activeTab === 'logger' && <DailyLogger />}

        {activeTab === 'predictor' && <PredictionEngine />}

        {activeTab === 'timetable' && <TimetableUpload />}

        {activeTab === 'settings' && <SettingsModal />}

      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <GraduationCap className="w-4 h-4 text-brand-500" />
            <span className="font-bold text-slate-300">AttendIQ Smart Attendance Predictor</span>
          </div>
          <p>© 2026 AttendIQ. Designed for students to manage & optimize class attendance.</p>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <AttendanceProvider>
      <MainContent />
    </AttendanceProvider>
  );
}

export default App;
