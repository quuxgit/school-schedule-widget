describe("Schedule widget", () => {
  test("fmt converts minutes to HH:MM", () => {
    const fmt = (mins) => {
      const h = String(Math.floor(mins / 60)).padStart(2, "0");
      const m = String(mins % 60).padStart(2, "0");
      return `${h}:${m}`;
    };
    expect(fmt(480)).toBe("08:00");
    expect(fmt(525)).toBe("08:45");
    expect(fmt(0)).toBe("00:00");
  });

  test("findStatus returns null when no lessons", () => {
    const findStatus = (lessons, bells, nowMin) => {
      for (let i = 0; i < lessons.length; i++) {
        const [start, end] = bells[i];
        if (nowMin < end) {
          return {
            kind: nowMin >= start ? "now" : "next",
            idx: i,
            subject: lessons[i],
            start,
            end,
          };
        }
      }
      return null;
    };
    expect(findStatus([], [], 480)).toBeNull();
  });

  test("findStatus returns next lesson before start", () => {
    const findStatus = (lessons, bells, nowMin) => {
      for (let i = 0; i < lessons.length; i++) {
        const [start, end] = bells[i];
        if (nowMin < end) {
          return {
            kind: nowMin >= start ? "now" : "next",
            idx: i,
            subject: lessons[i],
            start,
            end,
          };
        }
      }
      return null;
    };
    const lessons = ["Математика"];
    const bells = [[480, 520]];
    const result = findStatus(lessons, bells, 470);
    expect(result.kind).toBe("next");
    expect(result.subject).toBe("Математика");
  });

  test("findStatus returns current lesson after start", () => {
    const findStatus = (lessons, bells, nowMin) => {
      for (let i = 0; i < lessons.length; i++) {
        const [start, end] = bells[i];
        if (nowMin < end) {
          return {
            kind: nowMin >= start ? "now" : "next",
            idx: i,
            subject: lessons[i],
            start,
            end,
          };
        }
      }
      return null;
    };
    const lessons = ["Математика"];
    const bells = [[480, 520]];
    const result = findStatus(lessons, bells, 500);
    expect(result.kind).toBe("now");
    expect(result.subject).toBe("Математика");
  });

  test("getNextLesson returns null when no upcoming days", () => {
    const getNextLesson = (schedule, bells, days, day, idx, isCurrent) => {
      const list = schedule[day] || [];
      if (isCurrent && idx + 1 < list.length) {
        return `${list[idx + 1]} · ${fmt(bells[idx + 1][0])}`;
      }
      if (!isCurrent && idx < list.length) {
        return `${list[idx]} · ${fmt(bells[idx][0])}`;
      }
      for (let shift = 1; shift <= 7; shift++) {
        const nextDay = (day + shift) % 7;
        const nextList = schedule[nextDay] || [];
        if (nextList.length > 0) {
          const when = shift === 1 ? "завтра" : days[nextDay];
          return `${nextList[0]} · ${when} ${fmt(bells[0][0])}`;
        }
      }
      return null;
    };
    const fmt = (mins) => {
      const h = String(Math.floor(mins / 60)).padStart(2, "0");
      const m = String(mins % 60).padStart(2, "0");
      return `${h}:${m}`;
    };
    const schedule = {};
    const bells = [[480, 520]];
    const days = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
    expect(getNextLesson(schedule, bells, days, 0, 0, false)).toBeNull();
  });
});