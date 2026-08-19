import React, { createContext, useContext, useState, useEffect } from 'react';
import type {
  Subject,
  TimetableSlot,
  AttendanceRecord,
  SemesterSettings,
  AttendanceStatus,
  SubjectStats,
  OverallStats,
  SimulationResult
} from '../types/attendance';
import {
  formatDate,
  calculateSubjectStats,
  calculateOverallStats,
  simulateFutureAttendance
} from '../utils/calculator';
import { createSampleDataset } from '../utils/parser';

const STORAGE_KEY = 'attendiq_app_state_v1';

export type TabType = 'dashboard' | 'logger' | 'predictor' | 'direct-attendance' | 'timetable' | 'settings';

interface AttendanceContextType {
  subjects: Subject[];
  timetable: TimetableSlot[];
  records: AttendanceRecord[];
  settings: SemesterSettings;
  activeTab: TabType;
  selectedDate: string;
  theme: 'dark' | 'light';
  setActiveTab: (tab: TabType) => void;
  setSelectedDate: (date: string) => void;
  toggleTheme: () => void;
  
  // Attendance actions
  markAttendance: (subjectId: string, date: string, status: AttendanceStatus, notes?: string) => void;
  bulkMarkDate: (date: string, status: AttendanceStatus) => void;
  setDirectSubjectAttendance: (subjectId: string, attendedCount: number, totalHeldCount: number) => void;
  getRecordForDateAndSubject: (date: string, subjectId: string) => AttendanceRecord | undefined;
  
  // Subject & Timetable management
  addSubject: (subject: Omit<Subject, 'id'>) => void;
  updateSubject: (subject: Subject) => void;
  deleteSubject: (subjectId: string) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  updateTimetableSlot: (slot: TimetableSlot) => void;
  deleteTimetableSlot: (slotId: string) => void;
  setTimetableSetup: (subjects: Subject[], timetable: TimetableSlot[]) => void;
  
  // Settings & Utilities
  updateSettings: (newSettings: Partial<SemesterSettings>) => void;
  loadSampleData: () => void;
  clearData: () => void;
  exportData: () => void;
  importData: (jsonStr: string) => boolean;

  // Computed helper getters
  getSubjectStats: (subjectId: string) => SubjectStats | undefined;
  allSubjectStats: SubjectStats[];
  overallStats: OverallStats;
  getFutureSimulation: (futureRatePercent: number) => SimulationResult;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

export const AttendanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [settings, setSettings] = useState<SemesterSettings>({
    semesterStartDate: formatDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)),
    semesterEndDate: formatDate(new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)),
    globalTargetPercent: 75,
    holidays: [],
  });
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.subjects && parsed.subjects.length > 0) {
          setSubjects(parsed.subjects || []);
          setTimetable(parsed.timetable || []);
          setRecords(parsed.records || []);
          setSettings(parsed.settings || settings);
          if (parsed.theme) setTheme(parsed.theme);
        } else {
          const sample = createSampleDataset();
          setSubjects(sample.subjects);
          setTimetable(sample.timetable);
          setRecords(sample.records);
          setSettings(sample.settings);
        }
      } else {
        const sample = createSampleDataset();
        setSubjects(sample.subjects);
        setTimetable(sample.timetable);
        setRecords(sample.records);
        setSettings(sample.settings);
      }
    } catch (err) {
      console.error('Failed to load state from localStorage:', err);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ subjects, timetable, records, settings, theme })
      );
    } catch (err) {
      console.error('Failed to save state to localStorage:', err);
    }
  }, [subjects, timetable, records, settings, theme, isInitialized]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const markAttendance = (
    subjectId: string,
    date: string,
    status: AttendanceStatus,
    notes?: string
  ) => {
    setRecords(prev => {
      const existingIndex = prev.findIndex(r => r.subjectId === subjectId && r.date === date);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          status,
          notes: notes !== undefined ? notes : updated[existingIndex].notes,
        };
        return updated;
      } else {
        const newRecord: AttendanceRecord = {
          id: `rec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          subjectId,
          date,
          status,
          notes,
        };
        return [...prev, newRecord];
      }
    });
  };

  const bulkMarkDate = (date: string, status: AttendanceStatus) => {
    const dayOfWeekStr = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
    const scheduledSlots = timetable.filter(t => t.day === dayOfWeekStr);
    const subjectIds = Array.from(new Set(scheduledSlots.map(s => s.subjectId)));

    setRecords(prev => {
      let updated = [...prev];
      for (const subjId of subjectIds) {
        const existingIdx = updated.findIndex(r => r.subjectId === subjId && r.date === date);
        if (existingIdx >= 0) {
          updated[existingIdx] = { ...updated[existingIdx], status };
        } else {
          updated.push({
            id: `rec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
            subjectId: subjId,
            date,
            status,
          });
        }
      }
      return updated;
    });
  };

  /**
   * Directly sets/overrides attended count and total held count for a subject
   */
  const setDirectSubjectAttendance = (subjectId: string, attendedCount: number, totalHeldCount: number) => {
    const safeAttended = Math.max(0, Math.min(attendedCount, totalHeldCount));
    const safeAbsent = Math.max(0, totalHeldCount - safeAttended);

    setRecords(prev => {
      // Remove previous records for this subject
      const filtered = prev.filter(r => r.subjectId !== subjectId);
      const newRecords: AttendanceRecord[] = [];
      const baseDate = new Date();

      // Create synthetic records for attended
      for (let i = 0; i < safeAttended; i++) {
        const d = new Date(baseDate);
        d.setDate(d.getDate() - (safeAttended - i));
        newRecords.push({
          id: `direct_att_${subjectId}_${i}`,
          subjectId,
          date: formatDate(d),
          status: 'attended',
        });
      }

      // Create synthetic records for absent
      for (let i = 0; i < safeAbsent; i++) {
        const d = new Date(baseDate);
        d.setDate(d.getDate() - (safeAttended + safeAbsent - i));
        newRecords.push({
          id: `direct_abs_${subjectId}_${i}`,
          subjectId,
          date: formatDate(d),
          status: 'absent',
        });
      }

      return [...filtered, ...newRecords];
    });
  };

  const getRecordForDateAndSubject = (date: string, subjectId: string) => {
    return records.find(r => r.date === date && r.subjectId === subjectId);
  };

  const addSubject = (subjectData: Omit<Subject, 'id'>) => {
    const newSubj: Subject = {
      ...subjectData,
      id: `subj_${Date.now()}`,
    };
    setSubjects(prev => [...prev, newSubj]);
  };

  const updateSubject = (updatedSubj: Subject) => {
    setSubjects(prev => prev.map(s => (s.id === updatedSubj.id ? updatedSubj : s)));
  };

  const deleteSubject = (subjectId: string) => {
    setSubjects(prev => prev.filter(s => s.id !== subjectId));
    setTimetable(prev => prev.filter(t => t.subjectId !== subjectId));
    setRecords(prev => prev.filter(r => r.subjectId !== subjectId));
  };

  const addTimetableSlot = (slotData: Omit<TimetableSlot, 'id'>) => {
    const newSlot: TimetableSlot = {
      ...slotData,
      id: `slot_${Date.now()}`,
    };
    setTimetable(prev => [...prev, newSlot]);
  };

  const updateTimetableSlot = (updatedSlot: TimetableSlot) => {
    setTimetable(prev => prev.map(t => (t.id === updatedSlot.id ? updatedSlot : t)));
  };

  const deleteTimetableSlot = (slotId: string) => {
    setTimetable(prev => prev.filter(t => t.id !== slotId));
  };

  const setTimetableSetup = (newSubjects: Subject[], newTimetable: TimetableSlot[]) => {
    setSubjects(newSubjects);
    setTimetable(newTimetable);
  };

  const updateSettings = (newSettings: Partial<SemesterSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const loadSampleData = () => {
    const sample = createSampleDataset();
    setSubjects(sample.subjects);
    setTimetable(sample.timetable);
    setRecords(sample.records);
    setSettings(sample.settings);
  };

  const clearData = () => {
    setSubjects([]);
    setTimetable([]);
    setRecords([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const exportData = () => {
    const exportObj = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      subjects,
      timetable,
      records,
      settings,
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObj, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `attendiq_backup_${formatDate(new Date())}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importData = (jsonStr: string): boolean => {
    try {
      const data = JSON.parse(jsonStr);
      if (Array.isArray(data.subjects) && Array.isArray(data.timetable)) {
        setSubjects(data.subjects);
        setTimetable(data.timetable);
        if (Array.isArray(data.records)) setRecords(data.records);
        if (data.settings) setSettings(data.settings);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Import parse error:', e);
      return false;
    }
  };

  const allSubjectStats: SubjectStats[] = subjects.map(subj =>
    calculateSubjectStats(subj, timetable, records, settings)
  );

  const getSubjectStats = (subjectId: string) => {
    const subj = subjects.find(s => s.id === subjectId);
    if (!subj) return undefined;
    return calculateSubjectStats(subj, timetable, records, settings);
  };

  const overallStats = calculateOverallStats(subjects, timetable, records, settings);

  const getFutureSimulation = (futureRatePercent: number) => {
    return simulateFutureAttendance(subjects, timetable, records, settings, futureRatePercent);
  };

  return (
    <AttendanceContext.Provider
      value={{
        subjects,
        timetable,
        records,
        settings,
        activeTab,
        selectedDate,
        theme,
        setActiveTab,
        setSelectedDate,
        toggleTheme,
        markAttendance,
        bulkMarkDate,
        setDirectSubjectAttendance,
        getRecordForDateAndSubject,
        addSubject,
        updateSubject,
        deleteSubject,
        addTimetableSlot,
        updateTimetableSlot,
        deleteTimetableSlot,
        setTimetableSetup,
        updateSettings,
        loadSampleData,
        clearData,
        exportData,
        importData,
        getSubjectStats,
        allSubjectStats,
        overallStats,
        getFutureSimulation,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
};
