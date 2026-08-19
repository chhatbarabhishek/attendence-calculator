import * as XLSX from 'xlsx';
import type { Subject, TimetableSlot, AttendanceRecord, SemesterSettings, DayOfWeek } from '../types/attendance';
import { formatDate } from './calculator';

export interface ParsedTimetableResult {
  subjects: Subject[];
  timetable: TimetableSlot[];
  errors: string[];
}

const DEFAULT_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#6366f1', // indigo
];

const VALID_DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/**
 * Parses Excel / CSV files for timetable schedules
 */
export async function parseTimetableFile(file: File): Promise<ParsedTimetableResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);

        if (!jsonRows || jsonRows.length === 0) {
          resolve({ subjects: [], timetable: [], errors: ['File contains no readable rows.'] });
          return;
        }

        const subjectsMap = new Map<string, Subject>();
        const timetable: TimetableSlot[] = [];
        const errors: string[] = [];

        jsonRows.forEach((row, index) => {
          let subjectName = '';
          let dayNameStr = '';
          let timeSlot = '09:00 - 10:00';
          let periodCount = 1;

          for (const key of Object.keys(row)) {
            const lowerKey = key.toLowerCase().trim();
            const val = String(row[key] || '').trim();

            if (lowerKey.includes('subject') || lowerKey.includes('course') || lowerKey.includes('name')) {
              subjectName = val;
            } else if (lowerKey.includes('day') || lowerKey.includes('weekday')) {
              dayNameStr = val;
            } else if (lowerKey.includes('time') || lowerKey.includes('slot')) {
              timeSlot = val;
            } else if (lowerKey.includes('period') || lowerKey.includes('count') || lowerKey.includes('hours')) {
              const p = parseInt(val, 10);
              if (!isNaN(p) && p > 0) periodCount = p;
            }
          }

          if (!subjectName) {
            const vals = Object.values(row);
            if (vals.length > 0) subjectName = String(vals[0]).trim();
          }

          if (!subjectName) {
            errors.push(`Row ${index + 1}: Missing subject name.`);
            return;
          }

          let matchedDay: DayOfWeek | null = null;
          if (dayNameStr) {
            const found = VALID_DAYS.find(d => d.toLowerCase().startsWith(dayNameStr.toLowerCase().substring(0, 3)));
            if (found) matchedDay = found;
          }

          if (!matchedDay) {
            matchedDay = VALID_DAYS[index % 5];
          }

          const normalizedSubjectKey = subjectName.toLowerCase();
          let subject = subjectsMap.get(normalizedSubjectKey);
          if (!subject) {
            const colorIndex = subjectsMap.size % DEFAULT_COLORS.length;
            subject = {
              id: `subj_${Date.now()}_${subjectsMap.size}`,
              name: subjectName,
              color: DEFAULT_COLORS[colorIndex],
              targetPercent: 75,
            };
            subjectsMap.set(normalizedSubjectKey, subject);
          }

          timetable.push({
            id: `slot_${Date.now()}_${index}`,
            subjectId: subject.id,
            day: matchedDay,
            timeSlot: timeSlot || '09:00 - 10:00',
            periodCount,
          });
        });

        resolve({
          subjects: Array.from(subjectsMap.values()),
          timetable,
          errors,
        });
      } catch (err: any) {
        resolve({ subjects: [], timetable: [], errors: [`Failed to parse file: ${err.message}`] });
      }
    };

    reader.onerror = () => {
      resolve({ subjects: [], timetable: [], errors: ['File reading error occurred.'] });
    };

    reader.readAsArrayBuffer(file);
  });
}

/**
 * Creates realistic sample data for instant demonstration & evaluation
 */
export function createSampleDataset(): {
  subjects: Subject[];
  timetable: TimetableSlot[];
  records: AttendanceRecord[];
  settings: SemesterSettings;
} {
  const subjects: Subject[] = [
    { id: 'subj_math', name: 'Mathematics & Calculus', color: '#3b82f6', targetPercent: 75 },
    { id: 'subj_phys', name: 'Physics II', color: '#10b981', targetPercent: 75 },
    { id: 'subj_cs', name: 'Data Structures & Algorithms', color: '#8b5cf6', targetPercent: 80 },
    { id: 'subj_chem', name: 'Chemistry', color: '#f59e0b', targetPercent: 75 },
    { id: 'subj_eng', name: 'Technical English', color: '#ec4899', targetPercent: 75 },
  ];

  const timetable: TimetableSlot[] = [
    { id: 't1', subjectId: 'subj_math', day: 'Monday', timeSlot: '09:00 - 10:00', periodCount: 1 },
    { id: 't2', subjectId: 'subj_cs', day: 'Monday', timeSlot: '10:15 - 11:15', periodCount: 1 },
    { id: 't3', subjectId: 'subj_phys', day: 'Monday', timeSlot: '11:30 - 12:30', periodCount: 1 },
    { id: 't4', subjectId: 'subj_chem', day: 'Tuesday', timeSlot: '09:00 - 10:00', periodCount: 1 },
    { id: 't5', subjectId: 'subj_math', day: 'Tuesday', timeSlot: '10:15 - 11:15', periodCount: 1 },
    { id: 't6', subjectId: 'subj_eng', day: 'Tuesday', timeSlot: '11:30 - 12:30', periodCount: 1 },
    { id: 't7', subjectId: 'subj_cs', day: 'Wednesday', timeSlot: '09:00 - 11:00', periodCount: 2 },
    { id: 't8', subjectId: 'subj_phys', day: 'Wednesday', timeSlot: '11:30 - 12:30', periodCount: 1 },
    { id: 't9', subjectId: 'subj_math', day: 'Thursday', timeSlot: '09:00 - 10:00', periodCount: 1 },
    { id: 't10', subjectId: 'subj_chem', day: 'Thursday', timeSlot: '10:15 - 12:15', periodCount: 2 },
    { id: 't11', subjectId: 'subj_phys', day: 'Friday', timeSlot: '09:00 - 10:00', periodCount: 1 },
    { id: 't12', subjectId: 'subj_cs', day: 'Friday', timeSlot: '10:15 - 11:15', periodCount: 1 },
    { id: 't13', subjectId: 'subj_eng', day: 'Friday', timeSlot: '11:30 - 12:30', periodCount: 1 },
  ];

  const today = new Date();
  const startDate = new Date();
  startDate.setDate(today.getDate() - 30);
  const endDate = new Date();
  endDate.setDate(today.getDate() + 60);

  const settings: SemesterSettings = {
    semesterStartDate: formatDate(startDate),
    semesterEndDate: formatDate(endDate),
    globalTargetPercent: 75,
    holidays: [],
  };

  const records: AttendanceRecord[] = [];
  const curr = new Date(startDate);
  let recordCounter = 1;

  while (curr <= today) {
    const dateStr = formatDate(curr);
    const dayName = VALID_DAYS[curr.getDay()];
    const daySlots = timetable.filter(t => t.day === dayName);

    for (const slot of daySlots) {
      for (let p = 0; p < slot.periodCount; p++) {
        const rand = Math.random();
        let status: 'attended' | 'absent' | 'cancelled' = 'attended';
        if (slot.subjectId === 'subj_chem') {
          if (rand < 0.35) status = 'absent';
          else if (rand < 0.45) status = 'cancelled';
        } else {
          if (rand < 0.15) status = 'absent';
          else if (rand < 0.20) status = 'cancelled';
        }

        records.push({
          id: `rec_${recordCounter++}`,
          subjectId: slot.subjectId,
          date: dateStr,
          status,
        });
      }
    }
    curr.setDate(curr.getDate() + 1);
  }

  return { subjects, timetable, records, settings };
}
