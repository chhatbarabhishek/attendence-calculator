export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export type AttendanceStatus = 'attended' | 'absent' | 'cancelled';

export interface TimetableSlot {
  id: string;
  subjectId: string;
  day: DayOfWeek;
  timeSlot: string; // e.g. "09:00 - 10:00"
  periodCount: number; // default 1
}

export interface Subject {
  id: string;
  name: string;
  code?: string;
  color: string;
  targetPercent?: number;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  notes?: string;
}

export interface SemesterSettings {
  semesterStartDate: string; // YYYY-MM-DD
  semesterEndDate: string; // YYYY-MM-DD
  globalTargetPercent: number; // default 75
  holidays: string[]; // YYYY-MM-DD array
}

export interface SubjectStats {
  subjectId: string;
  subjectName: string;
  color: string;
  targetPercent: number;
  attendedCount: number;
  absentCount: number;
  cancelledCount: number;
  totalClassesHeld: number;
  currentPercent: number;
  remainingLectures: number;
  maxSkippable: number;
  consecutiveNeeded: number;
  isSafe: boolean;
  isWarning: boolean;
  isCritical: boolean;
  statusText: string;
}

export interface OverallStats {
  totalAttended: number;
  totalHeld: number;
  overallPercent: number;
  globalTargetPercent: number;
  totalRemaining: number;
  maxSkippableOverall: number;
  consecutiveNeededOverall: number;
}

export interface SimulationResult {
  futureRatePercent: number;
  projectedOverallPercent: number;
  subjectProjections: {
    subjectId: string;
    subjectName: string;
    color: string;
    currentPercent: number;
    remainingLectures: number;
    projectedAttended: number;
    projectedTotal: number;
    projectedPercent: number;
    targetPercent: number;
    statusText: string;
  }[];
}

export interface AttendNResult {
  currentAttended: number;
  currentHeld: number;
  currentPercent: number;
  nAdded: number;
  newAttended: number;
  newHeld: number;
  newPercent: number;
  percentGain: number;
  targetPercent: number;
  isTargetMet: boolean;
  statusText: string;
}
