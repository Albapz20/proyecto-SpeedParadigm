"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { buildMonthWeeks, getTodayDateKey, groupTasksByDay } from "@/lib/calendar/dates";

type CalendarTask = {
  id: string;
  title: string;
  status: "pendiente" | "en_curso" | "hecha";
  due_date: string | null;
  project_id: string;
  project_name: string;
};

const weekdayNames = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const monthNames = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const statusNames: Record<CalendarTask["status"], string> = { pendiente: "Pendiente", en_curso: "En curso", hecha: "Hecha" };
const visibleTasksPerDay = 2;

export function CalendarView({ tasks }: { tasks: CalendarTask[] }) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const weeks = useMemo(() => buildMonthWeeks(visibleMonth.year, visibleMonth.month), [visibleMonth]);
  const tasksByDay = useMemo(() => groupTasksByDay(tasks), [tasks]);
  const todayKey = getTodayDateKey(new Date());
  const monthHasTasks = weeks.some((week) => week.some((day) => day.isCurrentMonth && (tasksByDay[day.date]?.length ?? 0) > 0));

  function changeMonth(offset: number) {
    setVisibleMonth(({ year, month }) => {
      const date = new Date(Date.UTC(year, month + offset, 1));
      return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
    });
  }

  return (
    <section aria-label="Calendario mensual" className="mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold capitalize" aria-live="polite">{monthNames[visibleMonth.month]} {visibleMonth.year}</h2>
        <nav aria-label="Navegación del calendario" className="flex gap-2">
          <button type="button" onClick={() => changeMonth(-1)} className="rounded border px-3 py-2">Mes anterior</button>
          <button type="button" onClick={() => {
            const now = new Date();
            setVisibleMonth({ year: now.getFullYear(), month: now.getMonth() });
          }} className="rounded border px-3 py-2">Hoy</button>
          <button type="button" onClick={() => changeMonth(1)} className="rounded border px-3 py-2">Mes siguiente</button>
        </nav>
      </div>

      {!monthHasTasks ? <p className="mb-4 text-zinc-600 dark:text-zinc-300">Este mes no hay tareas con fecha límite.</p> : null}
      <div className="overflow-x-auto rounded-lg border" tabIndex={0} aria-label="Calendario desplazable horizontalmente en pantallas pequeñas">
      <div role="grid" aria-label={`${monthNames[visibleMonth.month]} ${visibleMonth.year}`} className="grid min-w-[700px] grid-cols-7 overflow-hidden">
        {weekdayNames.map((name) => <div role="columnheader" key={name} className="border-b bg-zinc-100 px-1 py-2 text-center text-xs font-semibold text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 sm:px-2 sm:text-sm">{name}</div>)}
        {weeks.flatMap((week) => week.map((day) => {
          const dayTasks = tasksByDay[day.date] ?? [];
          const isToday = day.date === todayKey;
          const visibleTasks = dayTasks.slice(0, visibleTasksPerDay);
          const extraCount = dayTasks.length - visibleTasks.length;
          return (
            <div role="gridcell" key={day.date} aria-label={`${day.date}${isToday ? ", hoy" : ""}`} aria-current={isToday ? "date" : undefined}
              className={`min-h-32 overflow-hidden border-b border-r border-zinc-200 p-1 sm:min-h-40 sm:p-2 dark:border-zinc-700 ${day.isCurrentMonth ? "bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100" : "bg-zinc-50 text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400"} ${isToday ? "ring-2 ring-inset ring-blue-600 dark:ring-blue-400" : ""}`}>
              <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm ${isToday ? "bg-blue-700 font-semibold text-white" : ""}`}>{day.dayNumber}</span>
              <ul className="mt-1 space-y-1">
                {visibleTasks.map((task) => (
                  <li key={task.id} className="overflow-hidden rounded bg-blue-50 px-1 py-0.5 text-xs leading-4 text-zinc-900 dark:bg-blue-950 dark:text-zinc-100 sm:px-1.5">
                    <Link href={`/projects/${task.project_id}`} title={`${task.title} · ${statusNames[task.status]} · ${task.project_name}`} className="block truncate underline decoration-blue-700 underline-offset-2 dark:decoration-blue-300">
                      <span className="font-medium">{task.title}</span><span className="block truncate">{statusNames[task.status]} · {task.project_name}</span>
                    </Link>
                  </li>
                ))}
                {extraCount > 0 ? <li className="truncate text-xs font-medium text-zinc-700 dark:text-zinc-200" aria-label={`${extraCount} tareas más`}>+{extraCount} más</li> : null}
              </ul>
            </div>
          );
        }))}
      </div>
      </div>
      <p className="sr-only" aria-live="polite">Mostrando {tasks.length} tareas con fecha límite.</p>
    </section>
  );
}
