const CONFIG_KEY = "school_schedule_config";
const CACHE_KEY = "gwr_fact_cache";
const DEFAULT_CONFIG = {
  apifyToken: null,
  cacheKey: CACHE_KEY,
  factEnabled: true,
  language: "auto",
  schedule: {
    1: ["Subject 1", "Subject 2", "Subject 3", "Subject 4", "Subject 5", "Subject 6"],
    2: ["Subject 1", "Subject 2", "Subject 3", "Subject 4", "Subject 5", "Subject 6", "Subject 7"],
    3: ["Subject 1", "Subject 2", "Subject 3", "Subject 4", "Subject 5", "Subject 6", "Subject 7", "Subject 8"],
    4: ["Subject 1", "Subject 2", "Subject 3", "Subject 4", "Subject 5", "Subject 6", "Subject 7"],
    5: ["Subject 1", "Subject 2", "Subject 3", "Subject 4", "Subject 5", "Subject 6", "Subject 7"],
  },
  bells: [
    [480, 520], [530, 570], [580, 620], [630, 670],
    [675, 715], [720, 760], [765, 805], [810, 850],
  ],
  days: {
    ru: ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },
};

const STRINGS = {
  ru: {
    resting: "Отдыхай",
    now: "Сейчас",
    next: "Следующий",
    minLeft: (diff) => `${diff} мин до конца`,
    minUntil: (diff) => `через ${diff} мин`,
    doneToday: "На сегодня всё",
    furtherToday: "Дальше сегодня",
    gwr: "🏆 Рекорд Гиннесса",
    nextLesson: (lesson, time) => `→  ${lesson} · ${time}`,
    upcoming: (lesson, when, time) => `→  ${lesson} · ${when} ${time}`,
    tomorrow: "завтра",
  },
  en: {
    resting: "Relax",
    now: "Now",
    next: "Next",
    minLeft: (diff) => `${diff} min left`,
    minUntil: (diff) => `in ${diff} min`,
    doneToday: "That's all for today",
    furtherToday: "More today",
    gwr: "🏆 Guinness World Record",
    nextLesson: (lesson, time) => `→  ${lesson} · ${time}`,
    upcoming: (lesson, when, time) => `→  ${lesson} · ${when} ${time}`,
    tomorrow: "tomorrow",
  },
};

function loadConfig() {
  try {
    const stored = FileManager.getiCloud().readString(CONFIG_KEY);
    if (stored) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
    }
  } catch (e) {}
  return DEFAULT_CONFIG;
}

function detectLanguage(config) {
  if (config.language && config.language !== "auto") {
    return config.language;
  }
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    return locale.startsWith("ru") ? "ru" : "en";
  } catch (e) {
    return "ru";
  }
}

function fmt(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, "0");
  const m = String(mins % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function getNextLesson(schedule, bells, days, lang, day, idx, isCurrent) {
  const list = schedule[day] || [];
  const strings = STRINGS[lang];
  if (isCurrent && idx + 1 < list.length) {
    return strings.nextLesson(list[idx + 1], fmt(bells[idx + 1][0]));
  }
  if (!isCurrent && idx < list.length) {
    return strings.nextLesson(list[idx], fmt(bells[idx][0]));
  }
  for (let shift = 1; shift <= 7; shift++) {
    const nextDay = (day + shift) % 7;
    const nextList = schedule[nextDay] || [];
    if (nextList.length > 0) {
      const when = shift === 1 ? strings.tomorrow : days[nextDay];
      return strings.upcoming(nextList[0], when, fmt(bells[0][0]));
    }
  }
  return null;
}

function addProgressBar(parent, progress, width = 100, color = Color.orange()) {
  const bar = parent.addStack();
  bar.size = new Size(width, 3);
  bar.cornerRadius = 1.5;
  bar.backgroundColor = new Color("#3a3a3c", 0.45);
  const fill = bar.addStack();
  fill.backgroundColor = color;
  fill.cornerRadius = 1.5;
  fill.size = new Size(Math.max(2, Math.floor(progress * width)), 3);
}

function renderStatus(parent, compact, status, day, lessons, nowMin, config, lang) {
  const strings = STRINGS[lang];
  const days = config.days[lang];

  if (!status) {
    const title = parent.addText(strings.resting);
    title.font = Font.boldSystemFont(compact ? 16 : 18);
    title.textColor = Color.green();
    const upcoming = getNextLesson(config.schedule, config.bells, days, lang, day, lessons.length, false);
    if (upcoming) {
      parent.addSpacer(compact ? 4 : 6);
      const next = parent.addText(upcoming);
      next.font = Font.systemFont(11);
      next.textColor = Color.gray();
      next.lineLimit = 1;
    }
    return;
  }

  const isNow = status.kind === "now";
  const lbl = parent.addText(isNow ? strings.now : strings.next);
  lbl.font = Font.mediumSystemFont(10);
  lbl.textColor = Color.gray();
  parent.addSpacer(2);

  const subj = parent.addText(status.subject);
  subj.font = Font.boldSystemFont(compact ? 15 : 16);
  subj.minimumScaleFactor = 0.7;
  subj.lineLimit = 2;
  parent.addSpacer(2);

  const info = parent.addText(`${status.idx + 1}-й  ·  ${fmt(status.start)}–${fmt(status.end)}`);
  info.font = Font.systemFont(10);
  info.textColor = Color.lightGray();
  parent.addSpacer(4);

  const diff = isNow ? status.end - nowMin : status.start - nowMin;
  const timeLeft = parent.addText(isNow ? strings.minLeft(diff) : strings.minUntil(diff));
  timeLeft.font = Font.mediumSystemFont(11);
  timeLeft.textColor = isNow ? Color.orange() : Color.green();

  if (isNow) {
    parent.addSpacer(4);
    const progress = (nowMin - status.start) / (status.end - status.start);
    const barColor = progress > 0.8 ? Color.red() : Color.orange();
    addProgressBar(parent, Math.min(1, Math.max(0, progress)), compact ? 90 : 110, barColor);
  }

  if (!compact) {
    const upcoming = isNow ? getNextLesson(config.schedule, config.bells, days, lang, day, status.idx, true) : null;
    if (upcoming) {
      parent.addSpacer(6);
      const next = parent.addText(upcoming);
      next.font = Font.systemFont(11);
      next.textColor = Color.gray();
      next.lineLimit = 1;
    }
  }
}

function renderTimeBlock(parent, big, status, day, nowMin, config, lang) {
  const timeText = parent.addText(fmt(nowMin));
  timeText.font = Font.boldMonospacedSystemFont(big ? 40 : 34);
  timeText.textColor = !status ? Color.gray() : status.kind === "now" ? Color.green() : Color.orange();
  timeText.rightAlignText();
  parent.addSpacer(2);

  const days = config.days[lang];
  const dayText = parent.addText(days[day]);
  dayText.font = Font.mediumSystemFont(big ? 13 : 12);
  dayText.textColor = Color.gray();
  dayText.rightAlignText();
}

function renderRemaining(parent, status, lessons, bells, lang) {
  const strings = STRINGS[lang];
  if (!status) return;
  const startIdx = status.kind === "now" ? status.idx + 1 : status.idx;
  const remaining = lessons.slice(startIdx);
  if (remaining.length === 0) {
    const done = parent.addText(strings.doneToday);
    done.font = Font.systemFont(12);
    done.textColor = Color.gray();
    return;
  }

  const header = parent.addText(strings.furtherToday);
  header.font = Font.mediumSystemFont(11);
  header.textColor = Color.gray();
  parent.addSpacer(6);

  remaining.forEach((subj, i) => {
    const realIdx = startIdx + i;
    const row = parent.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();

    const num = row.addText(String(realIdx + 1).padStart(2, " "));
    num.font = Font.mediumMonospacedSystemFont(12);
    num.textColor = Color.gray();
    row.addSpacer(8);

    const name = row.addText(subj);
    name.font = Font.systemFont(13);
    name.textColor = Color.white();
    name.lineLimit = 1;
    row.addSpacer();

    const time = row.addText(fmt(bells[realIdx][0]));
    time.font = Font.systemFont(12);
    time.textColor = Color.lightGray();

    if (i < remaining.length - 1) parent.addSpacer(5);
  });
}

function renderFact(parent, factText, lang) {
  if (!factText) return;
  const strings = STRINGS[lang];
  const header = parent.addText(strings.gwr);
  header.font = Font.mediumSystemFont(10);
  header.textColor = Color.orange();
  parent.addSpacer(3);
  const text = parent.addText(factText);
  text.font = Font.systemFont(10);
  text.textColor = Color.lightGray();
  text.lineLimit = 3;
}

async function getFact(config) {
  if (!config.factEnabled || !config.apifyToken) return null;

  const today = new Date().toISOString().slice(0, 10);

  let cached = null;
  try {
    if (Keychain.contains(config.cacheKey)) {
      cached = Keychain.get(config.cacheKey);
    }
  } catch (e) {}

  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed.date === today) return parsed.fact;
    } catch {}
  }

  const url = `https://api.apify.com/v2/acts/roman_yaremchuk~guinness-world-records-actor/run-sync-get-dataset-items`;
  const req = new Request(url);
  req.method = "POST";
  req.headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${config.apifyToken}`,
  };
  req.body = JSON.stringify({
    searchTerm: "record",
    searchType: "record",
    maxItems: 1,
  });

  try {
    const res = await req.loadJSON();
    if (Array.isArray(res) && res.length > 0) {
      const item = res[0];
      const fact = item.title || item.content || item.description || null;
      if (fact) {
        Keychain.set(config.cacheKey, JSON.stringify({ date: today, fact }));
        return fact;
      }
    }
  } catch (e) {}
  return null;
}

function findStatus(lessons, bells, nowMin) {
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
}

const config = loadConfig();
const lang = detectLanguage(config);
const factText = await getFact(config, lang);

const now = new Date();
const day = now.getDay();
const lessons = config.schedule[day] || [];
const nowMin = now.getHours() * 60 + now.getMinutes();
const family = config.widgetFamily || "medium";

const status = findStatus(lessons, config.bells, nowMin);

const widget = new ListWidget();
widget.backgroundColor = new Color("#1c1c1e");

if (family === "small") {
  widget.setPadding(12, 14, 12, 14);
  renderStatus(widget, true, status, day, lessons, nowMin, config, lang);
} else if (family === "medium") {
  widget.setPadding(12, 14, 12, 14);
  const row = widget.addStack();
  row.layoutHorizontally();
  row.topAlignContent();

  const left = row.addStack();
  left.layoutVertically();
  left.size = new Size(160, 0);
  renderStatus(left, false, status, day, lessons, nowMin, config, lang);

  row.addSpacer();

  const right = row.addStack();
  right.layoutVertically();
  right.topAlignContent();
  renderTimeBlock(right, false, status, day, nowMin, config, lang);
  right.addSpacer(8);
  renderFact(right, factText, lang);
} else {
  widget.setPadding(14, 16, 14, 16);

  const top = widget.addStack();
  top.layoutHorizontally();
  top.topAlignContent();

  const left = top.addStack();
  left.layoutVertically();
  left.size = new Size(170, 0);
  renderStatus(left, false, status, day, lessons, nowMin, config, lang);

  top.addSpacer();

  const right = top.addStack();
  right.layoutVertically();
  right.topAlignContent();
  renderTimeBlock(right, true, status, day, nowMin, config, lang);

  widget.addSpacer(12);
  const line = widget.addStack();
  line.size = new Size(0, 1);
  line.backgroundColor = new Color("#3a3a3c", 0.5);
  widget.addSpacer(10);

  renderRemaining(widget, status, lessons, config.bells, lang);

  if (factText) {
    widget.addSpacer(10);
    renderFact(widget, factText, lang);
  }
}

if (config.runsInWidget) Script.setWidget(widget);
else widget.presentLarge();
Script.complete();