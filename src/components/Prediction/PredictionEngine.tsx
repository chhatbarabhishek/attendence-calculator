import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { calculateAttendNLecturesProjection } from '../../utils/calculator';
import { Calculator, Sparkles, Sliders, ShieldCheck, AlertTriangle, AlertCircle, HelpCircle, PlusCircle, ArrowRight } from 'lucide-react';

export const PredictionEngine: React.FC = () => {
  const { overallStats, allSubjectStats, getFutureSimulation, settings } = useAttendance();

  const [futureRate, setFutureRate] = useState<number>(80);
  const [attendCountInput, setAttendCountInput] = useState<number>(15);
  const [activeSubTab, setActiveSubTab] = useState<'bunk' | 'attendant' | 'simulator'>('attendant');

  const simulation = getFutureSimulation(futureRate);

  // Overall Attend N Lectures projection
  const overallAttendNProj = calculateAttendNLecturesProjection(
    overallStats.totalAttended,
    overallStats.totalHeld,
    attendCountInput,
    settings.globalTargetPercent
  );

  return (
    <div className="space-y-8">
      
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-brand-950/40">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-brand-500/10 border border-brand-500/30 rounded-2xl text-brand-400">
              <Calculator className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-2xl font-extrabold text-white tracking-tight">Prediction & Bunk Engine</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-500/20 text-brand-400 border border-brand-500/30">
                  Live Calculator
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Simulate future lecture attendance rates, bunk counts, or custom lecture & lab attendance targets.
              </p>
            </div>
          </div>

          {/* Sub-Tab Navigation Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-stretch lg:self-auto justify-center flex-wrap gap-1">
            <button
              onClick={() => setActiveSubTab('attendant')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeSubTab === 'attendant'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              <span>Attend N Lectures (e.g. 15)</span>
            </button>

            <button
              onClick={() => setActiveSubTab('bunk')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeSubTab === 'bunk'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Bunk-o-Meter</span>
            </button>

            <button
              onClick={() => setActiveSubTab('simulator')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeSubTab === 'simulator'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>What-If Simulator</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 1: ATTEND N LECTURES & LABS CALCULATOR */}
      {activeSubTab === 'attendant' && (
        <div className="space-y-6">
          
          {/* Main Input Control Panel */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <PlusCircle className="w-5 h-5 text-emerald-400" />
                  <span>Lecture & Lab Attendance Scenario Tool</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Calculate what your attendance percentage will become if you attend N upcoming lectures & labs.
                </p>
              </div>

              {/* Number Input Selector */}
              <div className="flex items-center space-x-2 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
                <label className="text-xs text-slate-300 font-semibold whitespace-nowrap">Classes to Attend:</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={attendCountInput}
                  onChange={e => setAttendCountInput(Math.max(1, Number(e.target.value) || 1))}
                  className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-center font-extrabold text-brand-400 text-base focus:outline-none focus:border-brand-500"
                />
                <span className="text-xs text-slate-400">lectures/labs</span>
              </div>
            </div>

            {/* Quick preset buttons */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400">Quick presets:</span>
              {[5, 10, 15, 20, 25, 30].map(val => (
                <button
                  key={val}
                  onClick={() => setAttendCountInput(val)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition ${
                    attendCountInput === val
                      ? 'bg-brand-600 text-white border-brand-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  +{val} classes
                </button>
              ))}
            </div>

            {/* Overall Projection Result Card */}
            <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <span className="text-xs text-slate-400 block">Current %</span>
                    <span className="text-2xl font-extrabold text-slate-300">{overallAttendNProj.currentPercent}%</span>
                    <span className="text-[10px] text-slate-500 block">({overallAttendNProj.currentAttended}/{overallAttendNProj.currentHeld})</span>
                  </div>

                  <ArrowRight className="w-5 h-5 text-brand-400 flex-shrink-0" />

                  <div className="text-center">
                    <span className="text-xs text-slate-400 block">New % (+{attendCountInput} classes)</span>
                    <span className={`text-3xl font-extrabold ${overallAttendNProj.isTargetMet ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {overallAttendNProj.newPercent}%
                    </span>
                    <span className="text-[10px] text-slate-400 block">({overallAttendNProj.newAttended}/{overallAttendNProj.newHeld})</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400">Total Percentage Gain</span>
                  <p className="text-2xl font-extrabold text-emerald-400">+{overallAttendNProj.percentGain}%</p>
                </div>
              </div>

              {/* Dynamic Advice Statement */}
              <div className={`p-4 rounded-xl border flex items-start space-x-3 ${
                overallAttendNProj.isTargetMet
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}>
                <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-medium leading-relaxed">
                  {overallAttendNProj.statusText}
                </p>
              </div>
            </div>
          </div>

          {/* Subject-Wise Impact Breakdown for Attending N Lectures */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-white">Subject-Wise Impact if Attending +{attendCountInput} Classes</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allSubjectStats.map(stat => {
                const subNProj = calculateAttendNLecturesProjection(
                  stat.attendedCount,
                  stat.totalClassesHeld,
                  attendCountInput,
                  stat.targetPercent
                );

                return (
                  <div key={stat.subjectId} className="glass-card rounded-xl p-5 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: stat.color }} />
                        <h4 className="font-bold text-white text-base">{stat.subjectName}</h4>
                      </div>

                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        subNProj.isTargetMet
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}>
                        {subNProj.newPercent}% (+{subNProj.percentGain}%)
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                      <span>Before: <strong className="text-slate-200">{subNProj.currentPercent}%</strong> ({stat.attendedCount}/{stat.totalClassesHeld})</span>
                      <ArrowRight className="w-3.5 h-3.5 text-brand-400" />
                      <span>After: <strong className="text-emerald-400">{subNProj.newPercent}%</strong> ({subNProj.newAttended}/{subNProj.newHeld})</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{subNProj.statusText}</p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* VIEW 2: BUNK-O-METER & RECOVERY CALCULATOR */}
      {activeSubTab === 'bunk' && (
        <div className="space-y-6">
          
          <div className="glass-card rounded-2xl p-6 border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-brand-400" />
                <span>Semester Bunk Summary</span>
              </h3>
              <span className="text-xs text-slate-400">Target Goal: <strong className="text-emerald-400">{settings.globalTargetPercent}%</strong></span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Safe Bunks Available</span>
                  <p className="text-3xl font-extrabold text-emerald-400 mt-1">
                    {overallStats.maxSkippableOverall} <span className="text-sm text-slate-400 font-normal">classes overall</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    You can miss this many classes in total and still maintain {settings.globalTargetPercent}%.
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Consecutive Recovery Needed</span>
                  <p className={`text-3xl font-extrabold mt-1 ${overallStats.consecutiveNeededOverall > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                    {overallStats.consecutiveNeededOverall} <span className="text-sm text-slate-400 font-normal">classes in a row</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {overallStats.consecutiveNeededOverall > 0
                      ? `Must attend these next classes without missing to reach ${settings.globalTargetPercent}%.`
                      : `You are currently above your target percentage!`}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 flex-shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
              </div>

            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {allSubjectStats.map(stat => {
              let borderClass = 'border-slate-800 hover:border-slate-700';
              let badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
              let badgeIcon = <ShieldCheck className="w-4 h-4" />;
              let badgeLabel = 'Safe';

              if (stat.isWarning) {
                badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
                badgeIcon = <AlertTriangle className="w-4 h-4" />;
                badgeLabel = 'Warning';
              } else if (!stat.isSafe) {
                borderClass = 'border-rose-500/30 hover:border-rose-500/50';
                badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
                badgeIcon = <AlertCircle className="w-4 h-4" />;
                badgeLabel = 'Critical';
              }

              return (
                <div key={stat.subjectId} className={`glass-panel rounded-2xl p-6 border ${borderClass} space-y-4`}>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: stat.color }} />
                      <h4 className="font-bold text-white text-lg">{stat.subjectName}</h4>
                    </div>
                    <div className={`flex items-center space-x-1 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${badgeColor}`}>
                      {badgeIcon}
                      <span>{badgeLabel}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-center">
                    <div>
                      <span className="text-[11px] text-slate-400">Current %</span>
                      <p className="text-lg font-bold text-white">{stat.currentPercent}%</p>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400">Held / Attended</span>
                      <p className="text-lg font-bold text-slate-300">{stat.attendedCount} / {stat.totalClassesHeld}</p>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400">Remaining</span>
                      <p className="text-lg font-bold text-brand-400">{stat.remainingLectures}</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-start space-x-2 text-sm text-slate-200 font-medium leading-relaxed">
                      <Sparkles className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                      <p>{stat.statusText}</p>
                    </div>

                    <details className="text-xs text-slate-400 cursor-pointer pt-2 border-t border-slate-800">
                      <summary className="hover:text-slate-200 transition font-medium flex items-center space-x-1">
                        <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span>How is this calculated?</span>
                      </summary>
                      <div className="mt-2 pl-4 border-l-2 border-brand-500/40 text-[11px] space-y-1 font-mono text-slate-300">
                        <p>Skipped formula: x ≤ TotalHeld + Remaining - (Attended × 100 / Target)</p>
                        <p>Recovery formula: y = ⌈(Target × TotalHeld - 100 × Attended) / (100 - Target)⌉</p>
                      </div>
                    </details>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: WHAT-IF FUTURE ATTENDANCE RATE SIMULATOR */}
      {activeSubTab === 'simulator' && (
        <div className="space-y-6">
          
          <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Sliders className="w-5 h-5 text-brand-400" />
                  <span>Future Attendance Rate Simulation</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Move the slider to predict your final semester percentage if you attend X% of remaining lectures.
                </p>
              </div>

              <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 text-right">
                <span className="text-xs text-slate-400">Projected Overall</span>
                <p className={`text-2xl font-extrabold ${simulation.projectedOverallPercent >= settings.globalTargetPercent ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {simulation.projectedOverallPercent}%
                </p>
              </div>
            </div>

            <div className="bg-slate-950/80 p-6 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300 font-semibold">Planned Future Attendance Rate:</span>
                <span className="text-2xl font-extrabold text-brand-400">{futureRate}%</span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={futureRate}
                onChange={e => setFutureRate(Number(e.target.value))}
                className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />

              <div className="flex justify-between text-[11px] text-slate-500 font-semibold px-1">
                <span>0% (Skip All)</span>
                <span>25%</span>
                <span>50%</span>
                <span>75% (Target)</span>
                <span>100% (Perfect)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {simulation.subjectProjections.map(proj => {
              const isTargetMet = proj.projectedPercent >= proj.targetPercent;
              return (
                <div key={proj.subjectId} className="glass-card rounded-xl p-5 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: proj.color }} />
                      <h4 className="font-bold text-white text-base">{proj.subjectName}</h4>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      isTargetMet
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    }`}>
                      {proj.projectedPercent}% projected
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Current: <strong className="text-slate-200">{proj.currentPercent}%</strong></span>
                    <span>Remaining Lectures: <strong className="text-brand-400">{proj.remainingLectures}</strong></span>
                    <span>Projected Attended: <strong className="text-slate-200">{proj.projectedAttended} / {proj.projectedTotal}</strong></span>
                  </div>

                  <div className="relative pt-1">
                    <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${isTargetMet ? 'bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${Math.min(100, proj.projectedPercent)}%` }}
                      />
                    </div>
                    <div
                      className="absolute top-1 bottom-0 w-0.5 bg-white z-10"
                      style={{ left: `${Math.min(100, proj.targetPercent)}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-300 italic">{proj.statusText}</p>
                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
};
