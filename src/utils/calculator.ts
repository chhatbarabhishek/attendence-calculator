import type {
  Subject,
  TimetableSlot,
  AttendanceRecord,
  SemesterSettings,
  SubjectStats,
  OverallStats,
  SimulationResult,
  AttendNResult,
  DayOfWeek
} from '../types/attendance';

const DAYS_OF_WEEK: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Converts a JS Date object to YYYY-MM-DD string
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Gets day of week name from YYYY-MM-DD string
 */
export function getDayOfWeek(dateStr: string): DayOfWeek {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return DAYS_OF_WEEK[date.getDay()];
}

/**
 * Calculates remaining lectures count for a specific subject between startFromDate and semesterEndDate
 */
export function calculateRemainingLectures(
  subjectId: string,
  timetable: TimetableSlot[],
  settings: SemesterSettings,
  startFromDateStr: string = formatDate(new Date())
): number {
  const startDate = new Date(startFromDateStr);
  const endDate = new Date(settings.semesterEndDate);
  
  if (startDate > endDate) return 0;

  const holidaysSet = new Set(settings.holidays || []);
  let remainingCount = 0;

  const subjectSlots = timetable.filter(s => s.subjectId === subjectId);
  if (subjectSlots.length === 0) return 0;

  const curr = new Date(startDate);
  while (curr <= endDate) {
    const currStr = formatDate(curr);
    if (!holidaysSet.has(currStr)) {
      const dayName = DAYS_OF_WEEK[curr.getDay()];
      const slotsForDay = subjectSlots.filter(s => s.day === dayName);
      for (const slot of slotsForDay) {
        remainingCount += slot.periodCount || 1;
      }
    }
    curr.setDate(curr.getDate() + 1);
  }

  return remainingCount;
}

/**
 * Computes individual subject statistics and bunk/recovery recommendations
 */
export function calculateSubjectStats(
  subject: Subject,
  timetable: TimetableSlot[],
  records: AttendanceRecord[],
  settings: SemesterSettings
): SubjectStats {
  const targetPercent = subject.targetPercent ?? settings.globalTargetPercent;
  const subjectRecords = records.filter(r => r.subjectId === subject.id);

  let attendedCount = 0;
  let absentCount = 0;
  let cancelledCount = 0;

  for (const rec of subjectRecords) {
    if (rec.status === 'attended') attendedCount++;
    else if (rec.status === 'absent') absentCount++;
    else if (rec.status === 'cancelled') cancelledCount++;
  }

  const totalClassesHeld = attendedCount + absentCount;
  const currentPercent = totalClassesHeld > 0 ? (attendedCount / totalClassesHeld) * 100 : 100;

  const remainingLectures = calculateRemainingLectures(
    subject.id,
    timetable,
    settings,
    formatDate(new Date())
  );

  let maxSkippable = 0;
  if (targetPercent > 0) {
    const rawSkippable = Math.floor(
      totalClassesHeld + remainingLectures - (attendedCount * 100) / targetPercent
    );
    maxSkippable = Math.max(0, Math.min(remainingLectures, rawSkippable));
  }

  let consecutiveNeeded = 0;
  if (targetPercent < 100) {
    const numerator = targetPercent * totalClassesHeld - 100 * attendedCount;
    if (numerator > 0) {
      consecutiveNeeded = Math.ceil(numerator / (100 - targetPercent));
    }
  } else if (targetPercent === 100 && totalClassesHeld > attendedCount) {
    consecutiveNeeded = 999;
  }

  const isSafe = currentPercent >= targetPercent;
  const isWarning = currentPercent < targetPercent && currentPercent >= targetPercent - 5;
  const isCritical = currentPercent < targetPercent - 5;

  let statusText = '';
  if (totalClassesHeld === 0) {
    statusText = `No classes held yet. ${remainingLectures} remaining in semester.`;
  } else if (isSafe) {
    if (maxSkippable > 0) {
      statusText = `You can skip up to ${maxSkippable} more class${maxSkippable > 1 ? 'es' : ''} and stay at ${targetPercent}%.`;
    } else {
      statusText = `On target (${targetPercent}%). Cannot skip any remaining classes.`;
    }
  } else {
    if (consecutiveNeeded <= remainingLectures) {
      statusText = `Attend next ${consecutiveNeeded} class${consecutiveNeeded > 1 ? 'es' : ''} in a row to reach ${targetPercent}%.`;
    } else {
      const maxReachable = Math.round(
        ((attendedCount + remainingLectures) / (totalClassesHeld + remainingLectures)) * 100
      );
      statusText = `Critical: Even with 100% attendance in ${remainingLectures} remaining classes, max reachable is ${maxReachable}%.`;
    }
  }

  return {
    subjectId: subject.id,
    subjectName: subject.name,
    color: subject.color,
    targetPercent,
    attendedCount,
    absentCount,
    cancelledCount,
    totalClassesHeld,
    currentPercent: Math.round(currentPercent * 10) / 10,
    remainingLectures,
    maxSkippable,
    consecutiveNeeded,
    isSafe,
    isWarning,
    isCritical,
    statusText,
  };
}

/**
 * Calculates overall attendance statistics across all subjects
 */
export function calculateOverallStats(
  subjects: Subject[],
  timetable: TimetableSlot[],
  records: AttendanceRecord[],
  settings: SemesterSettings
): OverallStats {
  let totalAttended = 0;
  let totalHeld = 0;

  for (const subject of subjects) {
    const subStats = calculateSubjectStats(subject, timetable, records, settings);
    totalAttended += subStats.attendedCount;
    totalHeld += subStats.totalClassesHeld;
  }

  const overallPercent = totalHeld > 0 ? (totalAttended / totalHeld) * 100 : 100;

  let totalRemaining = 0;
  for (const subject of subjects) {
    totalRemaining += calculateRemainingLectures(subject.id, timetable, settings);
  }

  const globalTarget = settings.globalTargetPercent;
  let maxSkippableOverall = 0;
  if (globalTarget > 0) {
    const raw = Math.floor(totalHeld + totalRemaining - (totalAttended * 100) / globalTarget);
    maxSkippableOverall = Math.max(0, Math.min(totalRemaining, raw));
  }

  let consecutiveNeededOverall = 0;
  if (globalTarget < 100) {
    const num = globalTarget * totalHeld - 100 * totalAttended;
    if (num > 0) {
      consecutiveNeededOverall = Math.ceil(num / (100 - globalTarget));
    }
  }

  return {
    totalAttended,
    totalHeld,
    overallPercent: Math.round(overallPercent * 10) / 10,
    globalTargetPercent: globalTarget,
    totalRemaining,
    maxSkippableOverall,
    consecutiveNeededOverall,
  };
}

/**
 * Calculates projected attendance when attending N additional lectures/labs
 */
export function calculateAttendNLecturesProjection(
  currentAttended: number,
  currentHeld: number,
  nAdded: number,
  targetPercent: number = 75
): AttendNResult {
  const currentPercent = currentHeld > 0 ? Math.round((currentAttended / currentHeld) * 1000) / 10 : 100;
  const newAttended = currentAttended + nAdded;
  const newHeld = currentHeld + nAdded;
  const newPercent = newHeld > 0 ? Math.round((newAttended / newHeld) * 1000) / 10 : 100;
  const percentGain = Math.round((newPercent - currentPercent) * 10) / 10;
  const isTargetMet = newPercent >= targetPercent;

  let statusText = '';
  if (currentHeld === 0) {
    statusText = `Attending ${nAdded} lectures will set your initial attendance to 100%.`;
  } else if (isTargetMet) {
    statusText = `Attending the next ${nAdded} lectures & labs will boost your attendance from ${currentPercent}% to ${newPercent}% (+${percentGain}%), reaching your ${targetPercent}% goal!`;
  } else {
    const diff = Math.round((targetPercent - newPercent) * 10) / 10;
    statusText = `Attending the next ${nAdded} lectures & labs will increase your attendance from ${currentPercent}% to ${newPercent}% (+${percentGain}%), but you will still be ${diff}% short of your ${targetPercent}% goal.`;
  }

  return {
    currentAttended,
    currentHeld,
    currentPercent,
    nAdded,
    newAttended,
    newHeld,
    newPercent,
    percentGain,
    targetPercent,
    isTargetMet,
    statusText,
  };
}

/**
 * Simulates future attendance rate projection
 */
export function simulateFutureAttendance(
  subjects: Subject[],
  timetable: TimetableSlot[],
  records: AttendanceRecord[],
  settings: SemesterSettings,
  futureRatePercent: number
): SimulationResult {
  let totalCurrentAttended = 0;
  let totalCurrentHeld = 0;
  let totalFutureAttended = 0;
  let totalFutureClasses = 0;

  const subjectProjections = subjects.map(subject => {
    const subStats = calculateSubjectStats(subject, timetable, records, settings);
    const futureAttended = Math.round((subStats.remainingLectures * futureRatePercent) / 100);
    const projectedAttended = subStats.attendedCount + futureAttended;
    const projectedTotal = subStats.totalClassesHeld + subStats.remainingLectures;
    const projectedPercent =
      projectedTotal > 0 ? Math.round((projectedAttended / projectedTotal) * 1000) / 10 : 100;

    totalCurrentAttended += subStats.attendedCount;
    totalCurrentHeld += subStats.totalClassesHeld;
    totalFutureAttended += futureAttended;
    totalFutureClasses += subStats.remainingLectures;

    let statusText = '';
    if (projectedPercent >= subStats.targetPercent) {
      statusText = `On track to finish at ${projectedPercent}% (>= ${subStats.targetPercent}% target)`;
    } else {
      statusText = `Will fall short at ${projectedPercent}% (< ${subStats.targetPercent}% target)`;
    }

    return {
      subjectId: subject.id,
      subjectName: subject.name,
      color: subject.color,
      currentPercent: subStats.currentPercent,
      remainingLectures: subStats.remainingLectures,
      projectedAttended,
      projectedTotal,
      projectedPercent,
      targetPercent: subStats.targetPercent,
      statusText,
    };
  });

  const grandTotalAttended = totalCurrentAttended + totalFutureAttended;
  const grandTotalClasses = totalCurrentHeld + totalFutureClasses;
  const projectedOverallPercent =
    grandTotalClasses > 0 ? Math.round((grandTotalAttended / grandTotalClasses) * 1000) / 10 : 100;

  return {
    futureRatePercent,
    projectedOverallPercent,
    subjectProjections,
  };
}
