# School Schedule Widget

Scriptable widget for iOS that displays your school schedule, current/next lesson, time remaining, and a daily Guinness World Records fact.

## Features

- Small, medium, and large widget sizes
- Current lesson progress bar (turns red when >80% of the lesson has passed)
- Next lesson preview
- Remaining lessons for today (medium/large)
- Daily Guinness World Records fact (cached 24h, requires Apify token)
- Russian and English localization (auto-detected from system language, overridable in config)
- Configurable schedule and bell times via JSON

## Requirements

- Scriptable app (iOS)
- Apify account (optional, only for the fact feature)

## Installation

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) from the App Store
2. Copy `src/ScheduleWidget.js` into Scriptable
3. Create `config.json` in Scriptable's iCloud folder (see Configuration below)
4. Add the widget to your home screen

## Configuration

Create `config.json` in Scriptable's iCloud folder. Start from `config.example.json` and adjust:

```json
{
  "apifyToken": "apify_api_YOUR_TOKEN_HERE",
  "cacheKey": "gwr_fact_cache",
  "factEnabled": true,
  "language": "auto",
  "schedule": {
    "1": ["Math", "Physics", "Russian", "Biology", "English", "Algebra"],
    "2": ["Geography", "History", "Geometry", "English", "Russian", "OBZR", "Sociology"],
    "3": ["Literature", "Chemistry", "Physics", "Russian", "Algebra", "English", "Physics", "Physics"],
    "4": ["Biology", "Bashkir", "Geography", "Geometry", "Literature", "Technology", "Russian"],
    "5": ["Physics", "PE", "Chemistry", "Literature", "Algebra", "Probability and Statistics", "Computer Science"],
    "6": [],
    "0": []
  },
  "bells": [
    [480, 520],
    [530, 570],
    [580, 620],
    [630, 670],
    [675, 715],
    [720, 760],
    [765, 805],
    [810, 850]
  ],
  "days": {
    "ru": ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"],
    "en": ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  }
}
```

### Schedule

Keys are day numbers (`0` = Sunday, `1` = Monday, ..., `6` = Saturday). Values are arrays of lesson names in order. Empty array means no school that day.

### Bells

Each entry is `[startMinutes, endMinutes]` measured from midnight. Example: `[480, 520]` = 08:00–08:40. Adjust the times to match your school's bell schedule. The number of bell entries should cover the maximum number of lessons in any day.

### Language

- `"auto"` — detects system language (Russian if locale starts with `ru`, otherwise English)
- `"ru"` — force Russian
- `"en"` — force English

### Apify token

Get a token from [Apify](https://apify.com/) and paste it into `apifyToken`. If left empty, the fact section is disabled and the widget works without it.

## Project Structure

```
school-schedule-widget/
├── src/
│   └── ScheduleWidget.js
├── config.example.json
├── .gitignore
├── LICENSE
├── README.md
├── package.json
├── .eslintrc.json
├── .github/
│   └── workflows/
│       └── lint.yml
└── tests/
    └── widget.test.js
```

## Development

```bash
# Install dependencies
npm install

# Run lint
npm run lint

# Run tests
npm test
```

## License

MIT