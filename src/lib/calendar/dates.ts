export type CalendarDay = {
  date: string;
  dayNumber: number;
  isCurrentMonth: boolean;
};

export type DatedTask = { due_date: string | null };

function isValidDateKey(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function dateKey(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Returns full Monday-first calendar weeks for a zero-based month. */
export function buildMonthWeeks(year: number, month: number): CalendarDay[][] {
  if (!Number.isInteger(year) || !Number.isInteger(month) || year < 1 || year > 9999 || month < 0 || month > 11) {
    return [];
  }

  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const mondayOffset = (firstWeekday + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const weekCount = Math.ceil((mondayOffset + daysInMonth) / 7);

  return Array.from({ length: weekCount }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, weekdayIndex) => {
      const monthDay = weekIndex * 7 + weekdayIndex - mondayOffset + 1;
      const date = new Date(Date.UTC(year, month, monthDay));
      const dayYear = date.getUTCFullYear();
      const dayMonth = date.getUTCMonth();
      const dayNumber = date.getUTCDate();
      return {
        date: dateKey(dayYear, dayMonth, dayNumber),
        dayNumber,
        isCurrentMonth: dayMonth === month,
      };
    }),
  );
}

/** Groups valid ISO calendar dates without parsing them in the local timezone. */
export function groupTasksByDay<T extends DatedTask>(tasks: readonly T[]): Record<string, T[]> {
  return tasks.reduce<Record<string, T[]>>((groups, task) => {
    if (task.due_date && isValidDateKey(task.due_date)) {
      (groups[task.due_date] ??= []).push(task);
    }
    return groups;
  }, {});
}

export function getTodayDateKey(date: Date): string {
  return dateKey(date.getFullYear(), date.getMonth(), date.getDate());
}
