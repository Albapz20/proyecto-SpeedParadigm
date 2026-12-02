import { describe, expect, it } from "vitest";
import { buildMonthWeeks, groupTasksByDay } from "./dates";

describe("buildMonthWeeks", () => {
  it("builds a 28-day month beginning Monday in four weeks", () => {
    const weeks = buildMonthWeeks(2021, 1);
    expect(weeks).toHaveLength(4);
    expect(weeks[0][0]).toMatchObject({ date: "2021-02-01", isCurrentMonth: true });
    expect(weeks[3][6].date).toBe("2021-02-28");
  });

  it("builds a 30-day month", () => {
    const weeks = buildMonthWeeks(2024, 3);
    expect(weeks.flat().filter((day) => day.isCurrentMonth)).toHaveLength(30);
  });

  it("builds a 31-day month", () => {
    const weeks = buildMonthWeeks(2024, 0);
    expect(weeks.flat().filter((day) => day.isCurrentMonth)).toHaveLength(31);
  });

  it("includes February 29 in a leap year", () => {
    const weeks = buildMonthWeeks(2024, 1);
    expect(weeks.flat().some((day) => day.date === "2024-02-29" && day.isCurrentMonth)).toBe(true);
  });

  it("starts a Monday month in the first column", () => {
    expect(buildMonthWeeks(2024, 0)[0][0].date).toBe("2024-01-01");
  });

  it("places a Sunday-starting month in the last column", () => {
    const firstWeek = buildMonthWeeks(2022, 4)[0];
    expect(firstWeek[0].date).toBe("2022-04-25");
    expect(firstWeek[6]).toMatchObject({ date: "2022-05-01", isCurrentMonth: true });
  });

  it("fills weeks across a year change", () => {
    const weeks = buildMonthWeeks(2024, 11);
    expect(weeks[0][0].date).toBe("2024-11-25");
    expect(weeks.at(-1)?.at(-1)?.date).toBe("2025-01-05");
  });
});

describe("groupTasksByDay", () => {
  it("groups by the literal date and ignores missing or invalid dates", () => {
    const tasks = [
      { id: "a", due_date: "2024-02-29" },
      { id: "b", due_date: "2024-02-29" },
      { id: "c", due_date: null },
      { id: "d", due_date: "2024-02-31" },
    ];
    expect(groupTasksByDay(tasks)).toEqual({ "2024-02-29": [tasks[0], tasks[1]] });
  });
});
